import { audit, journey, validHours, outcomes } from './journey.mjs'
import { states } from './route.mjs'
import { serverText } from './evidence.mjs'

// Carry only normalized observation counts and labeled checks, never project files or free text.
export function reportModel(p, en) {
  const reading = ({ n, ok, unknown, median, p95 }) => ({ n, ok, unknown, median, p95 })
  const data = p.data && {
    scope: p.data.scope,
    exit: p.data.exit,
    plan: p.data.plan,
    missed: p.data.missed,
    runs: p.data.runs.map(({ at, rows }) => ({
      at,
      rows: rows.map(({ target, family, port, tcp, ping }) => ({
        target, family, port, tcp: reading(tcp), ping: reading(ping),
      })),
    })),
  }
  function copy(english) {
    const verdict = audit(p, english)
    return {
      level: verdict.level,
      title: verdict.title,
      first: verdict.issues[0]?.code,
      issues: verdict.issues.map(v => v.text),
      outcomes: outcomes(p, english),
      checks: journey(p, english).checks.map(c => [
        c.text, (states.find(s => s[0] === p.status[c.id]) || states[0])[english ? 2 : 1],
      ]),
      server: serverText(p.server, english),
    }
  }
  return {
    kind: p.kind === 'buy' ? 'line' : 'acceptance',
    en, updated: new Date().toISOString(), hours: validHours(p.hours) ? p.hours : null,
    data: data || { scope: p.kind, runs: [], plan: [], missed: [], exit: 'untested' },
    audit: p.kind === 'buy' ? undefined : { zh: copy(false), en: copy(true) },
  }
}

export function renderReport(template, record) {
  const payload = JSON.stringify(record).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026')
  return template.replace('__FIELD_DATA__', () => payload)
}
