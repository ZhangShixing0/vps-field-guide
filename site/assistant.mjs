import { resolveIssue } from '../knowledge/routes.mjs'
import { helpPrompt } from './support.mjs'
import { readGuide, handoff, askAsNeeded } from './coach.mjs'

export const topics = ['buy', 'new', 'fix']

// Keep the page and clipboard on the same plain-text prompt. Only resume reads a record.
export function message({ topic, project, task, symptom, issueId, resultKey }, en = false) {
  const t = (a, b) => (en ? b : a)
  if (topic === 'resume') {
    return handoff({ ...project, cursor: task, help: project.help && task === project.cursor }, en)
  }
  const guided = topic === 'fix' && resolveIssue(issueId, resultKey, en)
  if (guided) return helpPrompt(guided, en)
  const issue = ['0', '1', '2'].includes(symptom)
    ? t(
        ['只有一个网站打不开。', '多个网站都打不开。', '还不确定哪些网站打不开。'][symptom],
        ['One site fails.', 'Several sites fail.', 'I do not know which sites fail yet.'][symptom],
      )
    : ''
  let goal, steps
  switch (topic) {
    case 'buy':
      goal = t('我还没买 VPS，想自建 VPN。', 'I want to host my own VPN and need a VPS.')
      steps = [
        t(
          '先问用途、预算和常用网络。从我给的套餐或 https://vps.xbuding.com/ 挑两款，按商家报价比较两年成本、流量和退款条件。',
          'Ask about my goals, budget and network. Compare two plans from my links or https://vps.xbuding.com/ using provider prices, two-year costs, data caps and refund terms.',
        ),
        t(
          '参考手册的测线方法，帮我向商家要允许测试的地址，用同一网络比较平峰、下午和晚高峰的连接。',
          'Use the guide to request approved test targets. Compare both plans on the same network off peak, in the afternoon and in the evening.',
        ),
        t(
          '给出一条建议和理由，证据不足时指出还缺什么。买好后，在退款期内用实机复测。',
          'Recommend one option with reasons. Flag missing evidence. Retest the actual VPS before the refund deadline.',
        ),
      ]
      break
    case 'new':
      goal = t('我刚买了 VPS，想自建 VPN。', 'I just bought a VPS and want to set up my own VPN.')
      steps = [
        t(
          '先帮我检查新机。带我验证商家控制台登录，核对系统、已用资源和现有服务。不能直接检查就一步步教我在本机操作。',
          'Help me verify console access and check the operating system, resource usage and existing services. Guide me manually if you cannot inspect them.',
        ),
        t(
          '参考 RackNerd 和 QQG 的实测记录，按我的设备、用途和网络推荐一种方案。带我搭好，实际打开网页验证。',
          'Use the RackNerd and QQG cases to recommend one setup for my needs, devices and network. Walk me through it and test a real web page.',
        ),
        t(
          '检查出口 IP、晚高峰稳定性和断线恢复。给我一份验收表，列出通过、失败和未测项。',
          'Check exit IP, evening performance and recovery after a disconnect. Give me a checklist of passes, failures and untested items.',
        ),
      ]
      break
    case 'fix':
      goal =
        t('我自建的 VPN 遇到了问题。', 'My self-hosted VPN is having trouble.') +
        (issue ? (en ? ' ' : '') + issue : '')
      steps = [
        t(
          '先问具体症状和哪些设备受影响。按手册的故障排查章节，先保留能用的配置，从只读检查开始。',
          'Ask which devices are affected and what I observe. Use the troubleshooting guide, preserve working settings and start with read-only checks.',
        ),
        t(
          '参考 RackNerd 和 QQG 的排查记录，每次只换一个条件。例如用同一部手机分别测 Wi-Fi 和移动数据。不要只凭超时判断 IP 被封。',
          'Follow the RackNerd and QQG examples. Change one thing at a time, such as Wi-Fi versus mobile data on the same phone. A timeout alone cannot establish an IP block.',
        ),
        t(
          '按原场景复测，说明哪些原因已排除、哪些仍未知，以及下一步怎么做。',
          'Repeat the original test. Report what is ruled out, what remains unknown and what to do next.',
        ),
      ]
      break
    default:
      goal = t(
        '我是新手，想搭自己的 VPN，还不知道从哪一步开始。',
        'I am new to self-hosting a VPN and need a starting point.',
      )
      steps = [
        t(
          '先问我还在选购、已经买好 VPS，还是想排查已有连接。',
          'First ask whether I am shopping, have a new VPS or need to fix an existing connection.',
        ),
        t(
          '根据我的回答选出手册里最适合的路线，解释原因，带我完成第一步。',
          'Pick a path in the guide based on my answer, explain why and guide me through the first step.',
        ),
        t(
          '用 RackNerd 和 QQG 的案例提醒我常见的坑。用我的实际结果验收，未测项留空。',
          'Use the RackNerd and QQG cases to flag pitfalls. Verify the result on my own devices and flag untested items.',
        ),
      ]
  }
  return [
    goal + (en ? ' ' : '') + readGuide(en),
    ...steps.map((step, i) => i + 1 + '. ' + step),
    t(
      '请用中文，每次只教一步，说清在哪操作、应该看到什么，等我反馈。',
      'In English, give one step at a time. Say where to do it and what to expect. Wait for my reply.',
    ) +
      (en ? ' ' : '') +
      askAsNeeded(en),
    t(
      '不要索取密码、私钥或订阅。改动前说明风险和恢复方法，等我授权。',
      'Never ask for passwords, private keys or subscriptions. Explain risks and recovery and wait for my authorization before changes.',
    ),
  ].join('\n\n')
}
