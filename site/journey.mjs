import { defaults, fields, route, states } from './route.mjs'
import { clean, cleanServer, serverText, evidenceText, manualText } from './evidence.mjs'
const must = (x) => {
  if (!x) throw Error('Invalid project or evidence')
}
const pair = (en) => (a, b) => (en ? b : a)
export const bands = ['quiet', 'afternoon', 'evening']
export const labels = (en) => (en ? ['Quiet', 'Afternoon', 'Evening'] : ['平峰', '下午', '晚高峰'])
export const modes = [
  ['chat', '聊天助手一步步教我', 'Chat guidance'],
  ['local', '本地助手协助执行', 'Local coding assistant'],
  ['manual', '我自己操作', 'Manual steps'],
]
export const fresh = (kind = 'buy', name = '') => ({
  kind,
  name,
  a: { ...defaults, stage: kind === 'buy' ? 'buy' : 'new' },
  mode: 'chat',
  stepOrder: 'login-first',
  planned: false,
  confirmed: false,
  cellular: 'unknown',
  refundTime: '',
  refundZone: '',
  done: [],
  cursor: 0,
  help: false,
  status: {},
  data: null,
  server: null,
  history: [],
  hours: [9, 15, 19],
  port: 443,
  transport: 'tcp',
  renew: '',
  paidUntil: '',
  network: 'home',
  buy: {
    city: '',
    carrier: '',
    region: '',
    budget: 0,
    currency: 'CNY',
    people: 1,
    usage: 'web',
    gb: 0,
    chosen: '',
    offers: Array.from({ length: 6 }, () => ({
      price: 0,
      renew: 0,
      quota: 0,
      url: '',
      terms: false,
    })),
  },
})
const text = (v, n = 40) =>
  typeof v === 'string' ? v.replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, n) : ''
const num = (v, max = 1e8) => (Number.isFinite(v) && v >= 0 && v <= max ? v : 0)
const date = (v) =>
  typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) ? v : ''
