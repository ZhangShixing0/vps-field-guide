import { routes } from '../knowledge/routes.mjs'
import { grades, publicRecord } from '../knowledge/records.mjs'
import { glossary, categories } from './glossary.mjs'
import { walkthrough } from './walkthrough.mjs'
import { lesson } from './reading.mjs'
import fs from 'node:fs'
import { pages, repo } from './catalog.mjs'
function write(p, s) {
  const id = p.split('/').pop().slice(0, -3)
  const en = p.startsWith('en/')
  if (id !== 'index') {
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
      const topics = [
        'buy', 'buy', 'plan', 'unbox', 'unbox', 'ssh-login', 'field', 'beginner-walkthrough#recover',
        'hysteria-timeout', 'phone-desktop', 'all-timeout', 'after-ip-change', 'global-ip-leak',
        'acceptance', 'global-ip-leak', 'ip-check', 'unexpected-ip', 'failover-test', 'failover-test',
        'week', 'first-vps', 'ssh-login', 'acceptance', 'worksheet',
      ]
      body = body.replace(/^\[(?:展开操作步骤|Detailed steps)\]\(.*\)\n/gm, '')
      body = body.replace(
        /^### (.+)\n([\s\S]*?)(?=^### |^<a id=|^---|$(?![\s\S]))/gm,
        (_, heading, answer) => {
          const [page, anchor] = topics[parseInt(heading, 10) - 1].split('#')
          const label = anchor ? (en ? 'Recover your setup' : '恢复配置的步骤') : lesson(page, en).title
          const next = '[' + label + ' →](' + page + '.md' + (anchor ? '#' + anchor : '') + ')'
          return [
            '<details class="quick-answer">\n<summary>', '### ' + heading, '</summary>',
            answer.trim(), next, '</details>', '',
          ].join('\n\n')
        },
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
      write(pre + 'monitor.md', '<MonitorPage />')
      continue
    }
    if (slug === 'glossary') {
      // Keep definitions in the generated Markdown so site search and direct links
      // work with the same entries as the glossary filters.
      const rows = categories.map(([group, zh, english]) => {
        const words = glossary.filter(word => word.group === group)
        return [
          `<div v-show="groupsShown.has('${group}')">`,
          '## ' + (en ? english : zh) + ' {#terms-' + group + '}',
          ...words.map(word => [
            `<section v-show="shown.has('${word.id}')">`,
            '### ' + (en ? word.en : word.zh) + ' {#' + word.id + '}',
            word.full || (!en && word.zh !== word.en) ? '<small>' + (word.full || word.en) + '</small>' : '',
            en ? word.enText : word.cnText,
            '</section>',
          ].join('\n\n')),
          '</div>',
        ].join('\n\n')
      })
      write(pre + 'glossary.md', [
        '<GlossaryPage v-slot="{ shown, groupsShown }">', ...rows, '</GlossaryPage>',
      ].join('\n\n'))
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
        '## ' + path.example.title[+en],
        path.example.situation[+en],
        path.example.check[+en],
        '## ' + t('回到原来的设备复测', 'Retest on the original device'),
        path.limit[+en],
        path.verify[+en],
        ...(path.read.includes('#') ? ['[' + lesson(path.read.split('#')[0], en).title + '](' + localLink(path.read) + ')'] : []),
      ]
      if (evidence) {
        body.push(
          '## ' + evidence.title[+en],
          grades[evidence.grade][+en] + ' · ' + evidence.name,
          evidence.note[+en],
          '[' +
            t('查看完整记录', 'Read the full record') +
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
          (en ? 'Two symptoms fit. Where do I start?' : '有两个现象都符合，先查哪一个？') +
          '\n\n' +
          (en
            ? 'Suppose your phone works and the computer times out every evening. Compare both devices on the same Wi-Fi first. If both slow down together, compare quiet and busy hours. If only the computer fails, check its active profile first.'
            : '比如晚上电脑总是超时，手机却能打开网页。先让两台设备连同一个 Wi-Fi。两台一起慢，再对比白天和晚高峰。只有电脑失败，先查电脑正在用哪份配置。') +
          '\n\n## ' +
          (en ? 'My issue is missing' : '列表里没有我的情况') +
          '\n\n' +
          (en
            ? 'Note the last time it worked and what changed. For example, “Both devices worked yesterday. After a profile update, only my phone works.” Share your device, network and error. Remove addresses, passwords and subscription links.'
            : '先记下最后一次正常是什么时候，之后改过什么。例如“昨天电脑还可以用，今天更新配置后只剩手机能用”。求助时写上设备、网络和报错原文，删掉地址、密码和订阅链接。') +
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
      .replace(/\]\(([^()\s]+\.md)([?#][^)\s]*)?\)/g, (m, path, hash = '') => {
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
    // Standalone guides need the full terminal instructions. Online readers
    // get the matching interactive controls in the same place, once.
    if (['week','measure'].includes(slug)) {
      const begin = '<!-- interactive:' + slug + ' -->'
      const end = '<!-- /interactive -->'
      if (!s.includes(begin) || s.indexOf(end) <= s.indexOf(begin)) throw Error('Missing instructions in ' + file)
      const controls = slug === 'week' ? '<WeekPlan />' : '<Guide mode="measure" />'
      s = s.slice(0, s.indexOf(begin)) + controls + s.slice(s.indexOf(end) + end.length)
    }
    if (slug === 'komari')
      // The interactive preview is built by bundle.py, after VitePress.
      // site/check.mjs validates this file once both builds have finished.
      s = s.replace(/\[([^\]]+)\]\(https:\/\/zhangshixing0\.github\.io\/vps-field-guide\/monitor-preview\.html\?lang=(zh|en)\)/g,
        (_, label, lang) => '<a href="' + (en ? '../' : './') + 'monitor-preview.html?lang=' + lang + '" target="_blank" rel="noopener noreferrer">' + label + '</a>')
        .replace(/\[v4\.1 [^\]]+\]\(https:\/\/github\.com\/ZhangShixing0\/vps-field-guide\/releases\/tag\/v4\.1\.0\)/g,
          (en ? '[dashboard downloads]' : '[本机面板下载区]') + '(monitor.md#start)')
    if (slug === 'ip-check' || slug === 'komari') {
      const hook = '<!-- helper:' + slug + ' -->'
      if (!s.includes(hook)) throw Error('Missing helper position in ' + file)
      s = s.replace(hook, '<FollowUp mode="' + slug + '" />')
    }
    if (slug === 'worksheet') {
      // Serve the matching revision, even when previewing unreleased changes.
      const notes = 'worksheet.' + (en ? 'en' : 'zh') + '.txt'
      fs.mkdirSync('site/public', { recursive: true })
      fs.writeFileSync('site/public/' + notes, fs.readFileSync(file, 'utf8')
        .replace(/^.*\[简体中文\].*$/gm, '')
        .replace(/<\/?details>|<\/?summary>/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))
      const label = en ? 'Download a blank sheet for your notes' : '下载空白记录表，保存在自己的笔记里'
      s = s.replace(/^## /m, '<a href="' + (en ? '../' : './') + notes + '" download>' + label + ' (.txt) ↓</a>\n\n## ')
    }
    if (slug === 'hysteria-timeout')
      s = s.replace(
        '<!-- packet-walkthrough -->',
        '[' +
          (en ? 'Walk through the packet observations' : '按收包结果一步步排查') +
          '](diagnose.md#udp)\n',
      )
    if (slug === 'buy') {
      // Share the worked example and support message with the standalone guide.
      const example = s.split('<!-- offer-example -->')[1]?.split('<!-- /offer-example -->')[0].trim()
      const parts = example?.match(/^([\s\S]+)<details>\s*<summary>(.+)<\/summary>\s*([\s\S]+?)\s*<\/details>$/)
      if (!parts) throw Error('Missing offer example or support message in ' + file)
      const [, body, subject, question] = parts
      s = [
        '# ' + (en ? 'Buying your first VPS' : '第一次买 VPS'),
        '<BuyIntro>', body.trim(),
        '<template #subject>' + subject + '</template>',
        '<template #question>', question, '</template>', '</BuyIntro>',
      ].join('\n\n')
    }
    if (['plan', 'report'].includes(slug))
      s = s.replace('\n', '\n\n<Guide mode="' + slug + '" />\n')
    if (slug === 'assistant') {
      const title = en ? 'AI setup' : 'AI 部署'
      s = '<AssistantPage />\n\n<noscript><a href="' +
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
