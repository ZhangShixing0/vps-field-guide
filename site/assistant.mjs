import { resolveIssue } from '../knowledge/routes.mjs'
import { helpPrompt } from './support.mjs'
import { readGuide, handoff, askAsNeeded } from './coach.mjs'

export const topics = ['quick', 'buy', 'new', 'fix', 'week', 'monitor', 'verify']
export const profiles = ['setup', 'audit', 'small', 'docker']

// Keep the page and clipboard on the same plain-text prompt. Only resume reads a record.
export function message({ topic, project, task, symptom, issueId, resultKey, profile }, en = false) {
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
    case 'monitor':
      goal = t('我想知道自己的 VPS 什么时候会变慢。','I want to see when my VPS slows down.')
      steps = [
        t('读监控章节。先问我想看当前状态、连续几天的表现，还是在电脑关机时也收到告警。','Read the monitoring chapter. Ask whether I need a live view, a week of observations or alerts while my computer is off.'),
        t('如果用 Field Monitor，从本地预览开始。获准后只测一个已开放的 TCP 端口。保留已有服务，别索取面板链接。','For Field Monitor start in preview. With permission, check one open TCP port. Preserve existing services and keep session links private.'),
        t('区分缺测与失败。告诉我怎么验证第一条真实记录、停用监测和清除设置。','Separate gaps from failures. Show how to verify one live sample, stop and clear settings.'),
      ]
      break
    case 'verify':
      goal = t('我已经搭好了，想知道实际使用是否达标。','My setup is running. Help me verify it on my own devices.')
      steps = [
        t('先问在哪台设备和什么网络下必须能用。读验收章节，先验证一个真实请求。','Read the acceptance chapter. Ask which device and network must work. Verify one real request first.'),
        t('分别核对实际服务监听和 TCP 测线端口。整机 WireGuard 要有 UDP 握手、收发和路由证据。','Distinguish service listeners from TCP probes. Check UDP handshake, traffic and routing for WireGuard.'),
        t('按设备使用、登录恢复、晚高峰分别报告。未测与冲突保留，指出下一步。','Report device use, recovery and peak hours separately. Keep gaps and conflicts visible and suggest one next test.'),
      ]
      break
    case 'buy':
      goal = t('我还没买 VPS，想自建 VPN。', 'I want to host my own VPN and need a VPS.')
      steps = [
        t(
          '如果我给了公开链接或打码报价，直接读出首年价、续费价、流量和退款条件，算两年总价和差额。看不到的信息标为未知，不让我抄表。没有备选时，再按用途和预算从 https://vps.xbuding.com/ 找两款，回商家官网核价。',
          'Read my public links or redacted quotes. Compare the first year, renewal, data and refunds. Show both two-year totals and the difference. Mark missing facts unknown. Skip transcription. If I have no shortlist, use my needs and budget to find two plans on https://vps.xbuding.com/ and verify prices with the providers.',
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
      if (profile === 'audit') {
        goal = t('我只想验机，暂时不部署。', 'I want a read-only VPS inspection. Stop before setup.')
        steps = [
          t('参考 RackNerd 和 QQG 实录，先确认救援控制台可重新登录。只在获准范围内查看系统、资源、已有服务和实际监听。', 'Use the RackNerd and QQG notes. Verify a fresh recovery console login. Within authorized scope inspect OS, resource use, running services and actual listeners.'),
          t('核对 SSH 生效配置、是否由套接字监听、云防火墙和容器发布端口。保留原连接。无法验证的公网可达性填未测。', 'Check effective SSH settings, socket activation, cloud firewall and published container ports. Keep the current session. Mark unverified public reachability untested.'),
          t('给出脱敏表，列出观察、证据、风险和建议复测项，到此停止。不要安装、改配置、重启、联网跑分或创建计划任务。', 'Return redacted observations, evidence, risks and suggested retests, then stop. No installs, changes, restarts, external benchmarks or scheduled jobs.'),
        ]
        break
      }
      goal = t('我刚买了 VPS，想自建 VPN。', 'I just bought a VPS and want to set up my own VPN.')
      steps = [
        t(
          '先只读检查新机，验证控制台能重新登录，核对系统、资源和现有服务。保留原 SSH 窗口，独立新连接用密钥登录成功前，保留原入口。不能直接检查就教我操作。',
          'Start read-only. Verify a fresh console login, OS, resources and services. Keep the SSH session and old access until an independent key login succeeds. Guide me manually if needed.',
        ),
        t(
          '参考 RackNerd 和 QQG 的实测记录，按我的设备、用途和网络推荐一种方案。带我搭好，实际打开网页验证。',
          'Use the RackNerd and QQG cases to recommend one setup for my needs, devices and network. Walk me through it and test a real web page.',
        ),
        t(
          '验证网页和终端出口、晚高峰与断线恢复。按改动前后列证据、通过、失败和未测项。需要长期观察时先给首周计划，等我同意再启动。',
          'Compare browser and terminal exits, peak hours and recovery. Report before/after evidence, passes, failures and untested items. Propose a first-week plan if helpful. Wait for approval to start it.',
        ),
      ]
      if (profile === 'small')
        steps.splice(1, 0, t('机器内存或磁盘紧张。先看可用内存、内存不足记录、交换空间、剩余磁盘和日志增长。优先轻量方案，别默认装面板或改内核参数。', 'Resources are tight. Check available memory, OOM events, swap, free disk and log growth. Prefer a light setup. Avoid installing a dashboard or tuning the kernel by default.'))
      if (profile === 'docker')
        steps.splice(1, 0, t('已运行 Docker。核对端口映射、绑定地址、云防火墙与 UFW，保留现有容器和数据卷。先记录业务基线与恢复方法，再单独确认变更。', 'Docker is in use. Check published ports, bind addresses, cloud firewall and UFW. Preserve containers and volumes. Document a service baseline and rollback before asking separately about changes.'))
      break
    case 'week':
      goal = t('我已能连接，想看看晚高峰会不会卡。', 'My connection works. I want to check evening slowdowns.')
      steps = [
        t('读首周观察章节和 RackNerd、QQG 实录。先确认时区、常用网络、退款截止时间、可测的自有目标与端口。先试一次，说明数据保存位置、流量估算和停止办法。', 'Read First-week checks and the RackNerd and QQG cases. Confirm time zone, network, refund deadline and my authorized endpoint. Try one check. Explain storage, traffic and how to stop.'),
        t('我同意后再测最多七天。Windows 优先用 FieldProbe 的首周观察，也可用 week_watch.py。每分钟取样，分开下午、晚高峰和其他时段。休眠记缺测，另记本机断网时段。不改路由或安装服务。', 'With approval use FieldProbe First week on Windows or week_watch.py for up to seven days. Sample every minute. Split afternoon, evening and other hours. Separate sleep gaps from local connectivity failures. No route changes or service installs.'),
        t('分开报告 Ping 未回复、TCP 失败和慢连接、对照点及覆盖率。另带我实测真实网页、终端和手机。到退款前先给阶段结论，到期停测，证据不足就写未测。', 'Separate Ping silence, TCP failures, slow connects, controls and coverage. Guide real browser, terminal and phone checks separately. Review before refund, stop on time and label missing evidence untested.'),
      ]
      break
    case 'fix':
      if (symptom === 'terminal') {
        goal = t('浏览器能打开网页，终端工具却返回 403。', 'The browser works but a terminal tool returns 403.')
        steps = [
          t('参考 RackNerd 和 QQG 排查思路。先在同设备、同网络、同一时间对照浏览器与该工具，明确失败的服务、请求和账号权限。只记录脱敏状态。', 'Use the RackNerd and QQG method. Compare browser and tool on the same device, network and time. Identify the service, request and account permissions. Record only redacted status.'),
          t('核对应用实际代理设置、代理环境变量和例外、IPv4 与 IPv6 路径。只反馈是否一致，不贴变量值、请求头或令牌。普通终端测试不能证明目标工具的路径。', 'Compare app proxy settings, environment overrides, exclusions and IPv4/IPv6 paths. Report matches only. No values, headers or tokens. A shell check alone cannot confirm the app route.'),
          t('403 不能证明 IP 被封。逐项排查认证、权限和服务政策。先做临时会话对照，不默认关 IPv6、开全局 TUN 或清空缓存。按原请求复测。', '403 alone cannot prove an IP block. Check authentication, permissions and service policy. Try an isolated session first. Avoid disabling IPv6, forcing TUN or clearing caches by default. Retest the original request.'),
        ]
        break
      }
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
          '先问我到了哪一步。还没买、刚买好、想验收、排查故障，还是加监控？',
          'First ask whether I am shopping, setting up, verifying a connection, troubleshooting or adding monitoring.',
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
    topic === 'new' && profile === 'audit' ? t(
      '不要索取密码、私钥或订阅。只读授权不包含任何改动。',
      'Never ask for passwords, private keys or subscriptions. Read-only authorization excludes all changes.',
    ) : t(
      '不要索取密码、私钥或订阅。改动前说明风险和恢复方法，等我授权。',
      'Never ask for passwords, private keys or subscriptions. Explain risks and recovery and wait for my authorization before changes.',
    ),
  ].join('\n\n')
}
