import test from 'node:test'
import assert from 'node:assert/strict'
import { assessExit, monitorPlan } from '../site/follow-up.mjs'
import { route, fields, defaults } from '../site/route.mjs'
import { clean, rows, evidenceText } from '../site/evidence.mjs'
import { pages } from '../site/catalog.mjs'
import { chapters, lesson } from '../site/reading.mjs'
import { categories, glossary, searchWords } from '../site/glossary.mjs'
import { termPieces } from '../site/inline-terms.mjs'
import { readerHelp } from '../site/reader-help.mjs'

test('readers get a local answer and an AI question for this chapter in their language', () => {
  for (const [id] of pages) {
    for (const en of [true, false]) {
      const choices = readerHelp(id, en)
      assert(choices.length >= 2)
      assert.equal(new Set(choices.map(c => c.prompt)).size, choices.length)
      for (const { question, hint, prompt, issue } of choices) {
        const page = 'https://zhangshixing0.github.io/vps-field-guide/' + (en ? 'en/' : '') + id + '.html'
        assert(question && hint && prompt.includes(question) && prompt.includes(page))
        assert(prompt.includes('AI-START-HERE.md') && prompt.includes(hint))
        assert.match(prompt, en ? /read.only/i : /只读/)
        assert.equal(/[\u4e00-\u9fff]/.test(prompt), !en)
        const url = new URL(issue)
        assert.equal(url.origin + url.pathname, 'https://github.com/ZhangShixing0/vps-field-guide/issues/new')
        assert.deepEqual([...url.searchParams.keys()], ['title', 'body'])
        assert(url.searchParams.get('title').includes(question))
        assert(url.searchParams.get('body').includes(page))
        assert(!url.searchParams.get('body').includes('AI-START-HERE.md'))
      }
    }
  }
  assert(readerHelp('unbox').some(c => c.question.includes('粘贴') && c.hint.includes('电脑')))
  assert(readerHelp('report', true).some(c => c.hint.includes('measurements.json')))
})

test('help drafts reject non-catalog pages and only use the source language flag', () => {
  for (const key of ['__proto__', 'constructor', '../report', 'unbox?profile=secret', 'buy#hidden', null]) {
    assert.deepEqual(readerHelp(key), [])
  }
  const before = readerHelp('unbox')
  assert.deepEqual(readerHelp('unbox', false, 'private-session.json'), before)
})

test('help for each symptom keeps its own first check and verification instructions', () => {
  for (const r of routes) {
    for (const en of [false, true]) {
      const problem = resolveIssue(r.id, 'unknown', en)
      const questions = readerHelp(r.id, en)
      assert(questions.some(x => x.hint === problem.next), r.id)
      assert(questions.some(x => x.hint === problem.verify), r.id)
    }
  }
})

test('exit labels require the same IP and comparable fields', () => {
  const pair = { first: 'hosting', second: 'hosting' }
  assert.match(assessExit(pair, true), /IPv4/)
  assert.match(assessExit({ ...pair, same: 'no' }), /分流/)
  assert.match(assessExit({ ...pair, same: 'yes' }), /退款期/)
  assert.match(assessExit({ ...pair, same: 'yes', second: 'unknown' }, true), /unknown/)
  assert.match(assessExit({ ...pair, same: 'yes', second: 'isp' }), /分歧/)
  assert.match(assessExit({ ...pair, same: 'yes', second: 'other' }), /无法直接比较/)
  for (const label of ['isp', 'residential']) {
    assert.match(assessExit({ same: 'yes', first: label, second: label }, true), /Confirm/)
  }
})

