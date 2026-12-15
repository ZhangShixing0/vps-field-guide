import { audit, labels, metrics, sampleTarget } from './journey.mjs'
import { origin, base } from './catalog.mjs'

// This is the entire interface to the renderer. No open text, raw rows or timestamps.
export function shareSummary(p, en) {
  if (p.kind !== 'host' || !p.data?.runs.length) return null
  const m = metrics(p)
  const { level, title } = audit(p, en)
  const t = (zh, english) => (en ? english : zh)
  function nextStep() {
    if (level === 'fail' || level === 'conflict')
      return t('先复核未通过或有冲突的检查项。', 'Review failed or conflicting checks first.')
    if (!m.consistent)
      return t(
        '固定网络、地址族及时区后复测。',
        'Retest with one network, IP family and time zone.',
      )
    if (m.outside || m.unknown || p.data.missed.length || p.data.runs.length !== p.data.plan.length)
      return t(
        '核对时段设置，补齐未测或未知的样本。',
        'Check time windows and repeat missing trials.',
      )
    if (m.n > m.ok)
      return t(
        '核对端口，在出现失败的时段复测。',
        'Check the port and repeat the affected periods.',
      )
    if (m.thin)
      return t(
        '每个时段至少测 ' + sampleTarget + ' 次，再比较。',
        'Collect ' + sampleTarget + ' trials in each period before comparing.',
      )
    if (level !== 'pass')
      return t('回到验收表，核对剩余检查项。', 'Review outstanding items in the full report.')
    return t(
      '换网络或更新配置后，再做一次验收。',
      'Retest after a network or configuration change.',
    )
  }
  return {
    title,
    level,
    next: nextStep(),
    windows: labels(en).map((label, i) => {
      const { ok, n, unknown } = m.windows[i]
      return { label, ok, n, unknown }
    }),
  }
}

export function drawSummary(canvas, data, en) {
  const c = canvas.getContext('2d')
  const t = (zh, english) => (en ? english : zh)
  const ink = '#101817',
    white = '#f3faf6',
    dim = '#baccc4',
    green = '#bdfe88',
    amber = '#ffad73'
  function box(x, y, w, h, fill) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function text(s, x, y, size, color = white, weight = 500, max = 1080, align = 'left') {
    c.font = weight + ' ' + size + 'px "Segoe UI", "Microsoft YaHei", system-ui, sans-serif'
    c.textAlign = align
    c.fillStyle = color
    c.fillText(s, x, y, max)
  }
  box(0, 0, 1200, 760, ink)
  for (let i = 0; i < 3; i++) box(60 + i * 13, 64 - i * 8, 8, 10 + i * 8, green)
  text('VPS FIELD GUIDE', 113, 75, 28, green, 700)
  text(t('线路体检  /  3.0', 'LINE CHECK  /  3.0'), 1140, 75, 26, dim, 600, 420, 'right')
  const peak = data.windows[2]
  const rate = peak.n ? Math.floor((peak.ok * 1000) / peak.n) / 10 + '%' : '—'
  text(t('晚高峰 TCP 连接成功率', 'Evening TCP success'), 60, 146, 32, white, 600)
  text(rate, 55, 246, 98, peak.n && peak.ok < peak.n ? amber : white, 700, 430)
  text(t('本轮验收', 'Verification'), 620, 146, 29, dim)
  text(data.title, 620, 219, 43, data.level === 'pass' ? green : amber, 650, 520)
  box(60, 282, 1080, 2, '#384a43')
  text(t('时段', 'Period'), 60, 333, 26, dim)
  text(t('成功 / 结果已知', 'Success / known'), 776, 333, 26, dim, 500, 250, 'right')
  text(t('未知', 'Unknown'), 1140, 333, 26, dim, 500, 175, 'right')
  for (const [i, w] of data.windows.entries()) {
    const y = 392 + i * 68
    text(w.label, 60, y, 29, white, 600, 170)
    const total = w.n + w.unknown
    box(248, y - 23, 320, 22, '#44534f')
    if (w.n) {
      box(248, y - 23, 320, 22, amber)
      box(248, y - 23, (320 * w.ok) / w.n, 22, green)
    }
    text(w.n ? w.ok + ' / ' + w.n : '—', 776, y, 30, white, 600, 194, 'right')
    text(total ? w.unknown : '—', 1140, y, 29, dim, 500, 180, 'right')
  }
  box(60, 568, 1080, 84, '#1e302a')
  box(60, 568, 6, 84, green)
  text(t('下一步', 'Next'), 86, 621, 29, green, 700)
  text(data.next, 210, 621, 30, white, 500, 910)
  text(
    t('仅限本轮样本，未知不计入成功率', 'This sample only. Unknowns excluded.'),
    60,
    714,
    23,
    dim,
    500,
    484,
  )
  text(
    (origin + base + (en ? 'en/' : '')).replace('https://', ''),
    1140,
    714,
    24,
    green,
    600,
    574,
    'right',
  )
}
