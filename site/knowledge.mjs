import fs from 'node:fs'
import { routes } from '../knowledge/routes.mjs'
import { records, grades } from '../knowledge/records.mjs'
import { origin, base } from './catalog.mjs'

export function renderKnowledge(en = false) {
  const t = (a, b) => (en ? b : a),
    pick = (x) => x[+en]
  const online = origin + base + t('', 'en/')
  const doc = (slug) =>
    slug.startsWith('https:')
      ? slug
      : '../docs/' + slug.replace(/^([a-z-]+)/, (_, id) => id + t('.md', '.en.md'))
  const output = [
    '# ' + t('VPS 排障手册', 'VPS troubleshooting guide'),
    t('**简体中文** · [English](README.en.md)', '[简体中文](README.md) · **English**'),
    t(
      '从用户实际看到的现象开始。没有做过的检查写成“未测”。每轮只建议一个动作，说明在哪里操作、预期结果和何时停止。保留还能用的连接，改动前确认授权和恢复方法。不要索取密码、私钥或完整配置。',
      'Start with the symptom the user observed. Mark missing evidence as untested. Offer one action at a time with location, expected result and stop condition. Preserve working access. Confirm authorization and recovery before changes. Never request passwords, private keys or full profiles.',
    ),
    t(
      '以下分支只适用于用户亲自确认的结果。没有匹配项时，先询问实际观察。社区反馈尚未由项目复现。',
      'Select a branch only for a confirmed observation. If none matches, ask what happened. Community reports have not been reproduced by this project.',
    ),
    routes.map((r) => '- [' + pick(r.title) + '](#' + r.id + ')').join('\n'),
  ]
  for (const r of routes) {
    output.push(
      '<a id="' + r.id + '"></a>',
      '## ' + pick(r.heading),
      '**' + t('首次对照', 'First comparison') + '**　' + pick(r.first),
      r.choices.map((c) => '- **' + pick(c.label) + '**　' + pick(c.next)).join('\n'),
      '### ' + pick(r.example.title),
      pick(r.example.situation),
      pick(r.example.check),
      '**' + t('判断限制', 'Limits') + '**　' + pick(r.limit),
      '**' + t('复测', 'Retest') + '**　' + pick(r.verify),
      '[' +
        t('手册原文', 'Read the chapter') +
        '](' +
        doc(r.read) +
        ') · [' +
        t('选择结果并生成指令', 'Build a prompt from your result') +
        '](' +
        online +
        r.id +
        '.html)',
    )
  }
  output.push('## ' + t('案例与来源', 'Case notes and sources'))
  for (const c of records)
    output.push(
      '**' +
        pick(grades[c.grade]) +
        '** · [' +
        c.name +
        ' · ' +
        pick(c.title) +
        '](' +
        doc(c.href) +
        ')　' +
        pick(c.note),
    )
  output.push(
    '<!-- Generated from knowledge/routes.mjs and knowledge/records.mjs with node site/knowledge.mjs --write -->',
  )
  return output.join('\n\n') + '\n'
}

if (process.argv.includes('--write')) {
  for (const en of [false, true])
    fs.writeFileSync('knowledge/README' + (en ? '.en' : '') + '.md', renderKnowledge(en))
}
