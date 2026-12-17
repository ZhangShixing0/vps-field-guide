import { start } from './start.mjs'
import { lesson } from './reading.mjs'
import { repo, origin, base } from './catalog.mjs'
import { link } from './coach.mjs'

// A reading prompt can only use published copy. Saved projects require explicit Resume.
export function chapterPrompt(id, section, anchor, en) {
  const t = (zh, english) => en ? english : zh
  const entry = lesson(id,en)
  const title = [entry.title, section].filter(Boolean).join(' · ')
  const href = origin + base + link(id, en) + (anchor ? '#' + encodeURIComponent(anchor) : '')
  const key = id === 'beginner-walkthrough' ? anchor : id
  const hint = {
    buy: ['有公开链接或打码报价时，请直接算两年总价和差额，核对流量和退款期限。无备选时再问用途和预算。用获准的测试地址对比白天和晚高峰，没有许可就保留未知。','Read public links or redacted quotes and compare two-year totals, the price difference, data caps and refund terms. Ask about goals and budget if I have no shortlist. Compare daytime and evening tests only on an approved target.'],
    unbox: ['先保留商家控制台，密钥登录未验证前保留原入口。用自己的新机复测晚高峰，和买前记录分开。','Keep console access. Preserve the old login until a second key session succeeds. Retest busy hours on the delivered host separately.'],
    measure: ['分清买前与实机，核对当地时区、唤醒和退款期限。','Separate pre-purchase tests from the delivered host. Check time zone, sleep and refunds.'],
    build: ['先问要连接的设备和用途。先验证第一台，再为第二台创建独立配置。','Ask about devices and use. Verify the first device before adding a separate profile.'],
    verify: ['按设备和网络分别验证，分开记录 TCP 测线和实际服务，保存报告。','Check each device and network. Separate TCP samples from service verification. Save the report.'],
    komari: ['先分清示例和真实数据。只测一个获准目标，保留已有监控。','Distinguish demo from live results. Start with one approved target. Preserve existing monitoring.'],
    week: ['先试一次。确认时区、退款和休眠时段，得到许可再持续运行。','Check once. Confirm time zone, refund and sleep periods before seeking consent for a longer run.'],
    diagnose: ['保留可用连接，每次只改一个条件，按原场景复测。','Preserve working connections. Change one variable and repeat the original test.'],
    backup: ['先核对两个入口能否独立使用，不要打断正在用的连接。','Verify each entry independently without interrupting a live connection.'],
    recover: ['在临时目录试恢复，保留原件，不分享备份内容。','Restore privately in a temporary folder and keep the originals.'],
  }
  const alias = {access:'unbox',plan:'build','first-vps':'build',report:'verify', acceptance:'verify',monitor:'komari','failover-test':'backup'}
  const extra=hint[alias[key] || key]
  const stage = id === 'beginner-walkthrough' ? start.findIndex(step => step.id === anchor) : -1
  return [
    t('请读这个仓库的 AI-START-HERE.md，只带我完成当前步骤。','Read AI-START-HERE.md in this repository and guide me through this step only.'),
    repo, stage < 0 ? title : t('教程第 ' + (stage+1) + ' 步 · ', 'Guide step ' + (stage+1) + ' · ') + start[stage].title[+en], href, extra ? extra[+en] : entry.intro,
    t('我没有附上私有档案。先核对缺少的事实。读不到手册请让我附上纯文本版。每次只教一个动作，说清在哪做、看到什么、何时停下，等我反馈。改动前解释风险和恢复方法，等我授权。不要索取密码、私钥或完整配置。','No private file is attached. Confirm missing facts. Ask for the text guide if inaccessible. Give one action with its location, expected result and stop condition. Wait for my reply. Explain risks and recovery and get consent before changes. Never request passwords, keys or full configurations.'),
  ].join('\n')
}
