import { start } from './start.mjs'

// The short article gives a decision and an action. The complete original
// commands and safety notes stay next to the step that needs them.
const sections = {
  buy: [
    [
      '同样是洛杉矶的 VPS，用家里宽带和手机流量访问，速度可能差很多。先按预算[挑一两款套餐](buy.md)，看清续费价、流量和退款期限，再问商家有没有同线路的测试地址。',
      '有测试许可，就在常用网络上[对比白天和晚高峰](measure.md?scope=buy)。如果你每天晚上八点才有空用，午休时测得再快，也值得等到八点再试。没有测试地址，就先问清能否退款，等开通后再用自己的机器测。',
      '选购时要问商家的几个问题',
    ],
    [
      'Two servers in the same city can feel very different on your home and mobile networks. [Shortlist a plan or two](buy.md), check renewal costs, data limits and the refund deadline, then ask for a test address on that route.',
      'With permission, [compare a quiet period with a busy evening](measure.md?scope=buy). If you usually go online at 8 pm, try that hour as well as lunchtime. Without an approved test address, check refund terms and test the delivered machine before the deadline.',
      'Questions to ask before paying',
    ],
  ],
  access: [
    [
      '先从商家的网页控制台登录一次。确认还能重新进去，再跟着[首次登录指南](unbox.md)从电脑连接。保留原窗口，另开一个窗口验证密钥，给自己留一条回去的路。',
      '现在换成商家交付的那台机器，[再测一次晚高峰](measure.md?scope=host)。买前测的是参考线路，这次才是你的服务器。安排好测试就可以接着搭建，记得在退款到期前看结果。',
      '登录、验证密钥和复测的操作步骤',
    ],
    [
      'Sign in through the provider console, then check that you can get back in. Follow the [first sign-in guide](unbox.md) from your computer. Keep that window open while testing your key in a second window.',
      'Now [repeat the evening test](measure.md?scope=host) on the server you received. Keep its results separate from the provider sample. You can continue setting up while you wait. Check the results before your refund deadline.',
      'Console access, keys and server checks',
    ],
  ],
  build: [
    [
      '先想想哪些流量需要经过 VPS。只想让浏览器走这条线路，可以用应用代理。希望整台设备通过 VPN 上网，可以先[按用途选方案](plan.md?stage=new)，再跟着[设备连接指南](first-vps.md)搭建。',
      '如果你只有商家给的登录密码，先展开下面的搭建步骤。拿到设备配置后，先让一台设备打开常用网页，再加第二台。使用 WireGuard 时，每台设备都要有自己的密钥和配置。',
      '查看搭建示例和客户端设置',
    ],
    [
      'Decide what should use the VPS. An app proxy can cover a browser. For a whole-device VPN, [choose a setup](plan.md?stage=new) and follow the [device guide](first-vps.md).',
      'If all you have is a login password, expand the setup example below. Once you have a profile, load a familiar page before adding another device. Give every WireGuard device its own keys and configuration.',
      'Setup example and client settings',
    ],
  ],
  verify: [
    [
      '客户端显示已连接，还要[看看网页实际从哪里出去](acceptance.md)。例如，手机在家里能打开网页，关掉 Wi-Fi 后还能用吗？再断开重连一次，分别记录结果。',
      '把测过的设备、网络和时段写进[验收报告](report.md)，没测过的留空。把登录密钥和设备配置单独加密备份，确认能恢复。日常使用到这里就可以了。',
      '逐项检查网页、出口和断线恢复',
    ],
    [
      'Once the app connects, [check the address websites see](acceptance.md). If your phone works on home Wi-Fi, try mobile data as well. Disconnect, reconnect and check again.',
      'Save tested networks, devices and times in [your report](report.md). Leave missing checks open. Encrypt a separate backup of your keys and profiles and test that you can restore it. You can stop here.',
      'Check browsing, exit addresses and recovery',
    ],
  ],
  monitor: [
    [
      '这一步可以选做。偶尔晚上变慢，先[连续记录几晚](week.md)，看看问题是不是总在同一时段出现。想随时看三网延迟、自己的线路和节点出口，再打开[本机监控面板](monitor.md)。',
      '从一条真实记录开始。电脑关机后还需要持续采集，或想收到异常提醒，再了解[持续监控与提醒](komari.md)。',
      '怎样确认监控和提醒在工作',
    ],
    [
      'This step is optional. For intermittent evening slowdowns, [record a few evenings](week.md) to spot a pattern. Use the [local dashboard](monitor.md) to follow network latency and exit addresses.',
      'Start by checking one real sample. If you want alerts or checks while your computer is off, read about [continuous monitoring](komari.md).',
      'Check that monitoring and alerts work',
    ],
  ],
}
const extra = {
  diagnose: ['网页打不开时，怎么排查？', 'What if a page fails to load?'],
  backup: ['需要再搭一条备用线路吗？', 'Do I need a backup connection?'],
  recover: ['换电脑后，怎么恢复配置？', 'How do I restore my setup on a new device?'],
}

export function walkthrough(source, en) {
  const ids = [...start.map(step => step.id), ...Object.keys(extra)]
  const blocks = source.split(new RegExp('(?=^<a id="(?:' + ids.join('|') + ')"></a>)', 'm'))
  if (blocks.length !== ids.length) throw Error('Check walkthrough boundaries')
  const result = blocks.map((block, i) => {
    const [anchor, heading, ...rest] = block.split('\n')
    const id = ids[i], stage = start[i]
    const label = (stage?.title || extra[id])[+en]
    if (anchor.trim() !== '<a id="' + id + '"></a>' || !heading.startsWith('## '))
      throw Error('Walkthrough section ' + id)
    if (stage && heading !== '## ' + (i+1) + '. ' + label) throw Error('Check guide heading for ' + id)
    const prompt = '<StepPrompt page-id="beginner-walkthrough" anchor="' + id + '" section="' + label + '" />'
    const [first, second, summary] = sections[id]?.[+en] || []
    return [
      ...(stage ? [heading + ' {#' + id + '}', '', first, '', second, ''] : []),
      stage ? '<details class="step-depth">' : '<details class="step-depth extra-depth" id="' + id + '">',
      '<summary>' + (summary || label) + '</summary>',
      '', prompt, '', rest.join('\n').trim(), '', '</details>',
    ].join('\n')
  })
  result.splice(start.length, 0, '<p class="extra-caption">' + (en ? 'Common questions' : '接下来可能会遇到的问题') + '</p>')
  return result.join('\n\n')
}
