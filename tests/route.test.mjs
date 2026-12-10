import test from 'node:test'
import assert from 'node:assert/strict'
import { route, fields, defaults } from '../site/route.mjs'
import { clean, rows, evidenceText } from '../site/evidence.mjs'
import { pages } from '../site/catalog.mjs'
const at = '2026-12-09T16:00:00+08:00',
  m = { n: 2, ok: 1, unknown: 1, median: 90, p95: 90 }
const sample = {
  schema: 'vfg-2',
  count: 3,
  plan: [at],
  missed: [],
  exit: 'untested',
  runs: [{ slot: at, at, rows: [{ target: 'A', family: 'v4', port: 443, ping: m, tcp: m }] }],
}
test('all answer combinations keep bilingual step targets and evidence aligned', () => {
  let n = 0
  function walk(i, a) {
    if (i < fields.length) {
      for (const [v] of fields[i][3]) walk(i + 1, { ...a, [fields[i][0]]: v })
      return
    }
    n++
    const cn = route(a),
      en = route(a, true)
    assert.deepEqual(
      cn.steps.map((s) => s.page),
      en.steps.map((s) => s.page),
    )
    assert.deepEqual(
      cn.checks.map((s) => s.id),
      en.checks.map((s) => s.id),
    )
    const project = fresh(a.stage === 'buy' ? 'buy' : 'host')
    project.a = a
    assert.deepEqual(
      journey(project, true).steps.map((s) => s.page),
      journey(project, false).steps.map((s) => s.page),
    )
    assert.equal(cn.steps[0].page, 'measure')
    assert.equal(cn.steps.at(-1).page, 'report')
    for (const s of cn.steps) assert(pages.some(([id]) => id === s.page.split('#')[0]))
    if (a.goal !== 'apps' && a.udp === 'no')
      assert(cn.blocked && cn.steps.some((s) => s.page === 'diagnose#udp'))
    if (a.goal === 'lan') assert(!cn.checks.some((s) => s.id === 'fixed'))
    if (a.backup === 'host') assert(en.checks.some((c) => c.text.includes('Independent host')))
  }
  walk(0, {})
  assert.equal(n, 3888)
})
test('untrusted imports are reduced to a typed allowlist', () => {
  const d = clean({ ...sample, password: 'secret' })
  assert(!JSON.stringify(d).includes('secret'))
  assert.equal(rows(d)[0][5], '50.0%')
  assert(evidenceText(d, true).includes('90'))
  for (const edit of [
    (x) => (x.runs[0].rows[0].target = 'secret'),
    (x) => x.plan.push(at),
    (x) => (x.runs[0].rows[0].tcp.ok = 4),
    (x) => (x.exit = 'pass'),
    (x) => x.missed.push(at),
  ]) {
    let x = structuredClone(sample)
    edit(x)
    assert.throws(() => clean(x))
  }
})

import fx from './fixtures.cjs'
import {
  fresh,
  journey,
  measurement,
  transfer,
  archive,
  purchase,
  compare,
  audit,
} from '../site/journey.mjs'
import { report, handoff } from '../site/coach.mjs'
test('candidate isolation, budgets, history and typed transfers', () => {
  const b = fresh()
  b.data = measurement(fx.data('buy'), 'buy')
  b.buy.budget = 100
  Object.assign(b.buy.offers[0], { price: 50, renew: 120, quota: 100, terms: true })
  assert.match(compare(b, true)[0].notes.join(' '), /budget/)
  b.buy.offers[0].renew = 90
  assert.deepEqual(compare(b, true)[0].notes, [])
  const p = purchase(b, 'home')
  assert.equal(p.data, null)
  assert.throws(() => measurement(b.data, 'host', true))
  for (let i = 0; i < 15; i++) {
    b.name = 'n' + i
    archive(b)
  }
  b.secret = 'DO_NOT_COPY'
  const x = transfer(b)
  assert.equal(x.project.history.length, 12)
  assert.equal(x.project.history[0].name, 'n14')
  assert(!JSON.stringify(x).includes(b.secret))
  assert.match(handoff(b, true), /ONE action/)
})
test('contradictions and missing periods override reported success', () => {
  const p = fresh('host')
  p.a.address = 'public'
  p.planned = true
  p.status = Object.fromEntries(journey(p, true).checks.map((c) => [c.id, 'pass']))
  assert.equal(audit(p, true).level, 'open')
  p.server = structuredClone(fx.snapshot)
  p.data = measurement(fx.data('host'), 'host')
  assert.equal(audit(p, true).level, 'pass')
  assert.match(report(p, true), /Recorded checks passed/)
  p.server.defaults.pubkeyauthentication = 'no'
  assert.equal(audit(p, true).level, 'conflict')
  p.server.defaults.pubkeyauthentication = 'yes'
  p.server.ports.tcp = []
  assert.equal(audit(p, true).level, 'conflict')
  p.server.ports.tcp = [443]
  p.data.runs[0].at = p.data.runs[0].at.replace('11:00', '16:01')
  assert.equal(audit(p, true).level, 'conflict')
  p.data.exit = 'mismatch'
  assert.equal(audit(p, true).level, 'fail')
})

import { message, topics } from '../site/assistant.mjs'

function checkQuestions(result, en) {
  assert.match(result, en ? /one missing question at a time/ : /每次只问一件事/)
  assert.match(result, en ? /operating system, app or network/ : /操作系统、客户端和网络环境/)
  assert.match(result, en ? /Skip confirmed details/ : /不要重复询问/)
  assert.doesNotMatch(result, /我用电脑。|我用手机。|I use a phone[.]|I use a computer[.]/)
}

test('fresh and quick prompts ask as needed without copying saved records', () => {
  for (const en of [false, true])
    for (const topic of [...topics, 'quick'])
      for (const mode of ['chat', 'local']) {
        const result = message({ topic, mode, project: { name: 'private-marker' } }, en)
        checkQuestions(result, en)
        assert(!result.includes('private-marker'))
        assert(result.includes('/deploy-personal-vps/SKILL.md'))
        assert(result.includes('vps-field-guide/' + (en ? 'en/' : '')))
        assert.match(result, /反馈|reply/)
        if (mode === 'local' && topic !== 'quick') assert.match(result, /授权|authorization/)
      }
})
test('resuming keeps the saved device and asks only for missing context', () => {
  const project = fresh('host')
  project.a.device = 'multi'
  for (const en of [false, true]) {
    const result = message({ topic: 'resume', project, task: 0 }, en)
    checkQuestions(result, en)
    assert.match(result, en ? /Desktop and phone/ : /电脑和手机/)
  }
})
