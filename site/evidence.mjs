import { states } from './route.mjs'
const requireValid = (ok) => {
  if (!ok) throw Error('Invalid vfg-2 evidence')
}
const stamp = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s))
const uint = (x, max) => Number.isInteger(x) && x >= 0 && x <= max
export function clean(d) {
  requireValid(
    d.schema === 'vfg-2' &&
      uint(d.count, 120) &&
      d.count > 0 &&
      ['match', 'mismatch', 'unknown', 'untested'].includes(d.exit),
  )
  requireValid(
    Array.isArray(d.plan) &&
      d.plan.length > 0 &&
      d.plan.length <= 84 &&
      d.plan.every(stamp) &&
      new Set(d.plan).size === d.plan.length,
  )
  requireValid(Array.isArray(d.runs) && Array.isArray(d.missed))
  const used = [...d.missed, ...d.runs.map((r) => r.slot)]
  requireValid(new Set(used).size === used.length && used.every((s) => d.plan.includes(s)))
  function metric(m) {
    requireValid(
      uint(m.n, d.count) && uint(m.ok, m.n) && uint(m.unknown, d.count) && m.n + m.unknown === d.count,
    )
    for (const x of [m.median, m.p95])
      requireValid(m.ok ? Number.isFinite(x) && x >= 0 && x < 1e7 : x === null)
    requireValid(m.p95 >= m.median)
    return { n: m.n, ok: m.ok, unknown: m.unknown, median: m.median, p95: m.p95 }
  }
  const runs = d.runs.map((r) => {
    requireValid(stamp(r.at) && Array.isArray(r.rows) && r.rows.length > 0 && r.rows.length <= 6)
    return {
      slot: r.slot,
      at: r.at,
      rows: r.rows.map((x, i) => {
        requireValid(
          x.target === 'ABCDEF'[i] &&
            ['v4', 'v6', 'dns-error'].includes(x.family) &&
            uint(x.port, 65535) &&
            x.port > 0,
        )
        return {
          target: x.target,
          family: x.family,
          port: x.port,
          ping: metric(x.ping),
          tcp: metric(x.tcp),
        }
      }),
    }
  })
  return { schema: 'vfg-2', count: d.count, plan: d.plan, missed: d.missed, exit: d.exit, runs }
}
export const exitText = (v, en) =>
  ({
    match: ['两站匹配', 'Both matched'],
    mismatch: ['至少一站不匹配', 'Mismatch'],
    unknown: ['证据不足', 'Inconclusive'],
    untested: ['未测', 'Untested'],
  })[v][+en]
export function rows(d) {
  return d.runs.flatMap((r) =>
    r.rows.flatMap((x) =>
      ['ping', 'tcp'].map((k) => {
        const m = x[k]
        return [
          r.at,
          x.target + ' ' + x.family,
          k === 'ping' ? 'ICMP' : 'TCP ' + x.port,
          m.ok + '/' + m.n,
          m.unknown,
          m.n ? ((1 - m.ok / m.n) * 100).toFixed(1) + '%' : '—',
          m.median ?? '—',
          m.p95 ?? '—',
        ]
      }),
    ),
  )
}
export const headings = (en) =>
  en
    ? ['Local time', 'ID', 'Probe', 'OK / known', 'Unknown', 'No reply / failure', 'Median ms', 'P95 ms']
    : ['本机时间', '编号', '探测', '成功 / 有效', '未知', '未应答或失败', '中位 ms', 'P95 ms']
