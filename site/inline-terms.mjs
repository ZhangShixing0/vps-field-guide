import { glossary } from './glossary.mjs'

// Match whole technical names, never parts of a URL, a command or a longer word.
// A few common words are only useful when tied to their networking context.
const spellings = new Map()
for (const word of glossary) {
  const names = [word.zh, word.en]
  if (word.id === 'backup') names.splice(0, 1, '备用线路', '备用节点', '备用入口', '备用连接')
  if (word.id === 'exit') names.push('出口 IP', '出口地址', 'egress IP')
  if (word.id === 'profile') names.push('connection profiles')
  if (word.id === 'timeout') names.push('timed out', 'timeouts')
  if (word.id === 'ip') names.push('IP address', 'IP addresses')
  if (word.id === 'port') names.push('ports')
  if (word.id === 'transfer') names.push('data allowance')
  for (const name of names) spellings.set(name.toLowerCase(), word.id)
}
const pattern = new RegExp(
  String.raw`https?:\/\/[^\s<>]+|[\w.+-]+@[\w.-]+|(?<![A-Za-z0-9_./-])(?:` +
    [...spellings.keys()]
      .filter((k) => /^[a-z]/.test(k))
      .sort((a, b) => b.length - a.length)
      .join('|') +
    String.raw`)(?![a-z0-9_/-]|\.[a-z0-9])|` +
    [...spellings.keys()]
      .filter((k) => !/^[a-z]/.test(k))
      .sort((a, b) => b.length - a.length)
      .join('|'),
  'gi',
)
export function termPieces(text, seen = new Set()) {
  const pieces = []
  let cursor = 0
  for (const match of text.matchAll(pattern)) {
    const label = match[0],
      id = spellings.get(label.toLowerCase())
    if (!id || seen.has(id)) continue
    if (cursor < match.index) pieces.push({ text: text.slice(cursor, match.index) })
    seen.add(id)
    pieces.push({ text: label, id })
    cursor = match.index + label.length
  }
  if (cursor < text.length) pieces.push({ text: text.slice(cursor) })
  return pieces
}
