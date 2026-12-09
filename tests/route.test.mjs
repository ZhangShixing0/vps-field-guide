import test from 'node:test'
import assert from 'node:assert/strict'
import { route, fields, defaults } from '../site/route.mjs'
import { clean, rows, verdict, evidenceText } from '../site/evidence.mjs'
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
test('unknown, mismatched and pending checks never silently pass', () => {
  const p = route({ ...defaults, stage: 'new', address: 'public' }, true),
    pass = Object.fromEntries(p.checks.map((c) => [c.id, 'pass']))
  assert.match(verdict(p, {}, null, true), /outstanding/)
  assert.match(verdict(p, pass, null, true), /manual checks passed/)
  assert.match(verdict(p, pass, { ...sample, exit: 'mismatch' }, true), /Failed/)
  assert.match(verdict(route(defaults), pass, null, true), /prerequisites/)
  assert.match(verdict(p, { ...pass, peak: 'na' }, null, true), /outstanding/)
})