export function findings(d, en) {
  const t = (a, b) => (en ? b : a),
    notes = []
  const all = d.runs.flatMap((r) => r.rows.map((x) => ({ ...x, at: r.at })))
  if (new Set(d.runs.map((r) => r.at.slice(11, 16))).size < 2)
    notes.push(
      t(
        '尚不能对照不同时段。补测平峰和常用高峰。',
        'No time-of-day comparison yet. Add quiet and busy windows.',
      ),
    )
  if (d.runs.length < d.plan.length)
    notes.push(
      t('计划尚有空缺，未采样的时段不能计作成功。', 'Some windows have no samples. Leave them open.'),
    )
  for (const id of new Set(all.map((x) => x.target))) {
    const group = all.filter((x) => x.target === id),
      sum = (k, f) => group.reduce((s, x) => s + x[k][f], 0)
    const n = sum('tcp', 'n'),
      ok = sum('tcp', 'ok'),
      ping = sum('ping', 'n'),
      replies = sum('ping', 'ok')
    const slow = group.filter((x) => x.tcp.p95 !== null).sort((a, b) => b.tcp.p95 - a.tcp.p95)[0]
    let line = id + ' · TCP ' + ok + '/' + n + ' · ICMP ' + replies + '/' + ping
    if (slow)
      line +=
        t('。最高一轮 TCP P95 为 ', ' · Highest window TCP P95 ') +
        slow.tcp.p95 +
        ' ms (' +
        slow.at +
        ')'
    if (group.some((x) => x.family === 'dns-error'))
      line += t('。地址解析失败，先核对目标。', ' · Check target resolution failures.')
    if (!n || ok < n)
      line += t(
        '。核对开放端口、拒绝或超时，再用实际应用重试。',
        ' · Verify open port, refusals and timeouts. Retest the app.',
      )
    else if (ping > replies)
      line += t(
        '。TCP 本次均成功，先核对 ICMP 限速或过滤。',
        ' · TCP succeeded in this sample. Check ICMP filtering or rate limits.',
      )
    if (sum('tcp', 'unknown') + sum('ping', 'unknown'))
      line += t(' 有未知样本，请检查工具和权限。', ' Unknown samples need a tool and permission check.')
    notes.push(line)
  }
  return notes
}
export function verdict(plan, status, data, en) {
  const t = (a, b) => (en ? b : a)
  if (data?.exit === 'mismatch' || plan.checks.some((c) => status[c.id] === 'fail'))
    return t('有失败项，请修复后复测', 'Failed checks need a retest')
  if (plan.blocked) return t('路线条件待确认，暂缓验收', 'Route prerequisites still open')
  if (plan.checks.some((c) => status[c.id] !== 'pass' && !(c.optional && status[c.id] === 'na')))
    return t('还有未测项目', 'Checks outstanding')
  if (
    data &&
    (data.runs.length !== data.plan.length ||
      data.exit === 'unknown' ||
      new Set(data.runs.map((r) => r.at.slice(11, 16))).size < 2 ||
      data.runs.some((r) => r.rows.some((x) => x.tcp.ok !== data.count || x.ping.ok !== data.count)))
  )
    return t(
      '人工项已完成，导入数据仍需复核',
      'Manual checks complete, review incomplete or unsuccessful measurements',
    )
  return t('所选人工项目通过，范围仅限本次记录', 'Selected manual checks passed for this record only')
}
export function evidenceText(d, en) {
  if (!d) return en ? 'No measurement file imported.' : '未导入自动测量文件。'
  const head = headings(en)
  return [
    (en ? 'Completed / planned' : '已测 / 计划') + ' ' + d.runs.length + '/' + d.plan.length,
    (en ? 'Missed' : '错过') + ' ' + (d.missed.join(', ') || '—'),
    (en ? 'Pending' : '待测') +
      ' ' +
      (d.plan.filter((x) => !d.missed.includes(x) && !d.runs.some((r) => r.slot === x)).join(', ') ||
        '—'),
    'HTTPS · ' + exitText(d.exit, en),
    '',
    ...findings(d, en).map((s) => '- ' + s),
    '',
    ...[head, head.map(() => '---'), ...rows(d)].map((r) => '| ' + r.join(' | ') + ' |'),
    '',
    en
      ? 'ICMP silence may be filtering. TCP failures include refusals. Latencies use successful attempts only.'
      : 'ICMP 未应答可能来自过滤。TCP 失败包含拒绝连接。延迟只统计成功样本。',
  ].join('\n')
}
export function manualText(plan, status, en) {
  return plan.checks
    .map(
      (c) =>
        '- ' + c.text + ' — ' + (states.find((s) => s[0] === status[c.id]) || states[0])[en ? 2 : 1],
    )
    .join('\n')
}

export function cleanServer(d) {
  requireValid(
    d.schema === 'vfg-server-2' &&
      stamp(d.at) &&
      ['unknown', 'ok', 'error'].includes(d.ssh) &&
      typeof d.rebootMarker === 'boolean',
  )
  const defaults = {}
  for (const k of ['pubkeyauthentication', 'passwordauthentication', 'kbdinteractiveauthentication']) {
    requireValid(['yes', 'no', 'unknown'].includes(d.defaults[k]))
    defaults[k] = d.defaults[k]
  }
  const ports = d.ports === null ? null : {}
  if (ports)
    for (const k of ['tcp', 'udp']) {
      const values = d.ports[k]
      requireValid(
        Array.isArray(values) && values.length <= 1024 && values.every((v) => uint(v, 65535) && v > 0),
      )
      ports[k] = values
    }
  return { schema: d.schema, at: d.at, ssh: d.ssh, defaults, ports, rebootMarker: d.rebootMarker }
}
export function serverText(s, en) {
  if (!s) return en ? 'Server snapshot not imported.' : '未导入服务器检查。'
  return [
    s.at,
    'sshd -t · ' + s.ssh,
    ...Object.entries(s.defaults).map(([k, v]) => k + ' · ' + v),
    ...['tcp', 'udp'].map(
      (k) => k.toUpperCase() + ' · ' + (s.ports ? s.ports[k].join(', ') || '—' : 'unknown'),
    ),
    '/run/reboot-required · ' + (s.rebootMarker ? 'yes' : 'no'),
    en
      ? 'Defaults can differ under Match. Non-loopback listeners require separate firewall and reachability checks.'
      : 'SSH 默认值可能受 Match 条件影响。非回环监听端口需要另查防火墙和公网可达性。',
  ].join('\n')
}
