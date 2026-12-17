# FlClash 开了全局，为什么还能看到本地公网 IP？

**[简体中文](global-ip-leak.md)** · [English](global-ip-leak.en.md)

[首页](../README.md) · [VPS 自建 VPN 常见问题与排查手册](faq.md) · [验收表](../templates/acceptance.md)

![一个浏览器产生三种不同观测，网页看连接来源，DNS 看递归解析器，WebRTC 看候选地址](figures/browser-signals.svg)

## 先读懂检测页的三行结果

- **网页出口**相当于问「刚才这个网站看见谁在访问」。如果两个网站显示不同地区，先查这两个域名各自走了哪条路。
- **DNS** 显示谁帮你查到了网站地址。它和网页出口不同很常见，先看是不是你预期使用的解析服务。
- **WebRTC** 用于实时通话等功能。单独核对它有没有出现意料之外的公网地址。空白只说明这次没测到。

举个例子。你只打算让国外网站走代理，国内站点显示本地出口就符合预期。若你刚切到全局，希望每个网站都经过 VPS，下面就用刚才显示本地地址的那个域名做对照。

## 从一条具体连接开始

在 [QQG 的 FlClash 实录](cases.md#browser)里，我们以为已经开了全局。查运行状态时发现活动配置仍在规则模式。访问 `my.ip.cn` 的新连接命中 `GEOSITE,cn,DIRECT`，另两栏走上游。只看首页选中的节点很容易漏掉这一步。

1. 保存当前配置。记下客户端、内核版本、活动订阅、运行模式和系统代理或 TUN 状态。界面名称会随版本变化。
2. 关掉旧测试窗口，新开私密窗口。分别打开 [ipify](https://api.ipify.org/)、[Cloudflare trace](https://www.cloudflare.com/cdn-cgi/trace) 和你怀疑直连的域名。检测服务会看到测试请求，按需使用。把每个域名与同一时刻的连接记录对上。
3. **看不到这条连接**时，先排除缓存、浏览器扩展、系统代理例外和应用绕过。确认本机确实接管了这款应用的流量。全局模式只决定进入内核的连接如何选路。
4. **看到 DIRECT** 时，核对运行模式和最终选择。规则模式看先命中的规则。若只希望一个域名改走代理，可在宽泛直连规则之前给该域名单独指定已有代理组。全局模式展开 [GLOBAL](https://wiki.metacubex.one/config/proxy-groups/built-in/) 到最终节点，检查是否选了直连。改完重新加载并复查新连接。
5. **看到预期节点，地址仍不对**时，分别手选主备，检查服务端出站、上游可用性、IPv4 和 IPv6。VPS 入口地址与最终出口可以不同。若上游失效时不能接受直出，应在隔离配置里验证失败时请求会中止。

## 网页通过后，另做两项测试

| 测什么 | 怎样读结果 | 出现意外时 |
| --- | --- | --- |
| [DNS 泄露测试](https://browserleaks.com/dns) | 用新随机域名重复查询，记录全部递归解析器。解析器 IP 与网页出口不同很常见。属地标签不能单独证明直连 | 对照系统 DNS、浏览器安全 DNS、客户端覆写和代理服务器域名的引导解析。逐项改变后复测 |
| [WebRTC](https://browserleaks.com/webrtc) | 对照本地公网 IPv4 和 IPv6。私网地址、mDNS 名称、TURN 中继地址应分别记录。空白记“未观察到” | 若发现意外公网候选，检查 UDP、IPv6、应用接管和浏览器策略。再测一次真实通话，记录功能影响 |

[Mihomo 用户报告](https://github.com/MetaCubeX/mihomo/issues/1594)提醒我们保留具体 DNS 配置和版本做对照。加密 DNS 仍要检查连接走哪条路。参阅 [DNS 配置](https://wiki.metacubex.one/config/dns/)、[TUN 路由](https://wiki.metacubex.one/config/inbound/tun/)和 [WebRTC 地址处理标准](https://www.rfc-editor.org/rfc/rfc8828.html)。启用严格路由可能影响局域网或其他 VPN，先保留恢复路径。

浏览器通话时可能搜集多个可用地址。看到 `192.168.x.x` 一类内网地址时，先分清它和运营商的公网地址。只看到内网地址，仍不能确定公网请求走了哪里。 [WebRTC · RFC 8828](https://www.rfc-editor.org/rfc/rfc8828.html)

<a id="terminal"></a>
## 浏览器能打开，终端为什么报 403？

1. 同一设备、同一网络，先确认网页和报错工具访问的是不是同一个服务、账号和权限范围。网页首页能打开，不能证明 API 有访问权限。[403 表示请求被拒绝](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403)，不能单凭它判定 IP 被封。
2. 在浏览器和终端分别访问同一个获准的回显服务。私下比较 IPv4、IPv6 和代理连接记录，再查报错应用的代理设置及例外。[curl 会读取代理环境变量](https://everything.curl.dev/usingcurl/proxies/env.html)，具体应用可能有自己的设置。只分享“一致、不同、未测”，不要复制环境变量值、请求头或令牌。
3. 先试临时浏览器会话或新终端，保留原会话。路径一致时核对认证、服务权限和服务状态。路径不同时，一次只改一个已确认的设置，用原请求复测。避免一上来清掉所有缓存、强开全局 TUN 或[关闭 Windows IPv6](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/configure-ipv6-in-windows)。

## 我们怎么判定这次修复有效

核对 GLOBAL 的实际选择、让加密 DNS 经代理、调整 Windows TUN 严格路由后，Chrome 和 Edge 新会话的网页回显符合预期，DNS 本轮只观察到 Cloudflare 解析器，WebRTC 公网候选符合预期。修复前 WebRTC 已出现过两种结果，几项修改也同时发生，无法单独归因。

**复测记录**。分别写设备、网络、浏览器、域名、命中规则、最终节点、网页出口、解析器和公网候选。重启客户端后再测，安卓 Wi-Fi 和移动数据分开填。只给测过的范围下结论。时区、语言、定位权限和账号地区也可能影响网站显示，单独核查。

---

[VPN 主备切换和回切，怎样测才算数？](failover-test.md) · [首页](../README.md) · [VPS 自建 VPN 常见问题与排查手册](faq.md) · [验收表](../templates/acceptance.md)
