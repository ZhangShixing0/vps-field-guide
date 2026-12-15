// External reports describe individual experiences, not generally applicable fixes.
export const records = [
  {
    id: 'udp',
    grade: 'compared',
    name: 'QQG',
    href: 'cases#udp',
    route: 'one-timeout',
    title: ['同一台服务器，只有 Hysteria 2 超时', 'One VPS, only Hysteria 2 timed out'],
    note: [
      '电脑和手机复测都失败。我们能确定当时的服务器没收到目标流量，不能确定是哪一段出了问题。',
      'Tests failed on both devices. The server saw no matching traffic during the observation window. The point of loss remains unknown.',
    ],
  },
  {
    id: 'racknerd',
    grade: 'compared',
    name: 'RackNerd',
    href: 'cases#racknerd',
    route: 'phone-desktop',
    title: ['手机能打开，电脑却连不上', 'The phone worked but the computer failed'],
    note: [
      '同时换了设备和网络，无法单独归因。下一次先让两台设备连同一个 Wi-Fi。',
      'The device and network changed together. Repeat with both devices on one Wi-Fi network.',
    ],
  },
  {
    id: 'browser',
    grade: 'verified',
    name: 'FlClash',
    href: 'cases#browser',
    route: 'unexpected-ip',
    title: ['同一页为什么显示两个地区？', 'Why did one page show two regions?'],
    note: [
      '查到一条请求匹配了直连规则。调整后在两个浏览器重新验证了网页出口，其他检测项分开记录。',
      'One request went direct. We verified the web exit in two browsers after changes and recorded the other checks separately.',
    ],
  },
  {
    id: 'isp',
    grade: 'compared',
    name: 'IP',
    href: 'cases#isp',
    route: 'unexpected-ip',
    title: ['出口 IP 一致，就能证明是家宽吗？', 'Does a matching IP prove residential access?'],
    note: [
      '两个网站都看到了购买的地址，但不同数据库的分类有出入。接入类型还需要商家提供证据。',
      'Two sites saw the expected address. Databases disagreed on classification. The access type still needs evidence.',
    ],
  },
  {
    id: 'switch',
    grade: 'reported',
    name: 'FlClash #1130',
    href: 'https://github.com/chen08209/FlClash/issues/1130',
    route: 'all-timeout',
    title: ['切回 Wi-Fi 后仍显示超时', 'The timeout indicator persisted after returning to Wi-Fi'],
    note: [
      '安卓用户反馈，实际连接恢复后，首页指示仍未更新。可对照新开的网页。',
      'An Android user reported a stale indicator after connectivity returned. Check a fresh web request.',
    ],
  },
  {
    id: 'wireguard',
    grade: 'reported',
    name: 'wg-easy #2266',
    href: 'https://github.com/wg-easy/wg-easy/discussions/2266',
    route: 'connected-no-internet',
    title: ['启用 WireGuard 后无法上网', 'No internet after switching on WireGuard'],
    note: [
      '用户描述了启用后的现象。可先记录受影响的设备和网站范围，不必公开配置。',
      'The user reported trouble after activation. Record the device and site scope without posting a profile.',
    ],
  },
  {
    id: 'idle',
    grade: 'reported',
    name: 'Hysteria #1510',
    href: 'https://github.com/HyNetworks/hysteria/issues/1510',
    route: 'one-timeout',
    title: ['手机锁屏或空闲后断连', 'Android disconnects while idle or locked'],
    note: [
      '报告涉及多个安卓客户端。复测时保持网络和节点不变，分别记录锁屏前后结果。',
      'The report involves several Android clients. Compare before and after locking with the same network and connection.',
    ],
  },
]
export const grades = {
  verified: ['已复测', 'Retested'],
  compared: ['有对照记录', 'Comparison'],
  reported: ['社区反馈 · 未复现', 'Community · unverified'],
}
export const publicRecord = (id) => records.find((x) => x.id === id)