test('monitor prompts separate client, host and independent observer', () => {
  assert.match(monitorPlan('home'), /不安装服务/)
  assert.match(monitorPlan('host'), /告警盲区/)
  assert.match(monitorPlan('fleet', true), /independent observer/)
  assert.equal(monitorPlan('__proto__'), monitorPlan('home'))
  for (const en of [false,true]) {
    const guide=monitorPlan('panel',en)
    assert.match(guide,/Field Monitor/)
    assert.match(guide,/ipify/)
    assert.match(guide,/Cloudflare/)
    assert.match(guide,/127\.0\.0\.1/)
    assert.match(guide,/停止|stop/i)
  }
  for (const goal of ['home', 'host', 'fleet','panel']) {
    assert.match(monitorPlan(goal, true), /AI-START-HERE\.md/)
    assert.match(monitorPlan(goal, true), /Wait for approval/)
  }
})

test('term hints preserve prose, skip URLs and avoid ambiguous substrings', () => {
  const seen = new Set()
  const prose =
    'https://example.org/SSH ssh.example.org IPv4 IP VPN VPNs TCP/IP backup a ZIP file. SSH 端口。'
  const pieces = termPieces(prose, seen)
  assert.equal(pieces.map((p) => p.text).join(''), prose)
  assert.deepEqual([...seen], ['ipv4', 'ip', 'vpn', 'ssh', 'port'])
  assert.deepEqual(termPieces('SSH 端口 SSH', seen), [{ text: 'SSH 端口 SSH' }])
  assert.deepEqual(
    termPieces('文件备份、备用登录、备用线路')
      .filter((p) => p.id)
      .map((p) => p.id),
    ['backup'],
  )
})
test('all glossary entries have stable anchors and are searchable in both languages', () => {
  assert.equal(new Set(glossary.map((g) => g.id)).size, glossary.length)
  for (const entry of glossary) {
    assert.match(entry.id, /^[a-z][a-z0-9-]+$/)
    assert.ok(entry.cnText && entry.enText && categories.some(([key]) => key === entry.group))
    for (const label of [entry.zh, entry.en])
      assert(searchWords(label, entry.group).includes(entry))
  }
  for (const [word, id] of [
    ['ＳＳＨ', 'ssh'],
    ['secure shell', 'ssh'],
    ['丢包', 'loss'],
    ['连不上', 'timeout'],
    ['webrtc', 'webrtc'],
  ]) {
    assert(searchWords(word).some((w) => w.id === id))
  }
  assert.equal(searchWords('zzzznotfound').length, 0)
})

test('chapter navigation and glossary cover every guide in both languages', () => {
  const ids = pages.map(([id]) => id)
  assert.deepEqual(chapters.flatMap((c) => c[2]).sort(), [...ids].sort())
  for (const id of ids) {
    for (const en of [false, true]) {
      const { title, intro, next, terms } = lesson(id, en)
      assert(title && intro && ids.includes(next) && id !== next, id)
      assert(terms.length && terms.every(([name, meaning]) => name && meaning), id)
      assert.equal(/[\u4e00-\u9fff]/.test([title, intro, ...terms.flat()].join(' ')), !en, id)
    }
  }
})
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
import { reportModel, renderReport } from '../site/report.mjs'

