import fs from 'node:fs'
import path from 'node:path'
import { pages, base, origin, repo } from './catalog.mjs'
const dir = 'site/.vitepress/dist/',
  errors = []
fs.writeFileSync(
  dir + 'llms.txt',
  [
    '# VPS Field Guide 3.1',
    '',
    '> Personal VPS selection, peak-hour observations, deployment and acceptance. Ask for missing facts, preserve access and label unknowns.',
    '',
    '- [Start here](' + repo + '/blob/main/AI-START-HERE.md)',
    '- [按症状排查](' + repo + '/blob/main/knowledge/README.md)',
    '- [Symptom guide](' + repo + '/blob/main/knowledge/README.en.md)',
    '- [中文手册文本](' + origin + base + 'field-guide.zh.txt)',
    '- [Guide text](' + origin + base + 'field-guide.en.txt)',
    '- [Agent instructions](https://raw.githubusercontent.com/ZhangShixing0/vps-field-guide/main/skills/deploy-personal-vps/SKILL.md)',
    '- [Offline skill](' + origin + base + 'deploy-personal-vps.zip)',
    ...pages.flatMap(([id, zh, en]) => [
      '- [' + zh + '](' + origin + base + id + '.html)',
      '- [' + en + '](' + origin + base + 'en/' + id + '.html)',
    ]),
  ].join('\n') + '\n',
)
let count = 0
for (const lang of ['', 'en/'])
  for (const name of ['index', ...pages.map((x) => x[0])]) {
    const file = lang + name + '.html',
      html = fs.readFileSync(dir + file, 'utf8')
    if (
      !html.includes('lang="' + (lang ? 'en' : 'zh-CN') + '"') ||
      !html.includes('hreflang="en"') ||
      !html.includes(origin + base + lang + (name === 'index' ? '' : name + '.html'))
    )
      errors.push(file + ' metadata')
    if (name === 'index' && (!html.includes('field-shortcuts') || !html.includes('samplebar')))
      errors.push(file + ' missing homepage content')
    if (name === 'cases' && !html.includes('case-row')) errors.push(file + ' missing case index')
    for (const [, raw] of html.matchAll(
      /<(?:a|img|link|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g,
    )) {
      const u = new URL(raw, origin + base + file)
      if (u.origin !== origin) continue
      let target = decodeURIComponent(u.pathname.slice(base.length))
      if (!target || target.endsWith('/')) target += 'index.html'
      if (!path.extname(target)) target += '.html'
      if (!u.pathname.startsWith(base) || !fs.existsSync(dir + target)) {
        errors.push(file + ' -> ' + raw)
        continue
      }
      if (
        u.hash &&
        target.endsWith('.html') &&
        !fs
          .readFileSync(dir + target, 'utf8')
          .includes('id="' + decodeURIComponent(u.hash.slice(1)) + '"')
      )
        errors.push(file + ' missing anchor ' + raw)
      count++
    }
  }
if (errors.length) throw Error([...new Set(errors)].slice(0, 40).join('\n'))
fs.writeFileSync(dir + '.nojekyll', '')
console.log('Checked', 2 * (pages.length + 1), 'localized pages and', count, 'local references')