const pick = (v, opts) => (opts.includes(v) ? v : opts[0])
export function publicLink(v) {
  try {
    const u = new URL(v)
    return u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      u.href.length < 400
      ? u.href
      : ''
  } catch {
    return ''
  }
}
export function measurement(raw, kind, legacy = false) {
  must(!raw.hosts && !raw.data)
  must(raw.scope === kind || (!raw.scope && legacy))
  const d = clean(raw)
  const first = d.runs[0]?.rows || []
  must(kind === 'buy' || first.length <= 1)
  must(
    d.runs.every(
      (r) => r.rows.length === first.length && r.rows.every((x, i) => x.port === first[i].port),
    ),
  )
  return { ...d, scope: kind }
}
export function restore(raw) {
  must(raw?.schema === 'vfg-project-21' && ['buy', 'host'].includes(raw.project?.kind))
  const r = raw.project,
    p = fresh(r.kind, text(r.name))
  for (const [k, , , opts] of fields)
    p.a[k] = pick(
      r.a?.[k],
      opts.map((o) => o[0]),
    )
  p.a.stage = p.kind === 'buy' ? 'buy' : r.a?.stage === 'existing' ? 'existing' : 'new'
  p.mode = pick(
    r.mode,
    modes.map((m) => m[0]),
  )
  p.planned = r.planned === true
  // Old records had no distinction between preselected and confirmed answers.
  p.confirmed = p.planned && r.confirmed === true &&
    fields.every(([k,,,opts]) => opts.some(([id]) => id === r.a?.[k]))
  p.cellular = pick(r.cellular, ['unknown', 'required', 'wifi'])
  p.refundTime = typeof r.refundTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.refundTime) ? r.refundTime : ''
  p.refundZone = typeof r.refundZone === 'string' && /^UTC[+-](?:(?:0\d|1[0-3]):(?:00|15|30|45)|14:00)$/.test(r.refundZone) ? r.refundZone : ''
  p.help = r.help === true
  p.network = pick(r.network, ['home', 'mobile', 'office', 'other'])
  p.port = (Number.isInteger(r.port) && num(r.port, 65535)) || 443
  p.transport = pick(r.transport, ['tcp', 'udp'])
  p.renew = date(r.renew)
  p.paidUntil = date(r.paidUntil)
  if (Array.isArray(r.hours) && r.hours.length === 3 && validHours(r.hours))
    p.hours = r.hours.slice()
  if (p.kind === 'buy') {
    const b = r.buy || {}
    for (const k of ['city', 'carrier', 'region']) p.buy[k] = text(b[k])
    p.buy.budget = num(b.budget)
    p.buy.gb = num(b.gb)
    p.buy.people = Math.max(1, Math.floor(num(b.people, 10000)))
    p.buy.currency = pick(b.currency, ['CNY', 'USD', 'EUR', 'GBP', 'JPY', 'HKD'])
    p.buy.usage = pick(b.usage, ['web', 'video', 'private'])
    p.buy.chosen = pick(b.chosen, ['', 'A', 'B', 'C', 'D', 'E', 'F'])
    p.buy.offers = p.buy.offers.map((_, i) => {
      const o = b.offers?.[i] || {}
      return {
        price: num(o.price),
        renew: num(o.renew),
        quota: num(o.quota),
        url: publicLink(o.url),
        terms: o.terms === true,
      }
    })
  }
  if (r.data) p.data = measurement(r.data, p.kind)
  if (r.server) {
    must(p.kind === 'host')
    p.server = cleanServer(r.server)
  }
  const plan = journey(p, false)
  // 2.1 placed measurement before recovery login. Preserve progress by task, including snapshots.
  const legacyHost = p.kind === 'host' && !r.stepOrder
  const remap = (i) => (legacyHost && i < 2 ? 1 - i : i)
  p.done = plan.steps
    .map((_, i) => i)
    .filter((i) => Array.isArray(r.done) && r.done.includes(remap(i)))
  if (Number.isInteger(r.cursor) && plan.steps[r.cursor] && (r.cursor || p.done.length || p.help))
    p.cursor = remap(r.cursor)
  for (const c of plan.checks)
    if (states.some(([id]) => id === r.status?.[c.id] && (c.optional || id !== 'na')))
      p.status[c.id] = r.status[c.id]
  if (p.cellular === 'wifi' && usesPhone(p) && !p.status.cell) p.status.cell='na'
  // History is stored as typed snapshots, never executable HTML or free-form prompts.
  if (Array.isArray(r.history))
    p.history = r.history.slice(0, 12).map((x) => {
      must(x.kind === p.kind)
      return {
        ...restore({ schema: raw.schema, project: { ...x, history: [] } }),
        savedAt: date(x.savedAt),
      }
    })
  return p
}
export function transfer(p) {
  return { schema: 'vfg-project-21', project: restore({ schema: 'vfg-project-21', project: p }) }
}
export function archive(p) {
  if (!p.data && !p.server && !Object.keys(p.status).length && !p.done.length) return
  const snap = JSON.parse(
    JSON.stringify({ ...p, history: [], savedAt: new Date().toISOString().slice(0, 10) }),
  )
  p.history = [snap, ...p.history].slice(0, 12)
}
export function purchase(p, name) {
  const n = fresh('host', name)
  n.a = { ...p.a, stage: 'new', address: 'unknown', udp: 'unknown' }
  if (p.buy.usage === 'private') {
    n.a.goal = 'lan'
    n.transport = 'udp'
    n.port = 51820
  }
  n.paidUntil = p.paidUntil
  n.renew = p.renew
  n.refundTime = p.refundTime
  n.refundZone = p.refundZone
  n.mode = p.mode
  n.hours = p.hours.slice()
  return n
}
export function validHours(h) {
  return (
    h.length === 3 &&
    h.every((x, i) => Number.isInteger(x) && x >= 0 && x < 24 && (!i || x > h[i - 1]))
  )
}
export function band(at, h) {
  if (!validHours(h)) return -1
  const hour = +at.slice(11, 13)
  return hour < h[0] ? -1 : hour < h[1] ? 0 : hour < h[2] ? 1 : 2
}
// Match the probe defaults. A minimum sample is a screening rule, not an uptime guarantee.
export const sampleTarget = 30
export function metrics(p, id = 'A') {
  const runs = (p.data?.runs || []).flatMap((r) =>
    r.rows
      .filter((x) => x.target === id)
      .map((x) => ({ ...x, at: r.at, period: band(r.at, p.hours) })),
  )
  const windows = bands.map((_, i) => {
    const entries = runs.filter((r) => r.period === i)
    const total = (key) => entries.reduce((sum, r) => sum + r.tcp[key], 0)
    return { n: total('n'), ok: total('ok'), unknown: total('unknown') }
  })
  const coverage = windows.map((w) => w.ok > 0)
  const sum = (k, f) => runs.reduce((n, r) => n + r[k][f], 0)
  const worst = Math.max(0, ...runs.map((r) => r.tcp.p95 || 0))
  return {
    runs,
    coverage,
    windows,
    thin: windows.some((w) => w.n < sampleTarget),
    ok: sum('tcp', 'ok'),
    n: sum('tcp', 'n'),
    unknown: sum('tcp', 'unknown'),
    echo: sum('ping', 'ok'),
    sent: sum('ping', 'n'),
    worst,
    outside: runs.some((r) => r.period < 0),
    consistent:
      new Set(runs.map((r) => r.at.slice(-6))).size <= 1 &&
      new Set(runs.map((r) => r.family)).size <= 1,
  }
}
// A zero in an existing shopping record means “unknown”, never a free year.
export function twoYearCost({ price, renew }) {
  const amounts = [price, renew].map((value) => Math.round(num(value) * 100))
  return amounts.every((value) => value > 0) ? (amounts[0] + amounts[1]) / 100 : null
}
export function compare(p, en) {
  const t = pair(en),
    b = p.buy
  return b.offers.map((o, i) => {
    const id = 'ABCDEF'[i],
      m = metrics(p, id),
      notes = []
    if (b.budget && Math.max(o.price, o.renew) > b.budget)
      notes.push(t('首年或续费超预算', 'First year or renewal exceeds budget'))
    if (b.gb && o.quota && o.quota < b.gb) notes.push(t('月流量不足', 'Quota too small'))
    if (twoYearCost(o) === null || !num(o.quota) || !o.terms)
      notes.push(t('补齐价格、流量和商家条款', 'Confirm prices, quota and terms'))
    if (!m.coverage.every(Boolean))
      notes.push(t('补测缺少成功连接的时段', 'Get successful connections in missing periods'))
    else if (m.thin)
      notes.push(
        t(
          '样本偏少，每个时段补到 ' + sampleTarget + ' 次再排序',
          'Small sample. Collect ' + sampleTarget + ' trials per window before ranking.',
        ),
      )
    if (!m.consistent || m.outside || m.unknown || p.data?.runs.length !== p.data?.plan.length)
      notes.push(t('采样不完整或条件变化', 'Incomplete or mixed observations'))
    if (m.n > m.ok)
      notes.push(t('TCP 有失败，核对端口后复测', 'TCP failures need a port check and retest'))
    return { id, m, o, notes, total: twoYearCost(o) }
  })
}
export const usesPhone = p => ['android', 'ios', 'multi'].includes(p.a.device)
export function journey(p, en) {
  const t = pair(en)
  if (p.kind === 'buy')
    return {
      title: t('先选适合自己的套餐', 'Choose a plan before buying'),
      checks: [],
      blocked: true,
      steps: [
        {
          title: t('看套餐的费用和流量', 'Check costs and data caps'),
          body: t(
            '对照首年价和续费价，确认每月流量怎么算。',
            'Compare the first year with renewal and check how traffic is counted.',
          ),
          page: 'buy',
        },
        {
          title: t('向商家要测试地址', 'Ask for a permitted test target'),
          body: t(
            '确认地区、运营商线路、计费和退款期限。拿不到测试地址就记为未知。',
            'Check region, carrier, billing and refund window. Mark missing evidence unknown.',
          ),
          page: 'buy#ask',
        },
        {
          title: t('先试一次，再约三个时段', 'Try once, then schedule three periods'),
          body: t(
            '保持同一网络，按 A 到 F 顺序测候选。只把买前结果导入选购档案。',
            'Keep the network and A–F order fixed. Import only into the buying file.',
          ),
          page: 'measure',
        },
        {
          title: t('比较后决定是否下单', 'Decide whether to buy'),
          body: t(
            '先核对退款时限。开通后，在退款截止前复测实际机器。',
            'Check the refund window and retest the delivered server before it closes.',
          ),
          page: 'buy#compare',
        },
      ],
    }
  const q = route(p.a, en)
  q.steps.splice(0, 0, {
    title: t('找到登录信息，试一次救援登录', 'Find login details and test recovery'),
    body: t(
      '在服务商面板核对系统、登录用户、端口和控制台。按首次登录说明验证备用入口。',
      'Check OS, login, port and console in the provider panel. Follow the first login instructions.',
    ),
    page: 'unbox',
  })
  q.steps[2].page = 'unbox#entry'
  q.steps[3].page = 'beginner-walkthrough#access'
  const mobile = usesPhone(p)
  if (p.a.goal !== 'apps') q.checks.push({
    id: 'tunnel',
    text: t('主设备有近期 WireGuard 握手、收发增长且路由符合目标', 'Primary device has a recent WireGuard handshake, traffic and the intended route'),
  })
  if (p.a.goal !== 'apps' && p.a.device === 'multi') q.checks.push({
    id:'phoneTunnel',
    text:t('手机使用独立配置，已单独核对握手、收发和路由', 'Phone has its own profile, verified handshake, traffic and route'),
  })
  if (!mobile || p.a.device === 'multi')
    q.checks.push({
      id: 'desktop',
      text: t('电脑或路由器下的实际请求', 'Real request on desktop or router'),
    })
  if (mobile)
    q.checks.push(
      { id: 'wifi', text: t('手机 Wi-Fi 实际请求', 'Phone on Wi-Fi') },
      {
        id: 'cell',
        text: t('同一手机关闭 Wi-Fi 后用移动数据', 'Same phone on mobile data'),
        optional: p.cellular === 'wifi',
      },
    )
  if (p.a.udp === 'no' && p.a.goal !== 'apps')
    q.steps.find((s) => s.page === 'diagnose#udp').page = 'unbox#tunnel'
  return q
}
export function audit(p, en) {
  const t = pair(en),
    issues = [],
    add = (level, cn, eng) => issues.push({ level, text: t(cn, eng) })
  if (p.kind === 'buy')
    return { level: 'open', title: t('仅供选购，不能验收实机', 'Buying evidence only'), issues }
  const plan = journey(p, en),
    d = p.data,
    s = p.server,
    m = metrics(p)
  if (!Number.isInteger(p.port) || p.port < 1 || p.port > 65535)
    add('open', '请填写实际监听端口。', 'Enter a valid listener port.')
  if (!p.confirmed)
    add('open', '先核对要连接的设备和用途，再确认路线。', 'Confirm your devices and intended use before accepting the plan.')
  if (p.confirmed && p.a.goal !== 'apps' && p.transport !== 'udp')
    add('conflict', '这条 WireGuard 路线要核对 UDP 监听。请填服务器内部的 UDP 端口，测线用的 TCP 端口另算。', 'WireGuard needs its local UDP listener. The TCP probe port checks a different service.')
  if (p.confirmed && usesPhone(p) && p.cellular !== 'wifi' && p.status.cell !== 'pass' && p.status.cell !== 'fail')
    add('open', '手机关闭 Wi-Fi，用移动数据再打开同一网页。只用 Wi-Fi 可在路线里注明。', 'Turn off Wi-Fi and open the same page on mobile data. Choose Wi-Fi only in your plan if appropriate.')
  if (!p.planned || plan.blocked)
    add(
      'open',
      '先确认路线、入口地址和必要的握手条件。',
      'Confirm route, ingress and required handshakes.',
    )
  if (d?.exit === 'mismatch') add('fail', 'HTTPS 出口与预期不符。', 'HTTPS exit mismatch.')
  if (s?.ssh === 'error')
    add('fail', 'SSH 配置校验失败，保留当前会话。', 'SSH validation failed. Keep the session open.')
  if (!s) add('open', '缺少本机服务器快照。', 'Server snapshot missing.')
  if (s) {
    if (s.ssh === 'unknown' || Object.values(s.defaults).includes('unknown'))
      add('open', 'SSH 检查不完整。', 'SSH checks incomplete.')
    if (s.defaults.pubkeyauthentication === 'no')
      add(
        p.status.access === 'pass' ? 'conflict' : 'review',
        '默认公钥认证关闭。核对 Match 条件和新会话实际认证方式。',
        'Public keys off by default. Check Match and fresh login method.',
      )
    if (
      s.defaults.passwordauthentication === 'yes' ||
      s.defaults.kbdinteractiveauthentication === 'yes'
    )
      add(
        'review',
        '默认允许密码或交互认证。核对预期策略和多因素要求。',
        'Review password or interactive defaults against MFA policy.',
      )
    if (s.rebootMarker)
      add(
        'review',
        '系统提示重启，安排维护后复测。',
        'Reboot indicated. Plan maintenance and retest.',
      )
    if (!s.ports) add('open', '没有监听端口记录。', 'Listeners unavailable.')
    else if (!s.ports[p.transport].includes(p.port))
      add(
        p.status.ports === 'pass' || p.status.app === 'pass' ? 'conflict' : 'review',
        '没有看到预期的本机监听端口。核对映射、容器和快照时间。',
        'Expected local listener absent. Check mapping, containers and snapshot time.',
      )
  }
  if (!d) add('open', '尚未导入这台机器的测量。', 'No measurements for this server.')
  else {
    const missing = labels(en).filter((_, i) => !m.coverage[i])
    if (missing.length)
      add(
        p.status.peak === 'pass' ? 'conflict' : 'open',
        '缺少成功的 TCP 对照时段：' + missing.join('、'),
        'Missing successful TCP windows: ' + missing.join(', '),
      )
    if (!missing.length && m.thin)
      add(
        'review',
        '有时段不足 ' + sampleTarget + ' 次，先补测再评估。',
        'Collect ' + sampleTarget + ' trials per window before assessment.',
      )
    if (m.n > m.ok) {
      add('review', '有 ' + (m.n-m.ok) + ' 次 TCP 连接失败，请核对端口和实际网页。',
        'Failed TCP connections · ' + (m.n-m.ok) + '. Check the port and an actual page.')
      issues[issues.length - 1].code = 'tcp-failures'
    }
    if (!m.consistent || m.outside)
      add('review', '核对地址族、时区和采样时段，再用同样的条件复测。',
        'Check the IP family, time zone and sampling windows. Retest under consistent conditions.')
    if (d.missed.length || d.runs.length !== d.plan.length || m.unknown)
      add('review', '计划还没测完或有未知结果。请检查电脑和网络状态后补测。',
        'Some results are unknown or missing. Check your computer and network, then repeat missing tests.')
    if (m.sent === 0 || m.echo < m.sent || m.runs.some((r) => r.ping.unknown))
      add(
        'review',
        'Ping 未知或有未应答。结合实际请求判断是否被过滤。',
        'Check missing ICMP replies against real requests and filtering.',
      )
    if (d.exit === 'unknown' || (p.a.exit === 'fixed' && p.a.goal !== 'lan' && d.exit !== 'match'))
      add(
        'open',
        '核对指定出口或重新取得 HTTPS 观测。',
        'Verify the required exit or repeat HTTPS checks.',
      )
  }
  for (const c of plan.checks) {
    const v = p.status[c.id]
    if (c.id === 'cell' && p.confirmed && !c.optional && v !== 'fail') continue
    if (v === 'fail') add('fail', c.text + ' 未通过', c.text + ' failed')
    else if (v !== 'pass' && !(c.optional && v === 'na'))
      add('open', c.text + ' 未测', c.text + ' untested')
  }
  issues.sort(
    (a, b) =>
      ['fail', 'conflict', 'open', 'review'].indexOf(a.level) -
      ['fail', 'conflict', 'open', 'review'].indexOf(b.level),
  )
  const level =
    ['fail', 'conflict', 'open', 'review'].find((k) => issues.some((i) => i.level === k)) || 'pass'
  return {
    level,
    title: {
      fail: t('未通过', 'Failed'),
      conflict: t('证据冲突，先复核', 'Conflicting evidence'),
      open: t('证据不足，继续验证', 'Evidence incomplete'),
      review: t('待复核', 'Review required'),
      pass: t('本次所列检查通过', 'Recorded checks passed'),
    }[level],
    issues,
  }
}

