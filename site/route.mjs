// Stable option IDs are shared by both languages and never contain credentials.
export const fields = [
  [
    'stage',
    '你到哪一步了？',
    'Where are you starting?',
    [
      ['buy', '还在选机', 'Comparing hosts'],
      ['new', '刚买新机', 'Fresh VPS'],
      ['existing', '已有服务', 'Existing services'],
    ],
  ],
  [
    'goal',
    '想让哪些流量走它？',
    'What should use it?',
    [
      ['apps', '浏览器或指定应用', 'Browser or selected apps'],
      ['all', '整台设备', 'Whole device'],
      ['lan', '只访问自己的内网', 'Private resources only'],
    ],
  ],
  [
    'device',
    '主要设备',
    'Main device',
    [
      ['windows', 'Windows', 'Windows'],
      ['android', '安卓', 'Android'],
      ['ios', 'iPhone / iPad', 'iPhone / iPad'],
      ['mac', 'Mac', 'Mac'],
      ['router', '路由器', 'Router'],
      ['multi', '电脑和手机', 'Desktop and phone'],
    ],
  ],
  [
    'address',
    '服务器入口',
    'Server access',
    [
      ['unknown', '还不清楚', 'Unsure'],
      ['public', '独立公网 IPv4', 'Public IPv4'],
      ['nat', '共享 IP / NAT', 'Shared IP / NAT'],
      ['v6', '仅 IPv6', 'IPv6 only'],
    ],
  ],
  [
    'udp',
    '实际 UDP 握手结果',
    'UDP handshake evidence',
    [
      ['unknown', '没试过', 'Untested'],
      ['yes', '在常用网络成功', 'Works on my network'],
      ['no', '多次失败', 'Repeated failures'],
    ],
  ],
  [
    'backup',
    '希望应对哪种故障？',
    'What failure matters?',
    [
      ['one', '先跑通一个入口', 'Start with one entry'],
      ['service', '单个服务或端口故障', 'Service or port failure'],
      ['host', '整台服务器失联', 'Whole host outage'],
    ],
  ],
  [
    'exit',
    '公网出口要求',
    'Public exit policy',
    [
      ['normal', '按用途分流或使用 VPS', 'Split routes or VPS exit'],
      ['fixed', '只允许指定上游出口', 'Only an approved upstream exit'],
    ],
  ],
]
export const defaults = Object.fromEntries(fields.map(([k, , , options]) => [k, options[0][0]]))
export const states = [
  ['todo', '未测', 'Untested'],
  ['pass', '通过', 'Passed'],
  ['fail', '失败', 'Failed'],
  ['na', '不适用', 'Not applicable'],
]
export function route(a, en = false) {
  const t = (x, y) => (en ? y : x),
    steps = [],
    checks = []
  const step = (cn, eng, x, y, page) => steps.push({ title: t(cn, eng), body: t(x, y), page })
  const check = (id, x, y, optional = false) => checks.push({ id, text: t(x, y), optional })
  const privateOnly = a.goal === 'lan',
    tunnel = a.goal !== 'apps',
    fixed = a.exit === 'fixed' && !privateOnly
  const blocked = tunnel && a.udp === 'no',
    wg = tunnel && !blocked
  const title = blocked
    ? t('先验证可用的隧道入口', 'Resolve tunnel reachability first')
    : wg
      ? t(
          'WireGuard' + (privateOnly ? ' · 仅内网路由' : ' · 全设备验证'),
          'WireGuard' + (privateOnly ? ' · private routes' : ' · full device'),
        )
      : t('先搭一个 TCP 应用代理', 'Start with one TCP app proxy')
  step(
    a.stage === 'buy' ? '先测再买' : '先留一份线路基线',
    a.stage === 'buy' ? 'Compare before purchase' : 'Measure your baseline',
    '用日常网络分别测平峰、下午、晚高峰。' +
      (a.stage === 'buy'
        ? '只使用商家授权的测试地址，比较同机房、同线路的结果，核对续费、流量和退款期限。到手后用实际机器复测。'
        : '在退款期限前测实际机器，保留时区和网络。') +
      ' Ping 不通时对照开放的 TCP 端口和真实请求。',
    'Compare quiet, afternoon and evening windows on your usual network. ' +
      (a.stage === 'buy'
        ? 'Use permitted provider targets for the same region and route. Check renewal, quota and refund terms. Repeat on the purchased host.'
        : 'Retest the actual host within the refund window. Record network and time zone.') +
      ' Compare ICMP silence with an open TCP port and real requests.',
    'measure',
  )
  check(
    'peak',
    '同网对照平峰、下午和晚高峰，实际请求满足自己的要求',
    'Quiet, afternoon and evening checks on the same network meet my needs',
  )
  step(
    '确认入口条件',
    'Check ingress',
    ...{
      unknown: [
        '先查面板中的地址类型、端口映射和云防火墙。确认后回来更新答案，再决定端口。',
        'Check address type, port mappings and cloud rules in the panel. Update this answer before choosing ports.',
      ],
      public: [
        '核对云防火墙、本机监听和端口占用。只开放需要的协议和端口。',
        'Check cloud rules, listeners and port conflicts. Expose only required transports and ports.',
      ],
      nat: [
        '先确认分配给你的外部端口及 TCP / UDP 映射。客户端填外部端口。缺少所需映射时先联系服务商。',
        'Verify assigned external ports and TCP or UDP mappings. Use the external client port. Resolve missing mappings with the provider first.',
      ],
      v6: [
        '先分别验证手机和宽带能访问 IPv6。任一常用网络只有 IPv4 时，先解决双栈可达性。IPv4 示例不能直接套用。',
        'Test IPv6 from mobile and broadband. Resolve any IPv4-only access before proceeding. Adapt IPv4 examples.',
      ],
    }[a.address],
    'beginner-walkthrough#buy',
  )
  step(
    '留好恢复通道',
    'Protect access',
    (a.stage === 'existing' ? '先备份现有服务、端口和配置，隔离试装，避免覆盖。' : '') +
      '控制台重新登录，核对主机指纹，保留旧窗口，从新窗口验证密钥和提权。试解密备份，再收紧登录。',
    (a.stage === 'existing' ? 'Back up running services and isolate changes. ' : '') +
      'Test console recovery, verify host identity and keep the old session. Prove key login and privileges in another window. Test restore before tightening SSH.',
    'field#access',
  )
  check('access', '控制台恢复、新会话登录和备份恢复', 'Console recovery, fresh login and backup restore')
  check('ports', '已核对实际监听、端口映射和防火墙', 'Listeners, mappings and firewalls reviewed')
  if (blocked)
    step(
      '暂停 WireGuard 安装',
      'Pause WireGuard setup',
      '先用实际 UDP 握手、服务端收发和另一网络定位故障。若只需应用代理，可将用途改为指定应用。内网或全设备需求仍需验证相应路由能力。',
      'Compare a real UDP handshake, server observations and a second network. Switch to the app route only if that meets your goal. Private or full-device access still needs appropriate routing.',
      'diagnose#udp',
    )
  else if (wg)
    step(
      '先验证 WireGuard 握手',
      'Prove a WireGuard handshake',
      (a.udp === 'unknown' ? '先做一次端到端握手，失败就更新 UDP 答案。' : '') +
        (privateOnly
          ? '仅路由获准内网网段，检查网段冲突和返回路径。'
          : '核对默认路由、转发、DNS 和两种地址族，保留管理通道。'),
      (a.udp === 'unknown' ? 'Try an end-to-end handshake. Update the UDP answer if it fails. ' : '') +
        (privateOnly
          ? 'Route only authorized subnets. Check overlap and return paths.'
          : 'Verify default routes, forwarding, DNS and both address families. Keep management access.'),
      'first-vps',
    )
  else
    step(
      '先验证一个 TCP 节点',
      'Prove one TCP entry',
      '按教程的 Trojan + TLS 示例核对系统、端口和客户端支持。保留证书校验。' +
        (a.udp === 'yes' ? '需要比较速度时再单独试 Hysteria 2。' : '这条路线无需先解决 UDP。'),
      'Check OS, port and client support for the Trojan + TLS example. Keep identity verification enabled. ' +
        (a.udp === 'yes'
          ? 'Compare Hysteria 2 separately if throughput matters.'
          : 'This route can start without UDP.'),
      'beginner-walkthrough#build',
    )
  const device = {
    windows: [
      'Windows 另开终端，核对系统代理或隧道路由。',
      'On Windows check system proxy or tunnel routes in a fresh terminal.',
    ],
    android: [
      '安卓核对应用分流，分别在 Wi-Fi 和移动数据复测。',
      'On Android check app exclusions and repeat on Wi-Fi and cellular.',
    ],
    ios: [
      '先确认 iOS 客户端支持所选协议和证书校验，切换 Wi-Fi 与蜂窝网络复测。',
      'Check iOS protocol and certificate support. Repeat on Wi-Fi and cellular.',
    ],
    mac: [
      '在 macOS 核对网络扩展权限、系统代理和路由。',
      'Check macOS network extension permissions, proxies and routes.',
    ],
    router: [
      '先备份路由器配置，用单台设备试通，再逐步扩大范围。',
      'Back up the router. Verify one device before expanding coverage.',
    ],
    multi: [
      '电脑和手机分别验收，手机再切换到移动数据复测。',
      'Check desktop and phone separately. Retest the phone on cellular.',
    ],
  }[a.device]
  step(
    '按设备验收',
    'Verify on your device',
    device[0] +
      (privateOnly
        ? '访问获准内网服务，同时确认公网仍按原策略走。'
        : '分别检查实际网页、DNS、WebRTC 和 IPv6，和你的预期策略对照。'),
    device[1] +
      (privateOnly
        ? ' Test a permitted private service and unchanged public routing.'
        : ' Compare web, DNS, WebRTC and IPv6 against your policy.'),
    privateOnly ? 'acceptance' : 'global-ip-leak',
  )
  check(
    'app',
    privateOnly ? '内网可达，公网路由符合预期' : '真实应用请求和网页出口符合预期',
    privateOnly
      ? 'Private reachability and intended public routes'
      : 'Real app requests and expected web exit',
  )
  check('dns', 'DNS 解析路径', 'DNS path')
  check('rtc', '浏览器 WebRTC', 'Browser WebRTC', true)
  check('ipv6', 'IPv6 路由或禁用状态', 'IPv6 routing or disabled state')
  if (fixed) {
    step(
      '核对固定出口',
      'Verify the approved exit',
      '在隔离配置中模拟上游中断。若策略要求中止，出现直出即失败。不要向未验证路径发送敏感流量。',
      'Simulate upstream loss in isolation. If policy requires stopping, any direct fallback fails. Keep sensitive traffic off unverified paths.',
      'field#backup',
    )
    check(
      'fixed',
      '指定出口匹配，上游失效时按策略中止',
      'Approved exit matches and traffic stops on upstream loss',
    )
  }
  if (a.backup !== 'one') {
    step(
      '演练接手和回切',
      'Rehearse failover and return',
      a.backup === 'host'
        ? '准备独立机器，检查是否仍共享上游。隔离模拟主机失联，记录新请求恢复和回切时间。'
        : '同机第二入口可应对部分服务故障。分别验证两条入口，再隔离模拟主服务故障，记录接手、旧连接和回切。',
      a.backup === 'host'
        ? 'Use an independent host and check shared upstreams. Simulate host loss in isolation and time recovery both ways.'
        : 'A second listener shares host risks. Verify each path, simulate service loss in isolation and record takeover, old sessions and return.',
      'failover-test',
    )
    check(
      'backup',
      a.backup === 'host' ? '独立主机接手' : '备用入口接手',
      a.backup === 'host' ? 'Independent host takes over' : 'Backup takes over',
    )
    check('return', '恢复后验证回切和旧连接', 'Failback and existing sessions verified')
  }
  step(
    '保存验收报告',
    'Save your report',
    '导入测线结果，逐项填写实际观测。保留未测项，另存加密备份。',
    'Import measurements, record observations, leave unknowns open and store an encrypted backup.',
    'report',
  )
  return {
    title,
    steps,
    checks,
    blocked: blocked || a.stage === 'buy' || a.address === 'unknown' || (wg && a.udp === 'unknown'),
  }
}
