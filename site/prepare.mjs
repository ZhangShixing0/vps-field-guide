import fs from 'node:fs'
import { pages, repo } from './catalog.mjs'
const write = (p, s) => fs.writeFileSync('site/pages/' + p, s + '\n')
fs.mkdirSync('site/pages/en', { recursive: true })
fs.cpSync('docs/figures', 'site/pages/figures', { recursive: true })
for (const en of [false, true]) {
  const pre = en ? 'en/' : '',
    suffix = en ? '.en' : ''
  write(
    pre + 'index.md',
    '---\nlayout: page\nsidebar: false\ntitle: ' +
      (en ? 'Self-hosted VPN setup and troubleshooting' : 'VPS 自建 VPN 教程与故障排查') +
      '\n---\n\n<Atlas />',
  )
  for (const [slug, cn, eng] of pages) {
    if (slug === 'diagnose') {
      write(
        pre + slug + '.md',
        '# ' +
          (en ? eng : cn) +
          '\n\n<Diagnosis />\n\n## ' +
          (en ? 'More symptoms' : '更多问题') +
          '\n\n[' +
          (en ? 'Browse all 24 questions' : '查看全部 24 问') +
          '](faq.md)',
      )
      continue
    }
    const file = (slug === 'worksheet' ? 'templates/acceptance' : 'docs/' + slug) + suffix + '.md'
    let s = fs
      .readFileSync(file, 'utf8')
      .replace(/\r/g, '')
      .replace(/^.*\[简体中文\].*\[English\].*$/gm, '')
    s = s
      .replace(/\]\(([^()\s]+\.md)(#[^)\s]*)?\)/g, (m, path, hash = '') => {
        if (path.startsWith('http')) return m
        let dest = path.includes('templates/')
          ? 'worksheet'
          : path
              .split('/')
              .pop()
              .replace(/(\.en)?\.md$/, '')
        if (slug === 'worksheet' && dest === 'acceptance' && !path.includes('docs/')) dest = 'worksheet'
        return '](' + (dest === 'README' ? 'index' : dest) + '.md' + hash + ')'
      })
      .replaceAll('](figures/', en ? '](../figures/' : '](./figures/')
    if (slug === 'worksheet')
      s = s.replace(
        '\n',
        '\n\n[' +
          (en ? 'Open the original Markdown to copy' : '打开 Markdown 原表，复制后填写') +
          '](' +
          repo +
          '/blob/main/' +
          file +
          ')\n',
      )
    if (slug === 'hysteria-timeout')
      s = s.replace(
        '\n',
        '\n\n[' +
          (en ? 'Walk through the packet observations' : '按收包结果一步步排查') +
          '](diagnose.md#udp)\n',
      )
    if (['buy','plan', 'measure', 'assistant', 'report'].includes(slug))
      s = s.replace('\n', '\n\n<Guide mode="' + slug + '" />\n')
    write(pre + slug + '.md', s.replace(/`(docker ps --format [^`]+)`/g, '<code v-pre>$1</code>'))
  }
}