test('offline acceptance keeps verdict priority and excludes project metadata', () => {
  const p = fresh('host', 'secret-name')
  p.a.address = 'public'
  p.a.udp = 'yes'
  p.planned = p.confirmed = true
  p.server = fx.snapshot
  p.data = structuredClone(fx.data('host'))
  p.data.runs[2].rows[0].tcp.ok = 24
  p.data.runs[2].rows[0].note = 'private note'
  for (const c of journey(p, false).checks) p.status[c.id] = 'pass'
  const data = reportModel(p, false)
  assert.equal(data.audit.zh.first, 'tcp-failures')
  assert.equal(data.audit.en.level, 'review')
  assert.doesNotMatch(JSON.stringify(data), /secret-name|private note/)
  p.status.app = 'fail'
  assert.equal(reportModel(p, true).audit.en.level, 'fail')
  p.hours = [4, 4, 6]
  assert.equal(reportModel(p, true).hours, null)
  const embedded = renderReport('__FIELD_DATA__', { text: '</script>$&' })
  assert(!embedded.includes('<'))
  assert.equal(JSON.parse(embedded).text, '</script>$&')
})
import {
  fresh,
  journey,
  measurement,
  transfer,
  archive,
  purchase,
  compare,
  twoYearCost,
  audit,
} from '../site/journey.mjs'
import { report, handoff } from '../site/coach.mjs'
test('two-year totals require both prices and stay separate from route evidence', () => {
  assert.equal(twoYearCost({ price: 19.99, renew: 32.33 }), 52.32)
  for (const value of [0, -2, Infinity, undefined, '', NaN, 1e10]) {
    assert.equal(twoYearCost({ price: 9, renew: value }), null)
    assert.equal(twoYearCost({ price: value, renew: 9 }), null)
  }
  const p = fresh()
  Object.assign(p.buy.offers[0], { price: 180, renew: 420, quota: 320, terms: true })
  Object.assign(p.buy, {city: 'TESTCITY', carrier: 'TESTISP', region: 'TESTREGION', people: 321})
  p.buy.offers[0].url = 'https://example.com/private-quote'
  assert.equal(compare(p, true)[0].total, 600)
  assert.ok(compare(p, true)[0].notes.length)
  for (const en of [false, true]) {
    const resumed = message({ topic: 'resume', mode: 'chat', project: p, task: 0 }, en)
    assert.match(resumed, /600 CNY/)
    for (const result of [resumed, report(p, en)])
      assert.doesNotMatch(result, /TESTCITY|TESTISP|TESTREGION|321 (?:人|users)|private-quote|\b0 GB\b/)
    assert.doesNotMatch(message({ topic: 'buy', mode: 'chat', project: p }, en), /600 CNY/)
  }
})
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
  b.extraField = 'DO_NOT_COPY'
  const x = transfer(b)
  assert.equal(x.project.history.length, 12)
  assert.equal(x.project.history[0].name, 'n14')
  assert(!JSON.stringify(x).includes(b.extraField))
  assert.match(handoff(b, true), /ONE action/)
})
test('contradictions and missing periods override reported success', () => {
  const p = fresh('host')
  p.a.address = 'public'
  p.planned = p.confirmed = true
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

import { message, topics, profiles } from '../site/assistant.mjs'

test('inspection, small servers, Docker, terminal errors and a monitoring plan stay separate', () => {
  for (const en of [false, true]) {
    const create = profile => message({topic: 'new', profile}, en)
    const variants = profiles.map(create)
    assert.equal(new Set(variants).size, 4)
    assert.equal(create('untrusted'), create('setup'))
    assert.match(create('audit'), /只读授权|Read-only authorization/)
    assert.doesNotMatch(create('audit'), /带我搭好|Walk me through it/)
    assert.match(create('small'), /内存不足|OOM/)
    assert.match(create('docker'), /UFW/)
    const cli = message({topic: 'fix', symptom: 'terminal'}, en)
    assert.match(cli, /403/)
    assert.match(cli, /IPv6/)
    assert.match(message({topic:'week'}, en), /week_watch\.py/)
    for (const prompt of [...variants, cli]) checkQuestions(prompt, en)
  }
})

function checkQuestions(result, en) {
  assert.match(result, en ? /one question at a time/ : /每次只问一件事/)
  assert.match(result, /AI-START-HERE\.md/)
  assert(result.includes('https://github.com/ZhangShixing0/vps-field-guide'))
  assert.match(result, en ? /text file/ : /手册文本/)
  assert.match(result, en ? /authorization/ : /授权/)
  assert.doesNotMatch(result, /ChatGPT|Claude|Codex|Chat guidance|Local coding assistant|本地助手/)
  assert.match(result, en ? /Skip confirmed details/ : /不要重复询问/)
  assert.doesNotMatch(result, /我用电脑。|我用手机。|I use a phone[.]|I use a computer[.]/)
}

test('fresh and quick prompts ask as needed without copying saved records', () => {
  for (const en of [false, true])
    for (const topic of [...topics, 'quick']) {
      const options = { topic, project: { name: 'private-marker' } }
      const result = message(options, en)
      checkQuestions(result, en)
      assert(!result.includes('private-marker'))
      assert.equal(message({ ...options, mode: 'local' }, en), result)
      assert.match(result, /反馈|reply/)
      if (topic === 'buy') assert.match(result, /xbuding/)
      else if (topic === 'monitor') assert.match(result, /Field Monitor/)
      else if (topic === 'verify') assert.match(result, /WireGuard/)
      else assert.match(result, /RackNerd.*QQG/)
    }
})
test('resuming keeps the saved device and asks only for missing context', () => {
  const project = fresh('host')
  project.a.device = 'multi'
  project.planned = project.confirmed = true
  for (const en of [false, true]) {
    const result = message({ topic: 'resume', project, task: 0 }, en)
    checkQuestions(result, en)
    const fromTool = message(
      { topic: 'resume', project: { ...project, mode: 'local' }, task: 0 },
      en,
    )
    assert.equal(fromTool, result)
    assert.match(result, en ? /Desktop and phone/ : /电脑和手机/)
  }
})

test('one successful trial in every window does not justify ranking or full acceptance', () => {
  for (const kind of ['buy', 'host']) {
    const raw = structuredClone(fx.data(kind))
    raw.count = 1
    for (const run of raw.runs)
      for (const row of run.rows) {
        for (const metric of [row.ping, row.tcp]) metric.n = metric.ok = 1
      }
    const p = fresh(kind)
    p.data = measurement(raw, kind)
    if (kind === 'buy') {
      Object.assign(p.buy.offers[0], { price: 50, renew: 90, quota: 100, terms: true })
      assert.match(compare(p, true)[0].notes.join(' '), /30 trials/)
      assert.match(compare(p, false)[0].notes.join(' '), /样本偏少/)
    } else {
      p.a.address = 'public'
      p.planned = p.confirmed = true
      p.server = structuredClone(fx.snapshot)
      p.status = Object.fromEntries(journey(p, true).checks.map((c) => [c.id, 'pass']))
      assert.equal(audit(p, true).level, 'review')
      assert.match(report(p, false), /不足 30 次/)
    }
  }
})

import { shareSummary } from '../site/share.mjs'
test('login first, preserving 2.1 tasks across history and repeated imports', () => {
  const p = fresh('host')
  assert.deepEqual(
    journey(p, false)
      .steps.slice(0, 2)
      .map((s) => s.page),
    ['unbox', 'measure'],
  )
  delete p.stepOrder
  p.done = [0]
  p.cursor = 1
  archive(p)
  const migrated = transfer(p).project
  assert.deepEqual(migrated.done, [1])
  assert.equal(migrated.cursor, 0)
  assert.deepEqual(migrated.history[0].done, [1])
  assert.deepEqual(migrated, transfer(migrated).project)
  const b = fresh('buy')
  delete b.stepOrder
  b.done = [0]
  b.cursor = 1
  assert.equal(transfer(b).project.cursor, 1)
  assert.deepEqual(transfer(b).project.done, [0])
})

test('share images take only public counts and fixed labels, excluding unknowns', () => {
  const p = fresh('host', 'PRIVATE-FILE')
  assert.equal(shareSummary(p, true), null)
  p.data = measurement(fx.data('host'), 'host')
  p.data.runs[2].rows[0].tcp = { n: 28, ok: 24, unknown: 2, median: 21, p95: 783 }
  p.buy.city = 'PRIVATE-CITY'
  p.port = 53729
  p.data.operator = 'PRIVATE-LOG'
  for (const en of [true, false]) {
    const s = shareSummary(p, en)
    assert.equal(s.level, 'open')
    assert.deepEqual(s.windows[2], { label: en ? 'Evening' : '晚高峰', n: 28, ok: 24, unknown: 2 })
    assert.deepEqual(Object.keys(s), ['title', 'level', 'next', 'windows'])
    assert.doesNotMatch(JSON.stringify(s), /PRIVATE|53729|2026-|443|783/)
    assert.match(s.next, /补齐|repeat/)
  }
  p.data.exit = 'mismatch'
  assert.equal(shareSummary(p, false).level, 'fail')
  p.kind = 'buy'
  assert.equal(shareSummary(p, false), null)
})

test('extra samples outside the chosen windows are flagged before sharing', () => {
  const p = fresh('host')
  p.planned = p.confirmed = true
  p.a.address = 'public'
  p.server = structuredClone(fx.snapshot)
  p.status = Object.fromEntries(journey(p, true).checks.map((c) => [c.id, 'pass']))
  const raw = structuredClone(fx.data('host'))
  const at = raw.plan[0].replace('11:00', '07:00')
  raw.plan.push(at)
  raw.runs.push({ ...raw.runs[0], at, slot: at })
  p.data = measurement(raw, 'host')
  assert.equal(audit(p, true).level, 'review')
  assert.match(shareSummary(p, true).next, /time windows/)
})

import { readFileSync } from 'node:fs'
import { routes, resolveIssue } from '../knowledge/routes.mjs'
import { records } from '../knowledge/records.mjs'
import { caseDraft, fixUrl, issueForm } from '../site/support.mjs'
import { renderKnowledge } from '../site/knowledge.mjs'

test('each translated observation has the same next step in the website, prompt and offline guide', () => {
  const names = new Set(routes.map((r) => r.id))
  assert.equal(names.size, 8)
  for (const c of records) assert(names.has(c.route))
  for (const en of [false, true]) {
    const doc = renderKnowledge(en)
    assert.equal(
      readFileSync('knowledge/README' + (en ? '.en' : '') + '.md', 'utf8').replaceAll('\r\n', '\n'),
      doc,
    )
    for (const r of routes) {
      assert(pages.some(([slug]) => slug === r.id))
      assert(pages.some(([slug]) => slug === r.read.split('#')[0]))
      for (const field of ['title', 'situation', 'check']) {
        const example = r.example[field][+en]
        assert(example && doc.includes(example), r.id + ' missing ' + field)
        assert.equal(routes.filter(x => x.example[field][+en] === example).length, 1)
      }
      assert.equal(r.choices.length, r.id === 'one-timeout' ? 4 : 3)
      assert.equal(new Set(r.choices.map((x) => x.key)).size, r.choices.length)
      for (const key of [...r.choices.map((x) => x.key), 'unknown']) {
        const item = resolveIssue(r.id, key, en)
        const result = message({ topic: 'fix', issueId: r.id, resultKey: key }, en)
        for (const field of ['heading', 'first', 'next', 'verify', 'limit']) {
          assert(item[field] && result.includes(item[field]), field + ' ' + r.id)
          assert(doc.includes(item[field]))
        }
        if (key !== 'unknown') assert(result.includes(item.answer))
        assert.equal(
          fixUrl((x) => x, r.id, key),
          'assistant?stage=fix&issue=' + r.id + '&result=' + key,
        )
      }
    }
  }
})
test('untrusted URL text and private test fields stay out of prompts, links and public drafts', () => {
  const marker = 'private-marker'
  assert.equal(resolveIssue(marker, marker), null)
  assert.equal(
    fixUrl((x) => x, 'ssh-login', marker),
    'assistant?stage=fix&issue=ssh-login&result=unknown',
  )
  assert.equal(
    fixUrl((x) => x, marker, marker),
    'assistant?stage=fix',
  )
  const summary = {
    windows: [
      { ok: 25, n: 30, unknown: 2, label: marker },
      { ok: marker, n: 10, unknown: 0 },
    ],
    id: marker,
    extra: marker,
  }
  for (const en of [false, true]) {
    const draft = caseDraft({ device: marker, outcome: -1, summary }, en)
    assert.match(draft, /25\/30/)
    assert(!draft.includes(marker))
    assert(!message({ topic: 'fix', issueId: marker, resultKey: marker }, en).includes(marker))
    assert(
      !caseDraft({ id: 'one-timeout', key: marker, device: marker, outcome: 1 }, en).includes(
        marker,
      ),
    )
  }
  assert.equal(new URL(issueForm).search, '?template=field-case.yml')
})

import { restore, outcomes } from '../site/journey.mjs'
test('new and migrated projects do not promote prefilled values to answers', () => {
  const blank = purchase(fresh('buy'), 'Example')
  const legacy = structuredClone(blank)
  delete legacy.confirmed
  legacy.planned = true
  legacy.status.access = 'pass'
  const old = restore({schema:'vfg-project-21', project:legacy})
  assert.equal(old.status.access, 'pass')
  for (const p of [blank,old]) {
    assert.equal(p.confirmed, false)
    for (const lang of [false,true]) assert.doesNotMatch(handoff(p,lang), /Windows|TCP 443|home network|TCP app proxy|TCP 应用代理/)
  }
})
test('service, handshake and device scope survive export and require distinct evidence', () => {
  const p = fresh('host')
  Object.assign(p.a,{goal:'all',device:'multi',address:'public',udp:'yes'})
  Object.assign(p,{planned:true,confirmed:true,cellular:'required',server:structuredClone(fx.snapshot),data:measurement(fx.data('host'),'host'),refundTime:'13:00',refundZone:'UTC+08:00'})
  for (const c of journey(p,true).checks) p.status[c.id]='pass'
  const level = () => reportModel(transfer(p).project,false).audit
  assert.equal(level().zh.level,'conflict')
  assert.equal(level().en.level,'conflict')
  p.transport='udp';p.port=51820
  assert.equal(level().en.level,'conflict')
  p.server.ports.udp=[51820]
  assert.equal(level().en.level,'pass')
  p.status.tunnel='todo'
  assert.equal(level().en.level,'open')
  p.status.tunnel='pass'
  p.status.cell='na'
  assert.equal(level().zh.level,'open')
  assert.equal(transfer(p).project.status.cell,undefined)
  assert.equal(transfer(p).project.refundZone,'UTC+08:00')
  p.cellular='wifi'
  assert.equal(level().en.level,'pass')
  assert.deepEqual(level().zh.outcomes, outcomes(p,false))
  p.status.wifi='fail'
  assert.equal(level().zh.level,'fail')
  p.refundZone='unsafe value'
  assert.equal(transfer(p).project.refundZone,'')
})

import { chapterPrompt } from '../site/chapter-prompt.mjs'
test('step prompts point to the right public chapter and preserve scope in either language', () => {
  for (const en of [false,true]) {
    const links = ['buy','access','build','verify','monitor','diagnose','backup','recover'].map(anchor => {
      const text = chapterPrompt('beginner-walkthrough','',anchor,en)
      const link = new URL(text.split('\n')[3])
      assert.equal(link.pathname,'/vps-field-guide/' + (en?'en/':'') + 'beginner-walkthrough.html')
      assert.equal(link.hash, '#' + anchor)
      const n = ['buy','access','build','verify','monitor'].indexOf(anchor) + 1
      if (n) assert(text.split('\n')[2].includes(en ? 'Guide step ' + n : '教程第 ' + n + ' 步'))
      assert.equal(link.search, '')
      return text
    })
    assert.equal(new Set(links).size,8)
    for (const prompt of [links[0], chapterPrompt('buy', '', '', en)])
      assert.match(prompt, en ? /public links or redacted quotes/ : /公开链接或打码报价/)
  }
})
