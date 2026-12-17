// Public observations only. A stable issue and answer key are enough for a handoff.
const paths = [
  {
    id: 'all-timeout',
    example: {
      title: [
        "一排红字，为什么网页还能用？",
        "Why can every test fail while pages load?",
      ],
      situation: [
        "假设三个节点同时变红，两个常用网站却都能打开。打开客户端的「连接」，刷新其中一个网页，按域名找到刚才那条请求。如果它确实走了所选节点，先保留配置，看看三个节点是否共用一个失效的测速网址。",
        "Suppose three tests turn red together, but two familiar websites still load. Open Connections in the app, refresh one site and find its domain. If the new request used the selected node, keep the profile and check whether all three tests rely on the same unavailable URL.",
      ],
      check: [
        "如果记录显示 DIRECT，这次网页是直连的。换一个按你的规则应该走代理的网站再试。",
        "If the entry says DIRECT, the page bypassed the proxy. Try a site your rules normally send through it.",
      ],
    },
    icon: 'M3 12h5l3-8 3 16 3-8h4',
    title: ['所有节点都显示 Timeout', 'All connections time out'],
    heading: ['所有节点都超时，怎么判断哪里出了问题？', 'Why do all my connections time out?'],
    first: [
      '保持设备和网络不变，选一个平时能用的节点。先在浏览器里重新打开两个常用网站，再看客户端的延迟测试。',
      'Keep the device and network unchanged. Select a familiar connection. Open two familiar sites afresh and compare that with the app’s latency test.',
    ],
    choices: [
      [
        'pages',
        ['网页都能打开，测速仍超时', 'Sites load but the test times out'],
        [
          '先看测速网址能否访问。测试目标本身也可能失效，暂时保留当前配置。',
          'Check whether the test URL itself loads. The test destination may be unavailable. Keep the working settings.',
        ],
      ],
      [
        'none',
        ['两个网页都打不开', 'Neither site loads'],
        [
          '同一台手机换用移动数据，再打开相同网站。若两边都失败，再问最近一次能用是什么时候。',
          'On the same phone, switch to mobile data and open the same pages. If both networks fail, identify the last time it worked.',
        ],
      ],
      [
        'some',
        ['只有一个网站打不开', 'Only one site fails'],
        [
          '先用另一个浏览器打开出问题的网站，核对是不是单站或浏览器故障。',
          'Try the failing site in a second browser to check whether the problem is limited to that site or browser.',
        ],
      ],
    ],
    limit: [
      '测速超时不能单独证明所有服务器都离线，也不能据此确定 IP 被封。',
      'A timeout in a test does not establish an outage or a blocked IP.',
    ],
    verify: [
      '在原网络上重开这两个网站，分别记下网页和延迟测试的结果。',
      'Reopen both sites on the original network. Record the page and latency results separately.',
    ],
    read: 'faq',
    evidence: 'switch',
  },
  {
    id: 'one-timeout',
    example: {
      title: [
        "换节点后能打开，问题就出在服务器吗？",
        "If switching helps, is the server at fault?",
      ],
      situation: [
        "例如手机连家里 Wi-Fi 时，A 能打开网页，B 超时。先留着 A。手机切到移动数据后，只重试 B 和同一个网页。如果 B 能用，把这两次结果放在一起看，先查家庭网络下的差异。",
        "For example, profile A works on home Wi-Fi and B times out. Keep A. On the same phone, switch to mobile data and retry B with the same page. If it works, focus on the difference between those two networks.",
      ],
      check: [
        "两种网络下 B 都失败，就核对 B 当前使用的地址、端口和协议。A 用 TCP、B 用 UDP 时，即使端口号相同，A 的结果也代替不了 B。",
        "If B fails on both networks, check its active address, port and protocol. TCP and UDP can share a port number and still behave differently.",
      ],
    },
    icon: 'M4 5h16v5H4zM4 14h10v5H4zM7 7.5h1M7 16.5h1m9-2 4 4m0-4-4 4',
    title: ['只有一个节点超时', 'One connection times out'],
    heading: ['一个节点显示 Timeout，还能用吗？', 'Can I still use a node that says “Timeout”?'],
    intro: [
      '选中显示超时的节点，打开一个平时需要通过 VPN 访问的网站。如果打不开，用同一台设备、同一个网络，换个节点再试同一页。',
      'Select the node that timed out and open a site you normally need the VPN to access. If it won’t load, try the same page with a different node. Keep the device and network the same.',
    ],
    first: [
      '在客户端（比如 FlClash）里手动选中显示 Timeout 的节点，确认代理已开启。在浏览器里新开一个标签页，访问一个平时需要用 VPN 的网站。打不开的话，保持设备和网络不变，换个节点再试同一页。',
      'In your app (for example, FlClash), select the node marked “Timeout” and make sure the proxy is on. In a new browser tab, open a site you usually access through the VPN. If the page won’t load, try another node on the same device and network.',
    ],
    choices: [
      [
        'works',
        ['原节点能打开网页', 'The original node works'],
        [
          '再用这个节点打开另一个常用网站。如果两个网站都能打开，先保留配置。可能只是测速用的网址暂时打不开。',
          'Open another familiar site with the same node. If both sites load, keep your settings. The app’s test URL may be temporarily unavailable.',
        ],
      ],
      [
        'other',
        ['换节点就能打开', 'The other connection works'],
        [
          '先保留能用的节点。方便时，用同一部手机选回超时的节点，分别用 Wi-Fi 和移动数据打开刚才的网页，看看是否只在一种网络下失败。',
          'Keep the working node. When convenient, select the original node on one phone. Open the same page over Wi-Fi and mobile data to see whether only one network fails.',
        ],
      ],
      [
        'both',
        ['两个节点都打不开', 'Both connections fail'],
        [
          '先换一个网站，确认是否只是测试页面不可用，再检查两个节点是否共用同一服务器。',
          'Try another site to rule out a test-page problem, then check whether both entries share a host.',
        ],
      ],
      [
        'none',
        ['打不开，我只有一个节点', 'It fails and I only have one node'],
        [
          '不用买第二台服务器。可以用同一部手机先连 Wi-Fi 打开网页，再关掉 Wi-Fi，用移动数据重试。两次都选同一个节点。',
          'You don’t need another VPS. On one phone, load the page using Wi-Fi. Turn off Wi-Fi and try again on mobile data. Keep the same node selected.',
        ],
      ],
    ],
    limit: [
      '测速超时只说明客户端没能及时完成这次测试。仅凭这一条提示，无法判断服务器是否宕机、IP 是否被封，或服务商是否限制了某种连接。',
      'A timeout means the app couldn’t finish this test in time. It alone can’t tell you whether the server is down, the IP address is blocked or the provider restricts a connection type.',
    ],
    verify: [
      '回到原来的网络，选中原节点，重新打开两个常用网站。把网页能否打开和客户端测速是否超时分开记录。',
      'Return to the original network and node. Reopen two familiar sites. Record whether they load separately from whether the app’s test times out.',
    ],
    read: 'hysteria-timeout',
    evidence: 'udp',
  },
  {
    id: 'connected-no-internet',
    example: {
      title: [
        "浏览器报的哪一句话最有用？",
        "Which browser message matters?",
      ],
      situation: [
        "如果两个网站都提示「找不到服务器 IP 地址」，先看客户端能否解析这两个域名。只有一个域名报错，先核对拼写，换同一网站的首页再试。保留原来的 DNS 设置，记下错误原文。",
        "If both sites say “Server IP address could not be found”, check whether the client can resolve their names. For one failing domain, check the spelling and try that site’s home page. Save the exact error before changing DNS settings.",
      ],
      check: [
        "看到 403 则已有网站或中间服务返回了拒绝访问的响应。先核对网址和登录状态。遇到证书警告就停下，别跳过验证。",
        "With HTTP 403 a site or intermediary returned a refusal. Check the URL and sign-in state. Stop at a certificate warning and keep verification enabled.",
      ],
    },
    icon: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
    title: ['显示已连接，网页打不开', 'Connected but no internet'],
    heading: ['VPN 已连接，为什么打不开网页？', 'Why can’t I load pages when my VPN is connected?'],
    first: [
      '保持连接不变，在同一浏览器分别新开两个平时能访问的网站。不要只看客户端的绿色标记。',
      'Keep the connection active. Open two sites that usually work in fresh tabs in the same browser. Check actual pages alongside the connection indicator.',
    ],
    choices: [
      [
        'one',
        ['只有一个网站打不开', 'Only one site fails'],
        [
          '用另一个浏览器打开同一页。如果能打开，先检查原浏览器设置和扩展。',
          'Open the same page in a different browser. If that works, review the original browser’s settings and extensions.',
        ],
      ],
      [
        'many',
        ['两个网站都打不开', 'Neither site opens'],
        [
          '保持网络不变，换一台设备试同样的页面。记下报错是名称解析失败、连接超时，还是证书提示。',
          'On the same network, try the same pages on another device. Note whether the error concerns name resolution, timeout or certificates.',
        ],
      ],
      [
        'now',
        ['重开网页后都正常', 'Both work in new tabs'],
        [
          '先不修改配置。下次失败时记录是否刚切换网络或从锁屏恢复。',
          'Keep your settings. If it happens again, note whether you just switched networks or unlocked the phone.',
        ],
      ],
    ],
    limit: [
      '客户端显示连接成功，无法单独证明浏览器的每次请求都走到了预期出口。',
      'The connection indicator cannot confirm the path of every browser request.',
    ],
    verify: [
      '在原来失败的浏览器重新访问同一页面。若只恢复了一个网站，另一个仍需单独记录。',
      'Repeat in the original browser. If only one site recovers, leave the second issue open.',
    ],
    read: 'acceptance',
    evidence: 'wireguard',
  },
  {
    id: 'unexpected-ip',
    example: {
      title: [
        "网页显示海外，DNS 一栏却在本地",
        "The page sees the VPS but DNS looks local",
      ],
      situation: [
        "假设你只给浏览器设置了代理。普通网页看到 VPS，DNS 一栏显示当地运营商，这两件事可以同时发生。前者记录网页请求从哪里来，后者记录谁替你查询域名。",
        "Suppose only the browser uses a proxy. A page can see your VPS while the DNS test names a local provider. The first result describes the web request. The second shows who looked up the domain.",
      ],
      check: [
        "如果你希望连域名查询也走指定路径，打开新的 DNS 测试，核对浏览器的安全 DNS 和客户端的解析设置。只需记下哪些符合预期，别把整张截图发出去。",
        "If name lookups should follow a specific path too, run a fresh DNS test and compare it with the browser’s secure DNS and client settings. Record which results matched without sharing the screenshot.",
      ],
    },
    icon: 'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    title: ['全局模式仍显示本地 IP', 'Global mode shows a local IP'],
    heading: [
      '开了全局模式，为什么还能看到本地 IP？',
      'Why does global mode still show my local IP?',
    ],
    first: [
      '看检测结果是哪一栏显示了本地信息。普通网页、DNS 和 WebRTC 是三种不同观察。先不要发送截图或完整地址。',
      'Identify which field shows local information. Web requests, DNS and WebRTC measure different things. Keep full addresses and screenshots private.',
    ],
    choices: [
      [
        'web',
        ['普通网页显示本地出口', 'A web page shows my local exit'],
        [
          '在客户端连接记录里找刚刚打开的域名，查看这一次请求实际使用的规则和最终节点。',
          'Find that domain in the client connection log. Check the actual rule and final connection used for this request.',
        ],
      ],
      [
        'dns',
        ['只有 DNS 显示本地信息', 'Only DNS looks local'],
        [
          '分开记录网页出口和解析器。先核对当前浏览器与系统的 DNS 设置，保留原值。',
          'Record the web exit and resolver separately. Review browser and system DNS settings and keep the original values.',
        ],
      ],
      [
        'rtc',
        ['WebRTC 显示本地信息', 'WebRTC shows local information'],
        [
          '先区分局域网地址与公网地址，再用同一浏览器复测。无需把地址本身发给 AI。',
          'Distinguish a private network address from a public one. Retest in the same browser without sharing the address.',
        ],
      ],
    ],
    limit: [
      '一栏的地区不同，不能代表其他所有请求都走错，也无法证明 IP 是住宅宽带。',
      'One location label cannot establish the path of all requests or prove residential IP status.',
    ],
    verify: [
      '用新会话复测网页、DNS、WebRTC，逐项标记符合预期、异常或未测。',
      'Retest web, DNS and WebRTC in a fresh session. Mark each as expected, unexpected or untested.',
    ],
    read: 'global-ip-leak',
    evidence: 'browser',
  },
  {
    id: 'phone-desktop',
    example: {
      title: [
        "手机和电脑，究竟差在哪里？",
        "What differs between the two devices?",
      ],
      situation: [
        "例如同一个 Wi-Fi 下，手机能用，电脑不行。先看两端当前生效的配置名称和更新时间。下载了新文件、应用仍选着旧文件，就会出现这种情况。",
        "For example, the phone works on the same Wi-Fi where the computer fails. Compare the active profile names and update times. The computer may still be using the old file even after a new download.",
      ],
      check: [
        "如果是 WireGuard，核对两台设备各有自己的配置。两台共用一份时，可能刚连上手机，电脑就掉了。不要用手机的私钥覆盖电脑。",
        "With WireGuard, check that each device has its own profile. Sharing a key can make one device lose connectivity when the other starts sending. Keep the phone’s private key off the computer.",
      ],
    },
    icon: 'M3 4h16v5M3 4v13h8m-6 3h6m3-9h7v10h-7zM17 18h1',
    title: ['电脑和手机只有一个能用', 'Only one device works'],
    heading: ['手机和电脑只有一个能用，怎么找原因？', 'Why does the VPN work on just one device?'],
    first: [
      '让手机和电脑都连同一个 Wi-Fi，选同一节点，分别重新打开同一个网站。先别同时换网络和设备。',
      'Use the same Wi-Fi, connection and website on your phone and computer. Change just the device.',
    ],
    choices: [
      [
        'phone',
        ['只有手机能打开', 'Only the phone works'],
        [
          '对照电脑正在使用的配置、应用和网络代理设置。若有其他工作连接，请先保留。',
          'Compare the active profile, app and proxy settings on the computer. Preserve any working connection.',
        ],
      ],
      [
        'pc',
        ['只有电脑能打开', 'Only the computer works'],
        [
          '确认手机连接同一服务。WireGuard 每台设备单独配置。只在手机上切换 Wi-Fi 和移动数据做对照。',
          'Check the phone uses the same service, with its own profile for WireGuard. Compare Wi-Fi and mobile data on that phone.',
        ],
      ],
      [
        'same',
        ['两台结果相同', 'Both give the same result'],
        [
          '现在固定手机，换移动数据重试，看看差异是否跟着网络变化。',
          'Keep the phone fixed and try mobile data. See whether the difference follows the network.',
        ],
      ],
    ],
    limit: [
      '同时换设备和网络，无法确定哪项影响了结果。',
      'Changing the device and network together leaves the cause unclear.',
    ],
    verify: [
      '把手机换回原来的网络复测一次，两台设备的结果分开记录。',
      'Return the phone to its original network and retest. Keep separate results for each device.',
    ],
    read: 'cases#racknerd',
    evidence: 'racknerd',
  },
  {
    id: 'evening-slow',
    example: {
      title: [
        "晚上八点卡了十分钟，怎么读记录？",
        "How do I read a ten-minute evening slowdown?",
      ],
      situation: [
        "举个例子。下午 30 次连接全成功，晚上 30 次里有 3 次失败。晚上失败的是 3 次 TCP 建连，另外 27 次有各自的耗时。把失败次数和成功时的等待时间分开看。",
        "For example, all 30 afternoon attempts worked. Three of 30 evening TCP connections failed, leaving 27 timings. Count the failures separately from the time successful connections took.",
      ],
      check: [
        "对照卡顿时间。如果同一分钟连家里的路由器也异常，先靠近路由器或用网线复测。如果本地一直平稳，第二晚再测同一台 VPS，看看是不是总在这个时段变慢。",
        "Compare the times with your router checks. If the router also struggled, try again nearby or over Ethernet. If local checks stayed steady, repeat on the same VPS the next evening to see whether the slowdown returns.",
      ],
    },
    icon: 'M2 18h20M4 13l5-5 4 5 7-9m-6 0h6v6',
    title: ['白天很快，晚上很慢', 'Slow only in the evening'],
    heading: ['VPS 只有晚高峰变慢，怎么复测？', 'How can I check evening slowdowns on a VPS?'],
    first: [
      '回看同一台设备、同一网络、同一网站的白天和晚间结果。没有可比记录就选「还没试过」。',
      'Compare daytime and evening observations from the same device, network and website. Choose “Not checked yet” if these conditions differ.',
    ],
    choices: [
      [
        'slow',
        ['晚上明显更慢，但仍能打开', 'Slower in the evening but pages load'],
        [
          '再选一个常用网站对照。记录慢在开始加载还是持续下载，别只保留平均延迟。',
          'Compare a second site. Record whether the delay occurs before loading or during a transfer, alongside average latency.',
        ],
      ],
      [
        'failed',
        ['晚上有时完全连不上', 'Some evening attempts fail'],
        [
          '记录同一时段的成功、失败和未知次数。先核对目标在该时段是否正常提供服务。',
          'Record successes, failures and unknowns for the same window. Confirm the target was serving requests at that time.',
        ],
      ],
      [
        'mixed',
        ['白天也慢，或两次差不多', 'Also slow by day or little difference'],
        [
          '先记录本地网络状态和其他网站表现，再考虑扩大测试时段。',
          'Note local network conditions and how other sites perform before testing more time windows.',
        ],
      ],
    ],
    limit: [
      'TCP 连接失败次数不能直接当成线路丢包率。单晚数据也不能代表长期表现。',
      'TCP connection failures do not measure packet loss directly. One evening cannot establish long-term performance.',
    ],
    verify: [
      '在自己的电脑上按当地时间安排平峰、下午和晚高峰复测，核对电脑会保持开机。',
      'On your own computer, schedule off-peak, afternoon and evening checks in local time. Make sure it stays awake.',
    ],
    read: 'measure',
    evidence: null,
  },
  {
    id: 'ssh-login',
    example: {
      title: [
        "窗口里出现 password，应该输入哪一个？",
        "Which password is the terminal asking for?",
      ],
      situation: [
        "看到 Enter passphrase for key，电脑正在解锁你选的私钥。看到 user@host’s password，远端在问该系统账号的密码。这两处都用不到购买 VPS 时登录商家网站的密码。",
        "“Enter passphrase for key” unlocks the selected key on your computer. “user@host’s password” asks for the remote account password. Keep your billing account password out of both prompts.",
      ],
      check: [
        "如果目标是只用密钥登录，第二种提示就是暂停的信号。先从仍能用的窗口核对账户、公钥和认证设置。出现主机身份变化警告时，通过商家控制台核实指纹再继续。",
        "For a key-only test, pause at the second prompt. Use your working session to check the account, public key and authentication settings. Verify any changed host fingerprint through a trusted provider console before continuing.",
      ],
    },
    icon: 'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
    title: ['SSH 突然登录不上', 'SSH sign-in stopped working'],
    heading: ['VPS 的 SSH 登录失败，先检查什么？', 'What should I check when SSH sign-in fails?'],
    first: [
      '保留仍能使用的登录窗口。看失败时最后一行提示属于哪一类。不要粘贴密码、私钥、地址或完整日志。',
      'Keep any working session open. Identify the type of message on the last line. Keep passwords, keys, addresses and full logs private.',
    ],
    choices: [
      [
        'timeout',
        ['等待很久后超时', 'The connection times out'],
        [
          '先到服务商面板确认电源状态、地址、登录端口和网页控制台是否可用。',
          'Check the power state, address, login port and web console in the provider panel.',
        ],
      ],
      [
        'denied',
        ['提示 Permission denied', 'I see Permission denied'],
        [
          '先从服务商面板核对用户名。再确认本机选中的密钥是否是之前成功登录用的那把。',
          'Verify the account name in the provider panel. Check that the local identity is the one previously used successfully.',
        ],
      ],
      [
        'identity',
        ['提示主机身份发生变化', 'The host identity changed'],
        [
          '先停下。在独立的商家控制台核对机器身份与指纹。确认前不要接受新指纹。',
          'Stop and verify the server identity and fingerprint via the independent provider console before trusting a changed identity.',
        ],
      ],
    ],
    limit: [
      '未验证恢复方式之前，先不要关闭原会话、重装系统或修改登录方式。',
      'Preserve the original session, system and login settings until recovery access has been verified.',
    ],
    verify: [
      '确认身份后，用第二个窗口验证登录与所需权限。成功前保留原窗口。',
      'Once identity is verified, confirm sign-in and required privileges in a second session before closing the original.',
    ],
    read: 'field',
    evidence: null,
  },
  {
    id: 'after-ip-change',
    example: {
      title: [
        "新地址已经保存，为什么还在连旧地址？",
        "Why does the client still use the old address?",
      ],
      situation: [
        "比如电脑已恢复，手机却仍在连接旧地址。打开手机正在使用的配置，核对节点里的服务器地址，再看刚发起的那条连接。订阅更新后旧地址又回来，就先查订阅源里的值。",
        "Suppose the computer works again but the phone still contacts the old address. Check the server in the phone’s active profile against a fresh connection. If refreshing the subscription restores the old address, check its source.",
      ],
      check: [
        "如果节点里写的是域名，先核对它现在解析到哪里。保留原来用于验证证书的名称。入口换了，网站看到的固定上游出口仍然可能不变。",
        "For a hostname, check where it currently resolves. Preserve the name used for certificate checks. The website may still see the same upstream exit after an entry change.",
      ],
    },
    icon: 'M21 5v6h-6m-12 8v-6h6M4 8a9 9 0 0 1 16-1l1 4M3 13l1 4a9 9 0 0 0 16-1',
    title: ['换了 IP 还是连不上', 'Still offline after an IP change'],
    heading: ['VPS 换了 IP，为什么还是连不上？', 'Why am I still offline after a VPS IP change?'],
    first: [
      '对照商家面板、客户端当前配置和新连接记录。只需确认使用的是旧地址还是新地址，不用分享真实地址。',
      'Compare the provider panel, active client profile and a fresh connection log. Note old versus new without sharing actual addresses.',
    ],
    choices: [
      [
        'old',
        ['新连接仍指向旧地址', 'New requests still use the old address'],
        [
          '先确认正在使用的配置与更新的配置是否相同，再看订阅更新时间和旧连接缓存。',
          'Check that the updated profile is actually selected, then review refresh time and cached connections.',
        ],
      ],
      [
        'new',
        ['已指向新地址，仍然失败', 'New address in use but still failing'],
        [
          '保留原配置。核对服务商分配的端口、入口规则和证书提示，记录是哪一步报错。',
          'Preserve the old profile. Compare assigned port, entry rules and certificate messages. Note the failing stage.',
        ],
      ],
      [
        'split',
        ['不同设备显示的地址不一致', 'Devices use different addresses'],
        [
          '在同一网络上核对各设备选中的配置和最近更新时间，先从仍用旧配置的一台查起。',
          'On one network compare selected profiles and refresh times, starting with the device using the old profile.',
        ],
      ],
    ],
    limit: [
      '替代入口能用，无法证明原入口已经恢复。不要据此推断原来的故障原因。',
      'A working alternative neither verifies the original entry nor establishes why it failed.',
    ],
    verify: [
      '从手机和电脑各发一次新请求，分别核对入口已更新、网页能打开和出口符合预期。',
      'Make a new request on each device. Check the updated entry, page access and expected exit separately.',
    ],
    read: 'cases#racknerd',
    evidence: 'racknerd',
  },
]

export const routes = paths.map(
  ({ id, title, heading, icon, example, intro, first, choices, limit, verify, read, evidence }) => ({
    id,
    title,
    heading,
    icon,
    example,
    intro: intro ?? first,
    first,
    limit,
    verify,
    read,
    evidence,
    choices: choices.map(([key, label, next]) => ({ key, label, next })),
  }),
)

export function resolveIssue(id, result, en = false) {
  const route = routes.find((r) => r.id === id)
  if (!route) return null
  const pick = (a) => a[+en]
  const found = route.choices.find((c) => c.key === result)
  return {
    id,
    title: pick(route.title),
    heading: pick(route.heading),
    first: pick(route.first),
    limit: pick(route.limit),
    verify: pick(route.verify),
    read: route.read,
    answer: found ? pick(found.label) : en ? 'Not checked yet' : '还没试过',
    next: found ? pick(found.next) : pick(route.first),
    key: found?.key || 'unknown',
  }
}
