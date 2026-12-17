import { routes } from '../knowledge/routes.mjs'
import { grades, publicRecord } from '../knowledge/records.mjs'
import { glossary } from './glossary.mjs'
import { walkthrough } from './walkthrough.mjs'
import { lesson } from './reading.mjs'
import fs from 'node:fs'
import { pages, repo } from './catalog.mjs'
function write(p, s) {
  const id = p.split('/').pop().slice(0, -3)
  const en = p.startsWith('en/')
  if (!['index', 'assistant', 'glossary', 'monitor'].includes(id)) {
    const { title, intro } = lesson(id, en)
    let body = s.replace(/^# .+\n/, '').trim()
    // The site has a dedicated chapter menu. Keep the repository's own nav in Markdown.
    body = body.replace(/^\[(首页|Home)\]\(index\.md\).*$/gm, '').trim()
    if (id === 'faq' || id === 'beginner-walkthrough')
      body = body.slice(body.indexOf('<a id="buy"'))
    if (id === 'beginner-walkthrough') body = walkthrough(body, en)
    if (['cases', 'acceptance', 'field'].includes(id))
      body = body.replace(/^\[.+?\]\(.+?\) · [^\n]+\n/, '').trim()
    if (id === 'cases') body = '<CaseIndex />\n\n' + body
    if (id === 'faq') {
      body = body.replace(
        /^\[(?:展开操作步骤|Detailed steps)\]/gm,
        en ? '[Read the full guide →]' : '[去看这部分教程 →]',
      )
      body = body.replace(
        /^### (.+)\n([\s\S]*?)(?=^### |^<a id=|^---|$(?![\s\S]))/gm,
        (_, heading, answer) =>
          '<details class="quick-answer">\n<summary>\n\n### ' +
          heading +
          '\n\n</summary>\n\n' +
          answer.trim() +
          '\n\n</details>\n\n',
      )
      if ((body.match(/<details class="quick-answer">/g) || []).length !== 24)
        throw Error('FAQ count changed')
    }
    body = body.replace(/\n---\s*$/, '')
    const head = [
      '---',
      'layout: page',
      'sidebar: false',
      'aside: false',
      'title: ' + JSON.stringify(title),
      'description: ' + JSON.stringify(intro),
      '---',
    ]
    s = [
      ...head,
      '',
      '<FieldReader page-id="' + id + '" key="' + p + '">',
      '<template #heading>',
      '',
      '# ' + title,
      '',
      '</template>',
      '',
      body,
      '',
      '</FieldReader>',
    ].join('\n')
  }
  fs.writeFileSync('site/pages/' + p, s + '\n')
}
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
    if (slug === 'monitor') {
      const { title, intro } = lesson(slug, en)
      write(pre + 'monitor.md', [
        '---', 'layout: page', 'sidebar: false', 'aside: false',
        'title: ' + JSON.stringify(title), 'description: ' + JSON.stringify(intro), '---',
        '', '<MonitorPage>', '<template #heading>', '', '# ' + (en ? 'How stable is your VPS at peak hours?' : '到了晚高峰，VPS 还稳吗？'), '',
        en ? 'Compare afternoon and evening latency in Field Monitor. See failed connections and check both exit IPs.' : '用 Field Monitor 监控面板对比下午和晚上的延迟，查看失败的连接，核对主备节点的出口 IP。',
        '', '</template>', '</MonitorPage>',
      ].join('\n'))
      continue
    }
    if (slug === 'glossary') {
      const { title, intro } = lesson(slug, en)
      // Keep definitions in the generated Markdown so site search and direct links
      // work with the same entries as the standalone dictionary.
      const rows = glossary.map((word) =>
        [
          '<section v-show="shown.has(\'' + word.id + '\')">',
          '',
          '## ' + (en ? word.en : word.zh) + ' {#' + word.id + '}',
          '',
          word.full || (!en && word.zh !== word.en ? word.en : '')
            ? '<small>' + (word.full || word.en) + '</small>'
            : '',
          '',
          en ? word.enText : word.cnText,
          '',
          '</section>',
        ].join('\n'),
      )
      write(
        pre + 'glossary.md',
        [
          '---',
          'layout: page',
          'sidebar: false',
          'aside: false',
          'title: ' + JSON.stringify(title),
          'description: ' + JSON.stringify(intro),
          '---',
          '',
          '<GlossaryPage>',
          '<template #title>',
          '',
          '# ' + title,
          '',
          '</template>',
          '<template #default="{ shown }">',
          '',
          ...rows,
          '',
          '</template>',
          '</GlossaryPage>',
        ].join('\n'),
      )
      continue
    }
    const path = routes.find((x) => x.id === slug)
    if (path) {
      const evidence = publicRecord(path.evidence)
      const localLink = (id) => id.replace(/^(\w[\w-]*)/, '$1.md')
      const t = (a, b) => (en ? b : a)
      const body = [
        '# ' + path.heading[+en],
        '<TroublePath id="' + slug + '"/>',
        '## ' + t('哪些结论还不能下', 'What remains uncertain'),
        path.limit[+en],
        '## ' + t('怎么确认恢复了', 'How to verify recovery'),
        path.verify[+en],
        '[' +
          t('查看对应的手册章节', 'Read the relevant chapter') +
          '](' +
          localLink(path.read) +
          ')',
      ]
      if (evidence) {
        body.push(
          '## ' + t('相关案例', 'Related case'),
          grades[evidence.grade][+en] + ' · ' + evidence.name,
          evidence.note[+en],
          '[' +
            evidence.title[+en] +
            '](' +
            (evidence.href.startsWith('https:') ? evidence.href : localLink(evidence.href)) +
            ')',
        )
      }
      write(pre + slug + '.md', body.join('\n\n') + '\n')
      continue
    }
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
        if (slug === 'worksheet' && dest === 'acceptance' && !path.includes('docs/'))
          dest = 'worksheet'
        return '](' + (dest === 'README' ? 'index' : dest) + '.md' + hash + ')'
      })
      .replaceAll('](figures/', en ? '](../figures/' : '](./figures/')
    if (slug === 'week')
      s = s.replace(/^.*\]\(https:\/\/zhangshixing0\.github\.io\/vps-field-guide\/(?:en\/)?week\.html\).*$/gm, '')
        .replace('\n', '\n\n<WeekPlan />\n')
    if (slug === 'ip-check' || slug === 'komari')
      s = s.replace('\n', '\n\n<FollowUp mode="' + slug + '" />\n')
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
    if (slug === 'buy') s = '# ' + (en ? 'Buying your first VPS' : '第一次买 VPS') + '\n\n<BuyIntro />'
    if (['plan', 'measure', 'report'].includes(slug))
      s = s.replace('\n', '\n\n<Guide mode="' + slug + '" />\n')
    if (slug === 'assistant') {
      const title = en ? 'AI setup' : 'AI 部署'
      s =
        '---\nlayout: page\nsidebar: false\naside: false\ntitle: ' +
        title +
        '\ndescription: ' +
        (en
          ? 'Use VPS Field Guide and RackNerd and QQG case studies with AI to choose, set up and verify a self-hosted VPN.'
          : '复制指令，让 AI 读取 VPS 实地手册和 RackNerd、QQG 实测记录，带你选购、搭建、排障和验收自建 VPN。') +
        '\n---\n\n<AssistantPage />\n\n<noscript><a href="' +
        repo +
        '/blob/main/' +
        file +
        '">' +
        title +
        '</a></noscript>'
    }
    write(pre + slug + '.md', s.replace(/`(docker ps --format [^`]+)`/g, '<code v-pre>$1</code>'))
  }
}
