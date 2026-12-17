import { routes } from '../knowledge/routes.mjs'
import { byName } from './glossary.mjs'
import { guideId } from './start.mjs'

// The left rail links to pages, the right outline links within the current page.
export const chapters = [
  ['快速入门', 'Quick start', [guideId]],
  ['选购与测线', 'Choosing a VPS', ['buy', 'measure']],
  ['登录与搭建', 'Setup', ['unbox', 'plan', 'first-vps', 'assistant']],
  ['验收与监控', 'Checks and monitoring', ['acceptance', 'report', 'monitor', 'week', 'komari']],
  ['故障排查', 'Troubleshooting', ['diagnose', 'faq', ...routes.map(x => x.id)]],
  ['专题指南', 'In depth', ['hysteria-timeout', 'global-ip-leak', 'failover-test', 'ip-check']],
  ['案例与资料', 'Field notes', ['cases','worksheet','field','community-notes','x-reading-list','glossary']],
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
    '搜中文或英文都行。看到 Connection timed out，试着搜「连不上」或「timeout」。',
    'Search in English or Chinese. For “Connection timed out”, try “timeout” or “timed out”.',
    'beginner-walkthrough',
    ['VPS', 'SSH', '测线'],
  ],
  'beginner-walkthrough': [
    '第一次用 VPS，怎么搭建自己的 VPN？',
    'How to set up a VPN on your first VPS',
    'VPS 是你租来的一台远程电脑。用它搭建 VPN，先要选一条适合自己的线路。已经买好服务器，可以直接从第二步开始。',
    'A VPS is a computer you rent and control remotely. Choose a route, connect a device and try it on your everyday network. Already have a server? Start at step two.',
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
    '在你平时上网的地方，用同一台电脑分时段试连。先数有几次没连上，再看哪段时间等得久。',
    'Use the same computer and network at different times. Count failed attempts first, then compare how long the successful ones took.',
    'plan',
    ['测线', '端口', 'TCP', 'Ping', 'P95', 'UDP'],
  ],
  plan: [
    '我的设备该怎么连？',
    'Choose how to connect',
    '只想用浏览器、希望整台手机都走 VPN，还是想打开家里的文件？按用途选一种就够了。',
    'Decide what you need to reach. A browser, a whole phone and private files at home each call for a different setup.',
    'first-vps',
    ['VPN', '节点', '控制台', 'SSH', 'TCP', 'UDP'],
  ],
  assistant: [
    '让 AI 一步步教我',
    'Get help from AI',
    '选你现在遇到的事，把下方指令复制到自己的 AI 对话里。它会看到手册链接，你可以随时停下来核对操作。',
    'Choose your task and paste the prompt into your AI chat. It includes a link to the guide. Pause after each step to check the result.',
    'plan',
    ['VPS', 'SSH'],
  ],
  'first-vps': [
    '连上你的第一台设备',
    'Connect your first device',
    '找到手里的配置文件，再打开对应的应用。第一次只连一台设备，确认网页能打开后再给第二台配置。',
    'Match your profile to the right app. Connect one device and load a familiar page before adding a second device.',
    'acceptance',
    ['控制台', 'SSH', '指纹', '端口', '节点', 'UDP'],
  ],
  acceptance: [
    '怎样确认 VPN 真的能用？',
    'Check that your VPN works',
    '客户端显示「已连接」，网页就一定走了 VPS 吗？打开常用网站，花几分钟确认一下。',
    'Does “Connected” mean your browser uses the VPS? A familiar website and a quick address check can tell you.',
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
    '看见 Hosting 或很高的风险评分，先别急着换。先确认检测到的是你买的那个出口，再核对商家承诺和数据库的分类。',
    'A Hosting label or a high risk score can be confusing. First verify the exit you bought, then compare the provider’s promise with the database categories.',
    'week',
    ['IP', '出口', 'IPv6'],
  ],
  monitor: [
    '用 Field Monitor 观察晚高峰',
    'Check busy hours with Field Monitor',
    '想知道晚上为什么卡，先看自己的电脑连到 VPS 要多久。第一轮只需要你有权测试的 IPv4 和一个已开放的 TCP 端口，无需服务器密码。',
    'Start with the connection from your computer to the VPS. You only need an authorized IPv4 address and an open TCP port. Keep your server password private.',
    'komari',
    ['VPS', 'TCP', '出口'],
  ],
  komari: [
    '怎么看 VPS 有没有在正常工作？',
    'How do I monitor my VPS?',
    '想知道晚上为什么慢，先从自己的电脑测。想在睡觉时收到宕机提醒，还要找一台一直在线的设备。',
    'Test evening slowdowns from your own computer. For outage alerts while you sleep, arrange a check from a device that stays on.',
    'worksheet',
    ['VPS', '流量', 'SSH', '端口'],
  ],
  week: [
    '白天能用，晚上也稳吗？',
    'Will it work through the evening?',
    '偶尔卡一下，很难靠一次测速找到规律。先让电脑记录一个晚上的连接情况，第二天再决定要不要多测几天。',
    'A quick test can miss an occasional stall. Record one evening first. Tomorrow you can decide whether a longer run would help.',
    'monitor',
    ['测线', 'TCP', 'P95', '流量', '备用'],
  ],
  worksheet: [
    '把每次测试记下来',
    'Keep a test record',
    '想把结果留在自己的笔记里？先用一句话记下测试结果。需要逐项核对时，再展开下面的记录表。',
    'Start with a sentence in your own notes. Expand the sheets below when you need a detailed record for a retest.',
    'report',
    ['出口', '备用', '回切', 'DNS', 'WebRTC'],
  ],
  field: [
    '换密钥、加备用，怎么确认改完还能用？',
    'Changing keys or adding a backup safely',
    '这里有两项独立练习。准备换密钥，看第一项。想比较主备线路，直接看第二项。',
    'Try either drill on its own. Use the first for SSH access and the second to compare your primary and backup connections.',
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
    'Hysteria 2 总是超时，先查什么？',
    'Troubleshoot Hysteria 2 timeouts',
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
