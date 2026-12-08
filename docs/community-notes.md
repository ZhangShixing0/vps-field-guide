# 从 X 上的装机经验学到什么

我们读了五位作者的七条公开帖子，把其中能在自己的机器上检查的做法整理如下。手机故障的首次反馈和后续恢复是同一个案例。这里的社区经验与本站的[双机实测](cases.md)分别标注。

## 下单后，把续费和流量也记下来

一篇黑五购机帖提醒读者比较流量、续费价格和使用条款。收到新机后，打开自己的订单，记下下次账单金额、到期日、流量重置日、进出站如何计量，以及超额后限速、停机还是另行收费。只有面板写了才能确认；套餐名里一个“G”无法回答这些问题。线路宣传也可以自己验收，在常用 Wi-Fi 和移动数据上分别连接，保留晚高峰的结果。公开验收表只填结论，订单留在本地。[购机帖](https://x.com/0xjackkk/status/2117210246259306767)

## 收紧 SSH 前，用第二个窗口做一次纯公钥登录

新机加固帖的顺序很实用。先确认面板控制台可以重新登录，再保留原 SSH 会话，另开终端验证公钥。若已在本机 SSH 配置里给自有 VPS 设置别名 `my-vps`，可以运行下面这行。出现私钥口令提示是解锁本机私钥；成功的标准是进入了预期的远程账户。

```sh
ssh -o PreferredAuthentications=publickey -o PasswordAuthentication=no -o KbdInteractiveAuthentication=no my-vps
```

原帖给了一个 `99-*.conf` 的写法。Ubuntu 的 OpenSSH 会包含配置片段，多数指令采用最先读到的值，较大的文件编号并不保证覆盖较早的设置。用 `sudo sshd -t` 查语法，再用 `sudo sshd -T` 核实实际认证设置；存在 `Match` 时还要针对实际连接条件核实。改完重载后，用新会话再试一次，确认成功才关闭旧窗口。[X 新机加固帖](https://x.com/cc6pazpo/status/2127285477614977477) · [Ubuntu OpenSSH 文档](https://ubuntu.com/server/docs/how-to/security/openssh-server/)

## 面板、SSH 和节点分别对谁开放

一位作者复盘了自己的双栈 VPS：管理入口和供客户端使用的节点需要分别考虑，IPv4 与 IPv6 都要核对。给自己的机器列三行：SSH、管理面板、节点。每行写清地址族、TCP 或 UDP、谁需要连。用 `ss -lntu` 查看监听，把结果与云防火墙、主机防火墙及外部客户端实测对照。没有获分配公网 IPv6，可标“本机无此项”；有公网 IPv6 但没有外部 IPv6 测试条件，就标“未测”。[X 双栈加固记录](https://x.com/Leo_zhang2018/status/2116787805921878516) · [Ubuntu 防火墙文档](https://ubuntu.com/server/docs/how-to/security/firewalls/)

如果面板通过 Docker 运行，还应检查容器端口发布到了哪些宿主机地址。在常见的 Linux Docker 配置中，发布端口的流量可能先于 UFW 规则被转发。按“仅管理者可访问”的设计，分别从允许与不允许的自有客户端验证，确认实际边界。这个容器补充来自 Docker 文档。[Docker 端口发布](https://docs.docker.com/engine/network/port-publishing/) · [Docker 与 UFW](https://docs.docker.com/engine/network/packet-filtering-firewalls/)

## REALITY 可以上网后，再审一次目标配置

关于 REALITY 的另一篇帖子提醒，复制一份可连接的配置之后，还要理解未通过认证的连接会去哪里。Xray 文档明确写到，某些 CDN 目标可能使服务器成为该 CDN 的转发入口，引起预期以外的流量。部署者应核对自己使用的核心版本、服务端目标、允许的服务名与客户端选用的名称，并留一份正常使用时的流量基线。服务商报告异常流量时才有前后对照。仅凭某个品牌域名、一次测速或一个高分，无法预测公网 IP 会不会失联。[X 配置复盘](https://x.com/Leo_zhang2018/status/2126530642213249437) · [Project X 对 REALITY 目标的说明](https://xtls.github.io/config/transports/reality.html)

## 只有一部手机失败，保留改动前后的记录

一位 Shadowrocket 用户先报告移动端连接失败，随后反馈调整客户端的 TLS 指纹设置后恢复。两帖提供了一条排查线索，尚缺设备版本、其他网络和重复测试。自己遇到类似情况时，先记下 App 版本、网络、节点、原设置和实际报错；保留原配置，在副本里一次改一项。仍在同一网络下测试同一个 HTTPS 网页，再恢复原设置做一轮对照。该作者提到的具体浏览器版本没有成为本手册的默认参数。[首次故障反馈](https://x.com/knowledgefxg/status/2116815756801503683) · [同一作者的复测](https://x.com/knowledgefxg/status/2116895264271368213)

## 买了固定上游，把两段链路分开验收

一篇上游代理实践记录了“设备 → 自有 VPS → 上游出口”的布置。这个区分有用：VPS 的公网入口和网站最终看到的出口可以不同。手选各节点访问两家 HTTPS 回显站，填写结果属于本地、VPS 还是上游，然后另测 DNS 和浏览器 WebRTC。两站确认出口一致后，若还需要证明是家庭宽带，应另查接入运营商与商品承诺。ASN 和信誉分都不足以单独证明最后一公里。[X 上游实践](https://x.com/0xmason/status/2123431436539609201) · [本手册的出口案例](cases.md#isp) · [ARIN 注册数据说明](https://www.arin.net/resources/registry/whois/rdap/)