// These are separate claims. A working browser does not establish a healthy line.
export function outcomes(p, en = false) {
  if (p.kind !== 'host') return []
  const t = pair(en), m = metrics(p)
  const state = id => {
    const value = p.status[id]
    if (value === 'fail') return t('未通过', 'Failed')
    if (id === 'cell' && value === 'na' && p.cellular === 'wifi') return t('仅用 Wi-Fi', 'Wi-Fi only')
    return value === 'pass' ? t('自测通过', 'Reported working') : t('待验证', 'Untested')
  }
  const coverage = m.coverage.filter(Boolean).length
  return [
    ...(!p.confirmed ? [[t('设备和用途', 'Devices and use'), t('待确认', 'To confirm')]] : [
      ...(!usesPhone(p) || p.a.device === 'multi' ? [[t('电脑或路由器', 'Desktop or router'), state('desktop')]] : []),
      ...(usesPhone(p) ? [[t('手机 Wi-Fi', 'Phone Wi-Fi'),state('wifi')],[t('手机移动数据', 'Mobile data'),state('cell')]] : []),
      ...(p.a.goal === 'apps' ? [] : [['WireGuard', p.transport !== 'udp' || (p.server?.ports && !p.server.ports.udp.includes(p.port))
        ? t('核对监听', 'Check listener') : p.a.udp !== 'yes' ? t('确认握手', 'Check handshake') : state('tunnel')]]),
      ...(p.a.goal !== 'apps' && p.a.device === 'multi' ? [[t('手机独立隧道','Phone tunnel'),state('phoneTunnel')]] : []),
    ]),
    [t('登录和恢复', 'Access and recovery'), state('access')],
    [t('服务器快照', 'Server snapshot'), p.server ? t('已导入', 'Imported') : t('待提供', 'Missing')],
    [t('有 TCP 成功记录的时段', 'Periods with a TCP success'), coverage + ' / 3'],
  ]
}
