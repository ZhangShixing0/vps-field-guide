// Keep the detailed commands and their safety notes together. The original anchors
// are also used in saved AI handoffs, so a step must remain directly addressable.
const steps = [
  [
    'buy',
    '选一台合适的服务器',
    'Pick a server',
    '先选一台常用设备，想好你在哪儿上网、每年愿意花多少钱。问商家要测试地址，晚上试一次。',
    'Pick one device and a yearly budget. Ask the provider for an approved test address and try it during your usual busy hours.',
    '知道续费价格、退款期限和流量怎么算。',
    'You know the renewal price, refund deadline and how data is billed.',
    '比较套餐',
    'Compare plans',
    'buy',
  ],
  [
    'access',
    '确认自己能登录',
    'Make sure you can sign in',
    '先在商家网页里找到控制台，再用自己电脑上的终端登录。保留第一个窗口，另开一个验证。',
    'Try the web console first. Keep your first session open while you sign in again from a new terminal on your computer.',
    '即使电脑上的连接断了，还能从商家网页进去。',
    'You can still get in through the website if your terminal disconnects.',
    '看第一次登录图文说明',
    'First login guide',
    'unbox',
  ],
  [
    'build',
    '只连一台设备',
    'Connect just one device',
    '想让部分应用使用这条线路，先试一个连接配置。想让整台设备都走 VPN，再按设备情况选择方案。',
    'Choose whether you want a few apps or your whole device to use the connection. Try one setup on one device first.',
    '能在这台设备上打开平常使用的网站。',
    'A familiar site loads on this device.',
    '按用途选方案',
    'Choose a setup',
    'plan?stage=new',
  ],
  [
    'verify',
    '用自己的网络验证',
    'Try your own networks',
    '在家用 Wi-Fi 打开熟悉的网页。用手机时，关掉 Wi-Fi 再试一次。两次结果分开记。',
    'Open a familiar site over home Wi-Fi. Turn off Wi-Fi on your phone and repeat. Keep the results separate.',
    '知道哪些设备、哪些网络能用，还有哪些没测。',
    'You know which devices and networks work and what remains untested.',
    '记录检查结果',
    'Record checks',
    'report',
  ],
  [
    'diagnose',
    '网页打不开时，先做对照',
    'If a page fails, narrow it down',
    '保持设备和网络不变，换一个网站试试。再用同一部手机换网络。一次只改变一个条件。',
    'Try another site on the same device and network. Then switch networks on the same phone. Change one thing at a time.',
    '能说清只有一个网站失败，还是某个网络下都失败。',
    'You can describe whether one site or an entire network is affected.',
    '按现象排查',
    'Check a symptom',
    'diagnose',
  ],
  [
    'backup',
    '需要时再加备用线路',
    'Add a backup if needed',
    '先确认两条线路单独都能打开网页，再试自动切换。如果都在同一台服务器上，整台机器停机时两条都会断。',
    'Check that each option works alone before testing automatic switching. If both use one server, a server outage affects both.',
    '知道备用能解决哪种问题，以及多久能重新打开网页。',
    'You know what the backup covers and how long a new page takes to load.',
    '看一次切换实测',
    'See the failover test',
    'failover-test',
  ],
  [
    'recover',
    '留好备份，试一次恢复',
    'Save and test a backup',
    '把登录密钥和连接配置加密保存，解密所需的信息分开保管。用一个临时目录试着还原，保留原件。',
    'Encrypt a copy of your sign-in keys and connection settings. Keep recovery information separate. Try restoring into a temporary folder.',
    '换一台电脑时，知道到哪找备份，也确认能解开。',
    'You know where the backup is and have checked you can open it.',
    '保存验收报告',
    'Save your report',
    'report',
  ],
]

export function walkthrough(source, en) {
  const blocks = source.split(
    /(?=^<a id="(?:buy|access|build|verify|diagnose|backup|recover)"><\/a>)/m,
  )
  if (blocks.length !== steps.length) throw Error('Check walkthrough boundaries')
  return blocks
    .map((block, i) => {
      const row = steps[i]
      const [anchor, heading, ...rest] = block.split('\n')
      if (!anchor.includes('"' + row[0] + '"') || !heading.startsWith('## '))
        throw Error('Walkthrough step ' + i)
      const body = rest.join('\n').trim()
      const [target, query] = row[9].split('?')
      const action =
        '[' + row[7 + Number(en)] + ' →](' + target + '.md' + (query ? '?' + query : '') + ')'
      return [
        anchor,
        '## ' + (i + 1) + '. ' + row[1 + Number(en)],
        '',
        row[3 + Number(en)],
        '',
        '<div class="step-result">',
        '',
        '**' + (en ? 'Ready when' : '完成标志') + '**　' + row[5 + Number(en)],
        '',
        '</div>',
        '',
        action,
        '',
        '<details class="step-depth">',
        '<summary>' + (en ? 'Detailed instructions' : '展开详细操作') + '</summary>',
        '',
        body,
        '',
        '</details>',
      ].join('\n')
    })
    .join('\n\n')
}
