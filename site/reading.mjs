import { routes } from '../knowledge/routes.mjs'
import { byName } from './glossary.mjs'
// Reading order is independent of the progress saved by the interactive planner.
export const chapters = [
  [
    '入门路线',
    'Start here',
    ['beginner-walkthrough', 'buy', 'unbox', 'measure', 'plan', 'assistant', 'first-vps'],
  ],
  ['验收与恢复', 'Verify and recover', ['acceptance', 'report', 'ip-check', 'week', 'monitor', 'komari', 'worksheet', 'field']],
  [
    '遇到问题',
    'Troubleshooting',
    ['diagnose', 'faq', 'hysteria-timeout', 'global-ip-leak', 'failover-test'],
  ],
  ['按症状查找', 'By symptom', routes.map((x) => x.id)],
  ['实测与资料', 'Field notes', ['cases', 'community-notes', 'x-reading-list', 'glossary']],
]

// Each chapter opens with a concrete task and points to one useful next action.
const entries = {
  ...Object.fromEntries(
    routes.map((x) => [
      x.id,
      [...x.heading, ...x.intro, x.read.split('#')[0], ['VPS', '节点', 'IP']],
    ]),
  ),
  glossary: [
    'VPS 小词典',
    'VPS Glossary',
    '用常见说法或英文缩写查找 VPS、登录、网络和测试相关的名词解释。',
    'Look up VPS terms in plain language, from signing in to checking your connection.',
    'beginner-walkthrough',
    ['VPS', 'SSH', '测线'],
  ],
  'beginner-walkthrough': [
    '第一次用 VPS，先做什么？',
    'Your first VPS, step by step',
    'VPS 是你租来的一台远程电脑。第一次搭 VPN，按前四步做到能打开网页。遇到问题再看排查，最后记得备份。',
    'A VPS is a computer you rent and control remotely. Start by connecting one device, then check whether the sites you use actually load.',
    'buy',
    ['VPS', 'VPN', 'IP', 'SSH', '节点'],
  ],
  buy: [
    '第一次买 VPS，怎么选？',
    'Choose your first VPS',
    '个人上网、使用在线 AI，可以先看 1 核、1–2 GB 内存、带独立公网 IPv4 的月付套餐。',
    'For personal browsing and online AI tools, start with a monthly plan with 1 CPU core, 1–2 GB of RAM and a dedicated public IPv4 address.',
    'unbox',
    ['VPS', '流量', '带宽', 'IP', '测线'],
  ],
  unbox: [
    '刚买好 VPS，怎么登录？',
    'Sign in to your new VPS',
    '从商家网页和自己的电脑各登录一次。以后就算其中一种方式失效，也知道该从哪里进去。',
    'Sign in from the provider’s website first so you have a way back in. Then connect from your computer, where you can paste longer commands.',
    'measure',
    ['控制台', 'SSH', '指纹', '端口', 'IP'],
  ],
  measure: [
    '怎么测出晚上会不会卡？',
    'Test the connection at busy hours',
    '在你平时上网的地方，用同一台电脑分时段试连。先看有几次没连上，再看哪段时间等得久。',
    'Use the same computer and network at different times. Count failed attempts first, then compare how long the successful ones took.',
    'plan',
    ['测线', '端口', 'TCP', 'Ping', 'P95', 'UDP'],
  ],
  plan: [
    '我的设备该怎么连？',
    'Choose how to connect',
    '先确认能登录，再选让几个应用使用 VPS，还是让整台设备都通过它上网。',
    'Sending only browser traffic through a VPS takes a different setup from routing an entire device. Pick a goal and take one step at a time.',
    'first-vps',
    ['VPN', '节点', '控制台', 'SSH', 'TCP', 'UDP'],
  ],
  assistant: [
    '让 AI 一步步教我',
    'Get help from AI',
    '把指令发给 AI，让它用手册里的教程和案例一步步带你做。',
    'Give AI a prompt that draws on this guide’s tutorials and VPS case studies.',
    'plan',
    ['VPS', 'SSH'],
  ],
  'first-vps': [
    '连上你的第一台设备',
    'Connect your first device',
    '准备好服务商的控制台和电脑上的终端。先确认能重新登录，再选择一种连接方式。第一次只需要做其中一种。',
    'Have your provider console and computer terminal ready. Check that you can sign in again. Then follow just one of the setup options.',
    'acceptance',
    ['控制台', 'SSH', '指纹', '端口', '节点', 'UDP'],
  ],
  acceptance: [
    '怎样确认 VPN 真的能用？',
    'Check that your VPN works',
    '用平常的设备打开一个熟悉的网站。记下网页是否正常、网站看到的地址和使用的网络，再分别检查其他应用。',
    'Open a familiar site on your usual device. Record what loads, which address it sees and the network you used. Check other apps separately.',
    'report',
    ['出口', 'DNS', 'WebRTC', '节点', '备用'],
  ],
  report: [
    '检查结果，保存报告',
    'Review and save your results',
    '先记下实际试过的项目。有测试文件可以导入，没测过的留空，稍后再补。',
    'Import measurements if you have them. You can also start by recording what you checked yourself. Leave anything untested open for later.',
    'week',
    ['测线', 'TCP', 'P95', '快照', '出口'],
  ],
  'ip-check': [
    '卖家说是家宽，怎么核对？',
    'Does the exit match what you bought?',
    '先确认两次查询看的是同一个出口，再分别核对登记、路由和用途标签。这里不需要填写 IP。',
    'Confirm the same exit first. Compare registration, routing and usage labels. No IP entry on this page.',
    'week',
    ['IP', '出口', 'IPv6'],
  ],
  monitor: [
    'Field Monitor · VPS 监控面板',
    'Field Monitor · VPS monitoring dashboard',
    '在自己的电脑上测晚高峰，检查三网延迟和主备节点出口，收到异常提醒。可直接查看示例或下载使用。',
    'Check evening connections from your computer, compare three carrier routes, verify exit IPs and get alerts. Try the demo or download the local dashboard.',
    'komari',
    ['VPS', 'TCP', '出口'],
  ],
  komari: [
    '怎么看 VPS 有没有在正常工作？',
    'How do I monitor my VPS?',
    '先在电脑上看线路和出口。需要电脑关机后继续记录时，再看下方的 Komari 部署指南。',
    'Start with local checks and exits. For monitoring while your PC is off, see the Komari guide below.',
    'worksheet',
    ['VPS', '流量', 'SSH', '端口'],
  ],
  week: [
    '白天能用，晚上也稳吗？',
    'Will it work through the evening?',
    '先试一次。确认测对了机器，再让电脑记录下午和晚高峰的差别。退款快到期时，先看今晚的结果。',
    'Try one check, then compare afternoons and evenings from your computer. Review tonight’s results if the refund deadline is close.',
    'monitor',
    ['测线', 'TCP', 'P95', '流量', '备用'],
  ],
  worksheet: [
    '把每次测试记下来',
    'Keep a test record',
    '复制表格，先记下哪台设备、用了什么网络、能不能打开网页。下次改完设置，用相同条件再试一次。',
    'Copy the sheet. Start with the device, network and whether the page loaded. Retest under the same conditions after a change.',
    'report',
    ['出口', '备用', '回切', 'DNS', 'WebRTC'],
  ],
  field: [
    '换电脑后，还能登录服务器吗？',
    'Can you still sign in from a new computer?',
    '保留当前登录窗口。先在第二个窗口验证新登录，再安排不同时段的连接测试。',
    'Keep the current session open. Test a fresh login in a second window, then schedule checks at different times of day.',
    'acceptance',
    ['SSH', '指纹', '控制台', '测线', 'P95'],
  ],
  diagnose: [
    'VPN 出问题，先查什么？',
    'What went wrong with my VPN?',
    '先选最像你遇到的问题。跟着提示试一次，选出结果，就能看到下一步。也可以复制一段提问，让 AI 接着帮你查。',
    'Choose the problem closest to yours. Try the suggested check and select your result to see the next step. You can also copy a question into your AI chat.',
    'faq',
    ['节点', '出口', 'TCP', 'UDP', 'DNS'],
  ],
  faq: [
    '常见问题速查',
    'Common questions',
    '点开和你遇到的情况最像的问题。每次只改一处，用原来的设备和网络再试。',
    'Open the question closest to your symptom. Change one setting at a time and retest on the same device and network.',
    'diagnose',
    ['节点', '出口', 'SSH', 'DNS', 'WebRTC', '备用'],
  ],
  'hysteria-timeout': [
    '只有一个节点超时，怎么办？',
    'Only one connection times out',
    '如果只有 Hysteria 2 显示 Timeout，先保留能用的节点。用同一部手机分别在 Wi-Fi 和移动网络下试一次。',
    'If only Hysteria 2 times out, keep your working connection. Try the same phone on Wi-Fi and on mobile data.',
    'diagnose',
    ['节点', 'UDP', 'TCP', '端口', '握手'],
  ],
  'global-ip-leak': [
    '开了全局，为什么还显示本地 IP？',
    'Why does my local IP still appear?',
    '同一个检测页可能同时问好几个网站。先找到显示本地地址的那一项，再看这一次连接是直接发出还是经过了 VPS。',
    'A single test page may contact several sites. Find the one that saw your local address and check the route used for that request.',
    'acceptance',
    ['IP', '出口', '节点', 'DNS', 'WebRTC'],
  ],
  'failover-test': [
    '常用线路断了，备用线路能接上吗？',
    'Will the backup take over?',
    '平时用的线路断开后，软件可能马上换到另一条，也可能先等一会儿。用一个新网页，看看哪条线路真正接手了。',
    'Check that each route can load a page on its own. Time the first new page that loads via the backup. After recovery, check whether new requests return to the usual route.',
    'report',
    ['节点', '备用', '回切', 'TCP', '握手', '出口'],
  ],
  cases: [
    '大家遇到的 VPS 故障',
    'VPS troubleshooting cases',
    '这里收录了 RackNerd、QQG 的排查记录和社区用户的反馈。先找相似现象，再看哪些结论有实测支持。',
    'Compare our RackNerd and QQG records with community reports. See what was verified and what remains unknown.',
    'faq',
    ['节点', '出口', 'DNS', 'WebRTC', '备用'],
  ],
  'community-notes': [
    '网上的建议，哪些适合我？',
    'Which tips apply to my setup?',
    '先对照设备、网络和想解决的问题。别人的测试可以帮你选下一步，自己的结果要单独记录。',
    'Compare devices, networks and goals first. Use other people’s tests to choose what to try, then keep your own records.',
    'x-reading-list',
    ['SSH', '节点', 'UDP', '测线', '备用'],
  ],
  'x-reading-list': [
    '按问题查找 45 条经验分享',
    '45 field reports by topic',
    '先从目录选一个问题，再看原帖的测试条件。服务商、设备或网络不同，结果也可能不同。',
    'Choose a topic and check how the original author tested it. Different providers, devices or networks may produce different results.',
    'community-notes',
    ['测线', 'SSH', '出口', 'UDP', '备用'],
  ],
}

export function lesson(id, en) {
  const row = entries[id]
  return {
    title: row[+en],
    intro: row[2 + Number(en)],
    next: row[4],
    terms: row[5].map((key) => {
      const word = byName.get(key)
      return en ? [word.en, word.enText] : [word.zh, word.cnText]
    }),
  }
}
