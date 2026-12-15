import { resolveIssue } from '../knowledge/routes.mjs'
import { repo, base, origin } from './catalog.mjs'
import { readGuide } from './coach.mjs'

export function helpPrompt(problem, en = false) {
  const t = (a, b) => (en ? b : a)
  return [
    readGuide(en),
    problem.heading,
    problem.key === 'unknown'
      ? t(
          '我还没做这次对照。先教我怎么做。',
          'I have not run the comparison. Show me how to do it.',
        )
      : t('手册建议先这样对照。', 'The guide suggests this comparison.') +
        '\n' +
        problem.first +
        '\n' +
        t('我观察到的结果', 'My observation') +
        ' · ' +
        problem.answer,
    t('请先判断这一步是否适合我。', 'Check whether this next step applies to me.') +
      '\n' +
      problem.next,
    problem.limit +
      '\n' +
      t('请带我复测。', 'Help me verify the result afterwards. ') +
      problem.verify,
    origin + base + (en ? 'en/' : '') + problem.id + '.html',
    t(
      '请用中文，一次只教一步，说明在哪操作、预期结果和停止条件，等我反馈。读不到资料请让我附上手册文本。不要把案例当成我的结果，也不要索取密码、私钥、订阅链接或完整日志。先做只读检查，说明备份和恢复方式，改动前等我授权。',
      'In English, give one step at a time with location, expected result and a safe stop. Wait for my reply. Ask for the guide text if needed. Keep examples separate from my observations. Never request credentials, links to subscriptions or raw logs. Start read-only, explain backup and recovery, and wait for authorization before changes.',
    ),
  ].join('\n\n')
}

export function fixUrl(url, id, key) {
  const item = resolveIssue(id, key)
  return url('assistant') + '?stage=fix' + (item ? '&issue=' + item.id + '&result=' + item.key : '')
}

export const contexts = [
  ['暂不说明', 'Not specified'],
  ['电脑 · Wi-Fi', 'Computer · Wi-Fi'],
  ['电脑 · 有线', 'Computer · Ethernet'],
  ['手机 · Wi-Fi', 'Phone · Wi-Fi'],
  ['手机 · 移动数据', 'Phone · mobile data'],
]
export const outcomes = [
  ['尚未复测', 'Not retested'],
  ['原场景恢复', 'Recovered in the original conditions'],
  ['原场景仍失败', 'Still failing in the original conditions'],
  ['有时成功，有时失败', 'Intermittent results'],
]
export function caseDraft({ summary, id, key, device, outcome }, en = false) {
  const t = (a, b) => (en ? b : a)
  const item = resolveIssue(id, key, en)
  const pick = (values, i) => values[Number.isInteger(i) && values[i] ? i : 0][+en]
  const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? String(n) : '—')
  // Use only enumerated values and aggregate counters. Never embed user input in the issue URL.
  return [
    item?.title || t('分时测线记录', 'Scheduled connection tests'),
    pick(contexts, device),
    item ? t('观察结果', 'Observation') + ' · ' + item.answer : '',
    ...(summary?.windows || [])
      .slice(0, 3)
      .map(
        (w, i) =>
          t(['平峰', '下午', '晚高峰'], ['Quiet', 'Afternoon', 'Evening'])[i] +
          ' · TCP ' +
          count(w.ok) +
          '/' +
          count(w.n) +
          t('，未知 ', ', unknown ') +
          count(w.unknown),
      ),
    t('复测', 'Retest') + ' · ' + pick(outcomes, outcome),
    t(
      '尚待确认的原因和测试条件，请在发布前补充。',
      'Before posting, add the conditions and any unresolved questions.',
    ),
  ]
    .filter(Boolean)
    .join('\n')
}
export const issueForm = repo + '/issues/new?template=field-case.yml'
