# 第一台 VPS：从买机、搭建到验收

**[简体中文](beginner-walkthrough.md)** · [English](beginner-walkthrough.en.md)

[常见问题](faq.md) · [Hysteria 2 超时](hysteria-timeout.md) · [网页、DNS 与 WebRTC](global-ip-leak.md) · [主备演练](failover-test.md)

买完机器，怎样知道它在**你家宽带和你的手机**上都能用？按下面顺序，先保住登录入口，搭通一台设备，再决定要不要加备用。准备一份[空白验收表](../templates/acceptance.md)，每次测试记下设备、网络、时间和结果。

| 你现在到哪了 | 从哪里开始 |
| --- | --- |
| 还在挑套餐 | [看账单、线路和用途](#buy) |
| 刚拿到 Ubuntu 新机 | [登录和恢复](#access) → [测试晚高峰](#measure) → [连接设备](#build) |
| FlClash 有延迟数字，想知道是不是真能用 | [手机和电脑验收](#verify) |
| 想知道每天晚上是否稳定 | [设置监控和提醒](#monitor) |
| 只有某个网络或某个协议超时 | [按故障现象排查](#diagnose) |
| 希望掉线也能继续用 | [选择备用并演练](#backup) → [保存可恢复的配置](#recover) |

<a id="buy"></a>
## 1. 挑选 VPS，测试线路

VPS 是一台租来的远程电脑。付款后，商家会告诉你怎么登录。要让手机或电脑通过它上网，还得设置连接方式。先想清楚你想在哪台设备上做什么。可以直接[挑选套餐](buy.md)，买好了就去[第一次登录](unbox.md)。

把常用设备、接入网络和希望的出口写成一句话。例如，“安卓用移动数据、Windows 用家中 Wi-Fi，两端浏览器都应从 VPS 出去”。如果只是想在外面访问家中 NAS，直接看私人组网方案。私网中的子网路由用于访问指定网段，要让公网网站也看见家里出口，需要另选出口节点并限制 VPS 到其他家庭设备的权限。[子网路由实践](https://x.com/geekbb/status/2129121515799187802) · [Tailscale 出口节点文档](https://tailscale.com/docs/features/exit-nodes)

下单页留一份自己的记录。有试用或测试地址时，用常用宽带在你真正上网的时间试一次。测试地址只作预估，到货后还要测分配给自己的实例。

| 看哪一项 | 值得问清的问题 |
| --- | --- |
| 账单 | 首期和续费各多少钱？何时重置流量？入站和出站怎样计费？超额会停机、限速还是扣费？试用、退款有没有流量门槛？ |
| 管理和地址 | 有 VNC 或串行控制台吗？分到独立公网 IPv4、仅 IPv6，还是共享地址和指定映射端口？产品条款允许自己的用途吗？ |
| 线路 | 测试作者用的是哪座城市、哪家运营商、几点、TCP 还是 UDP？和自己条件不重合的格子先留空。 |

QQG 洛杉矶 9929 的一篇评测列出三地 TCP 延迟。我们手机上的 Hysteria 2 用 UDP，这项得另测。RackNerd 同一个入口也出现过手机移动数据可用、电脑 Wi-Fi 失败。**通过条件**是你能说清套餐和预期，并知道哪些结果还得收货后验证。[QQG 测评](https://x.com/gwvpsceping/status/2128883815573852547) · [计费方式举例](https://x.com/suversal/status/2108829483100954990) · [RackNerd 实录](cases.md#racknerd)

如果商家提供同套餐、同线路且允许使用的测试地址，在平时上网的地方[对比白天和晚高峰](measure.md?scope=buy)。没有测试地址，先把线路表现记为未知，确认退款条件后再决定。买前结果与交付后的实机结果要分开保存。

<a id="access"></a>
## 2. 登录并检查新机

**在服务商面板**找到开通的系统、SSH 用户名、端口、公网地址，以及 VNC 或串行控制台。用服务器账户在控制台登录，退出，再登录一次。用下面这条短命令查看主机指纹，记下 `SHA256:` 后的内容。如果没有这个文件，查看 SSH 服务实际启用的 HostKey，并核对相同算法的指纹。网页控制台到这里就够了，后面的长命令在 SSH 窗口粘贴。[Ubuntu OpenSSH](https://ubuntu.com/server/docs/how-to/security/openssh-server/)

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

**在自己的 Windows PowerShell** 运行下面几行，按提示填写面板里的值。给新私钥设口令。如果提示同名密钥已存在，换一个本地文件名。第一次连接显示 ED25519 指纹时，和控制台记录逐字核对后再接受。

```powershell
$VpsAddress = Read-Host 'VPS 公网地址或名称'
$VpsUser = Read-Host '面板给的 SSH 用户名'
$VpsPort = [int](Read-Host 'SSH 端口')
$VpsKey = "$env:USERPROFILE\.ssh\my-first-vps"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.ssh" | Out-Null
ssh-keygen -t ed25519 -f $VpsKey
ssh -p $VpsPort -o HostKeyAlgorithms=ssh-ed25519 "$VpsUser@$VpsAddress"
```

保留这个 SSH 窗口。在本地另开 PowerShell，重新设置上面四个变量，**跳过生成密钥的命令**。面板支持给当前实例添加公钥时，把 `Get-Content "$VpsKey.pub"` 的输出添加给同一个账户。仅在装机时注入公钥的面板，可以在现有 SSH 窗口手动添加：运行 `mkdir -p ~/.ssh && chmod 700 ~/.ssh && nano ~/.ssh/authorized_keys`，把完整公钥加在新的一行，保留原有行。保存退出后执行 `chmod 600 ~/.ssh/authorized_keys`。在第二个 PowerShell 验证纯公钥登录。

```powershell
ssh -p $VpsPort -i $VpsKey -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -o PasswordAuthentication=no -o KbdInteractiveAuthentication=no "$VpsUser@$VpsAddress"
```

**通过条件**是控制台可重新登录，第二个窗口也能进入预期的服务器账户。先把带口令的私钥做一份加密备份并试解，再按[收紧公网 SSH 的步骤](community-notes.md#ssh)核对 `PubkeyAuthentication yes`、`PasswordAuthentication no`、`KbdInteractiveAuthentication no`。修改前记下原值，先 `sudo sshd -t`、再 `sudo sshd -T` 检查实际配置，涉及 `Match` 时带实际连接条件验证。重载后用第三个会话再登录一次。失败就保留原会话，在控制台恢复原设置。安装 Ubuntu 安全更新，把需要的重启安排在控制台可用时。[新机密钥交接经验](https://x.com/zynqorw/status/2125799455186366520)

<a id="measure"></a>
### 用自己的服务器复测晚高峰

在你平常上网的地方，先用自己的电脑试连刚买到的 VPS。打开[定时测线](measure.md?scope=host)，确认目标是刚买到的机器。使用这台机器上已确认开放的 TCP 端口。只测你自己的机器或商家允许的目标。

- **先试一次。** 如果连不上，先核对主机、端口和当前网络。别让一个错误地址跑一整晚。
- **再约两个时间。** 选你平常用得少的时段和最常上网的晚上，保持同一台电脑、同一网络。核对本地时间和退款截止时间。保持电脑唤醒，晚上没测到就留空。
- **看结果。** 记下各时段试了几次、几次没连上、连上要多久。如果还没到晚高峰，可以先做第 3 步，验收时再补结果。

买前试过的商家测试地址要单独保存。TCP 试连只反映这个端口当时能否连上，手机网页和 VPN 仍要分别验证。

<a id="build"></a>
## 3. 搭建 VPN，连接设备

| 你的设备和需求 | 推荐起点 | 为什么这样选 |
| --- | --- | --- |
| Windows / 安卓用 FlClash，先要一个可验证的网页出口 | 下面的 Trojan + TLS（TCP） | 一台新机即可测试，证书指纹经已验证的 SSH 交给自己的设备。换证时各客户端都要同步更新。 |
| 想让系统级流量进入 VPN，或访问自己的内网，接入网络支持 UDP | [按固定版本搭 WireGuard](first-vps.md) | 文中有安装、校验、导入和握手检查。选自有内网网段或默认路由前，先确定哪些流量要过隧道。[Ubuntu 默认网关示例](https://ubuntu.com/server/docs/wireguard-vpn-defaultgw/) |
| 已经有一个能工作的节点 | [直接验收](#verify) | 保留一份原配置，先建立可复测的结果，再决定是否值得加协议、机器或上游。 |

![服务端端口、密码与证书指纹怎样对应到 FlClash，证书私钥留在服务端](figures/setup.svg)

### 在空白 Ubuntu 24.04 上搭一个 FlClash 能用的 TCP 节点

下面用独立公网 IPv4、一台有 sudo 权限的空白 VPS、sing-box 服务端和 Mihomo 客户端举例。选 TCP 443 是为了给出一套可照填的示例。若已经有网站或其他进程监听它，另选一个可达的空闲 TCP 端口，服务端、两层防火墙和客户端三处一起换。共享地址的机器还要确认供应商的外部端口映射。

**① 装服务端。** 新机先只放行已验证的 SSH 管理入口，写好自己的配置后再开放节点。用 `sudo ss -lntup` 核对已占用端口。在 SSH 窗口按官方页面 **Debian / APT** 一节添加签名软件源并安装稳定版 `sing-box`。确认 `sing-box version`、`openssl version` 能运行，缺 OpenSSL 时用 Ubuntu 软件源安装 `openssl`。运行 `systemctl cat sing-box`，核对安装包的服务用户为 `sing-box`、配置目录为 `/etc/sing-box`。[官方 APT 安装步骤](https://sing-box.sagernet.org/installation/package-manager/) · [本教程核对的服务文件](https://github.com/SagerNet/sing-box/blob/v1.14.4/release/config/sing-box.service)

**② 生成这台机器自己的证书和密码。** 以下命令仅用于新装。在服务器执行 `sudo -i` 进入管理员 shell，确认下面的证书文件名尚未使用。这里用 `vpn.example.test` 给证书命名，客户端实际拨号用面板里的 IP，无需购买或解析这个示例域名。

```bash
install -d -m 0750 -o root -g sing-box /etc/sing-box/tls
cd /etc/sing-box/tls
umask 077
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -sha256 \
  -subj '/CN=vpn.example.test' -addext 'subjectAltName=DNS:vpn.example.test' \
  -addext 'basicConstraints=critical,CA:FALSE' -keyout server.key -out server.crt
chgrp sing-box server.key server.crt
chmod 0640 server.key server.crt
openssl x509 -in server.crt -noout -fingerprint -sha256 -enddate
openssl rand -hex 32
```

把证书的 SHA-256 指纹、到期日和最后一行生成的随机密码记入自己的密码管理器。指纹取等号后面的十六进制数字，去掉冒号。它固定的是这张完整证书。Mihomo 使用叶证书指纹时按指纹核验，换发证书后即使域名相同也要更新指纹。证书私钥只留在服务器和你的加密备份。[Mihomo 的证书指纹说明](https://wiki.metacubex.one/config/proxies/tls/)

**③ 写服务端配置。** 仍在服务器管理员 shell。如果安装包自带了 `/etc/sing-box/config.json`，先用 `cp -p /etc/sing-box/config.json /root/sing-box.before-first-node.json` 留好原文件。用 `nano /etc/sing-box/config.json` 将内容替换为下面的 JSON，填入刚生成的密码。在 nano 按 Ctrl+O、回车保存，再按 Ctrl+X 退出。备份留在配置目录外，避免被服务一起加载。检查 `/etc/sing-box` 里仅有你打算启用的 JSON 配置。

```json
{
  "inbounds": [{
    "type": "trojan",
    "listen": "0.0.0.0",
    "listen_port": 443,
    "users": [{"password": "REPLACE_WITH_RANDOM_PASSWORD"}],
    "tls": {
      "enabled": true,
      "certificate_path": "/etc/sing-box/tls/server.crt",
      "key_path": "/etc/sing-box/tls/server.key"
    }
  }],
  "outbounds": [{"type": "direct"}]
}
```

```bash
chown root:sing-box /etc/sing-box/config.json
chmod 0640 /etc/sing-box/config.json
sing-box check -C /etc/sing-box
```

检查成功后，执行 `systemctl enable --now sing-box`，再执行 `systemctl restart sing-box` 让已启动的实例也读取新配置。用 `systemctl is-active sing-box` 和 `ss -lntp` 确认服务是 `active` 且选定的 TCP 端口由 sing-box 监听。失败就用 `journalctl -u sing-box -n 30 --no-pager` 查第一条错误，优先核对 JSON、端口占用和证书读权限。云防火墙放行这个节点的 TCP 端口。如果 Ubuntu 已启用 UFW，默认示例对应 `ufw allow 443/tcp`。保留原 SSH 放行规则。完成后用 `exit` 退出管理员 shell。[sing-box 入站字段](https://sing-box.sagernet.org/configuration/inbound/trojan/)

**④ 在自己的电脑或手机导入。** 将下面的文本保存为私人的 `first-vps.yaml`。替换公网地址、密码、指纹三项。把它作为**新配置**导入 FlClash，在配置列表选中后启动，选择规则模式，手选“我的VPS”。Windows 打开系统代理，安卓接受本地 VPN 连接提示。通过私有渠道把配置传到手机，导入文件含节点密码。

```yaml
mode: rule
proxies:
  - name: 我的VPS
    type: trojan
    server: "REPLACE_WITH_VPS_IPV4"
    port: 443
    password: "REPLACE_WITH_RANDOM_PASSWORD"
    sni: vpn.example.test
    fingerprint: "REPLACE_WITH_CERT_SHA256"
    skip-cert-verify: false
proxy-groups:
  - name: 手动
    type: select
    proxies: [我的VPS]
rules:
  - MATCH,手动
```

**通过条件**是在客户端连接记录中能看到浏览器的新请求由“我的VPS”承载，并且下一节的两个网页都显示预期出口。可在配置副本中故意改错一位证书指纹，使用新连接重试，预期这份副本连接失败。随后选回正式配置再测一次。如果错指纹也能打开，先查浏览器是否直连、是否仍复用了旧连接、选中的是哪份配置，再排查服务端。[Trojan 客户端字段](https://wiki.metacubex.one/config/proxies/trojan/)

<a id="verify"></a>
## 4. 验证连接和出口

| 在哪儿做 | 具体做什么 | 怎样判断 |
| --- | --- | --- |
| 常用浏览器 | 新开会话，分别打开 [ipify](https://api.ipify.org) 和 [Cloudflare trace](https://www.cloudflare.com/cdn-cgi/trace)，后者看 `ip=` | 两站都符合预期出口。IPv4 和 IPv6 分开记。只配置了 IPv4 时，有条件的设备还要查 IPv6 实际出口。 |
| Windows 显式代理（FlClash 路线） | 在设置查本机 HTTP/mixed 端口，解压本仓库后在根目录运行 `py -3 tools/check_exit.py --proxy-port 7890 --verify`，将 7890 换成实际值。如果 Python 3.9+ 通过 `python` 启动，把开头的 `py -3` 换成 `python` | 工具报告两站均与预期出口一致。若浏览器结果不同，查系统代理、TUN、分流和浏览器自己的设置。[工具用法](../README.md) |
| DNS 与 WebRTC | 在常用浏览器分别做[随机域名 DNS 检查](https://browserleaks.com/dns)和 [WebRTC 检查](https://browserleaks.com/webrtc)，再开一轮 | DNS 记所有递归解析器，WebRTC 记公网候选。DNS 的地址可以不同于出口。空结果记“未取得”，公网候选中出现意料外的本地运营商才进一步追查。 |
| 独立的接入网络 | 同一部手机、同一配置和目标，先 Wi-Fi，再关 Wi-Fi 用移动数据。电脑工作时可保持原连接 | 每个网络记一行。失败时只改变这一个变量。电脑、手机和运营商一起换，得不到单一原因。 |
| 空闲时段与晚高峰 | 用同一设备、节点和同一个常用页面或固定大小文件，两段时间各做几轮，记请求是否成功及耗时 | 用自己事先写下的可接受等待时间判断。客户端延迟数字、网页首个响应和下载吞吐分别记录。[维护者解释为什么延迟探测通过仍会慢](https://x.com/SurgeBeta/status/2118350204705685744) |

QQG 上曾出现同一检测页的“国内”与“海外”两栏显示不同出口。实际加载的是规则模式，国内检测域名命中了 `DIRECT`。遇到这类结果，先在 FlClash 的连接页按该域名找一次新请求，看命中规则与最终节点，再决定是否改规则。Windows 的结果不能代填安卓那一行。[FlClash 实录](cases.md#browser) · [一位用户查出流量配额被误用的过程](https://x.com/gkxspace/status/2094386340645216468)

把实际试过的项目写进[验收报告](report.md)，加密备份登录密钥和连接配置，[确认自己能恢复](#recover)。如果只是想让手机和电脑连上网，到这里就可以收工了。

<a id="monitor"></a>
## 5. 设置监控和提醒

**按需开启。** 想知道每天晚上是否变慢，可以[连续观察几晚](week.md)。想随时看延迟和出口，可以用[本机监控面板](monitor.md)。先确认有一条来自自己电脑的真实记录，看看采集时间是否正确。示例图和缺测时段都不能说明线路好坏。

如果电脑关机后还需要继续采集，可以了解[服务器监控和告警](komari.md)。设置好后试发一条提醒。要知道整台 VPS 是否失联，还需要另一台机器从外部检查。

<a id="diagnose"></a>
## 按需阅读 · Timeout 时，先做哪一个对照

![同一手机换网络后仍超时，按入站、握手、网页出口逐步检查](figures/timeout.svg)

| 现象 | 下一步只做一件事 |
| --- | --- |
| QQG 上 TCP 节点可用，Hysteria 2 在手机上一直超时 | 核对目标 UDP 端口和监听。手机用移动数据发起连接时，同步看自己 VPS 公网网卡该端口的入站计数。我们一轮两分钟看到零包，这让排查先转向发送端和路径。收到包但握手失败时，再对照认证、证书和错误日志。[QQG 实录](cases.md#udp) · [Hysteria 官方排错](https://v2.hysteria.network/docs/advanced/Troubleshooting/) |
| RackNerd 换 IP 后面板正常，旧订阅仍失败 | 核对订阅入口、客户端缓存、入口直连规则及证书。用同一部手机、同一网络先测更新后的最小配置，再测正式配置。我们曾看到服务端多次回复握手，电脑仍未完成连接。旧 IP 失联的原因至今未确定。[RackNerd 实录](cases.md#racknerd) |
| 换端口后连不上 | 核对服务监听、云防火墙、主机防火墙和客户端的同一端口及 TCP/UDP。QQG 曾把同一 Trojan 服务由 TCP 8443 对照到 TCP 80，证书和密码保持相同，后者才成功。这个端口选择只对当时那条路径有实测支持。[端口对照](cases.md#udp) |

<a id="backup"></a>
## 按需阅读 · 要不要加备用，取决于你想扛住哪种故障

| 希望解决的故障 | 值得采用的方法 | 要付出的代价 |
| --- | --- | --- |
| 一个协议或端口不可用 | 加一条已在常用网络独立验收的入口。QQG 当时采用 REALITY 和 Trojan 两个 TCP 入口。[双节点配置参考](first-vps.md) | 多维护一份凭据和配置。两条仍共用公网 IP 与机器。 |
| 整机、机房或服务商不可用 | 有连续可用需求时，把备用放到另一家供应商、另一个机房，核对入口线路是否也独立。实际从两边分别做网页验收。[异机备用经验](https://x.com/suversal/status/2105153390762483742) | 第二份账单和维护。若仍强制用同一上游，它失联时两边都会受影响。[上游事故](https://x.com/wofuhuola/status/2128303578372792627) |
| 想要固定或住宅出口 | 有这个需求才加上游。先验证“设备 → VPS → 上游 → 网站”的两站回显，再向商家核对接入类型。 | 多一个会失效的环节，要选择上游故障时停流或接受其他出口。检测站的高分无法证明最后一公里。[住宅 IP 核验案例](cases.md#isp) |

**如果你的情况和 QQG 这台相似**，已有两个手选都能用的入口，先做下面的重启测试和[恢复演练](#recover)，都不用添购机器。能接受修复期间短暂停用，就继续用现有两条。工作要求在同一公网 IP 失联时也保持联网，再评估异机备用。两次独立手选成功还不足以估计两个节点同时超时的概率。

**两条都手选成功后，再测自动切换。** 在测试配置副本中，将两条节点放入 Mihomo 的 `fallback` 组，主在前、备在后，规则指向这个组。若切到了全局模式，还要核对 `GLOBAL` 选中了该自动组。测试者用新连接访问同一 HTTPS 目标，两端共用出口时，以客户端连接记录确认承载节点。[Mihomo 自动回退](https://wiki.metacubex.one/config/proxy-groups/fallback/)

在副本里保留两个已验证的 `proxies` 条目，将第 3 步示例的 `proxy-groups` 和 `rules` 替换为下段。把“主节点”和“备用节点”替换成实际节点名。先手选分别确认两边都能访问健康检查地址。这里的 30 秒是探测间隔，5000 毫秒是单次探测超时，实际切换仍要计时。

```yaml
proxy-groups:
  - name: 自动主备
    type: fallback
    proxies: [主节点, 备用节点]
    url: https://www.gstatic.com/generate_204
    interval: 30
    timeout: 5000
    lazy: false
rules:
  - MATCH,自动主备
```

用一个独立测试客户端或空闲设备，依次记录三件事。① 在副本中只让主路快速失败，记何时第一个新请求经备用成功。② 恢复主路并等待健康检查，记何时首个新请求回到主路。③ 若有条件模拟 TCP 已连接但后续 TLS 无响应，再单测一次。QQG 的快速失败两轮约 1.5 秒切到备用，静默超时一轮约 17.3 秒，属于这次客户端和健康检查设置的结果。已有通话、下载、整机断网，各自另测。[故障方式与原始计时](../README.md) · [完整演练步骤](acceptance.md#failover)

还有一种容易漏测的故障：客户端自己重启。若你要求代理断开时也不能直连，拿空闲设备在重启前、重启中、恢复后各发一次新的 HTTPS 回显请求。依次记录“预期出口 / 本地出口 / 请求失败”。重启窗口内没有发出请求就写“未测”。一位 OpenClash 用户报告过重启期间直连，我们的历史 FlClash 主备测试没有覆盖这个窗口。[重启经历](https://x.com/dasungta_zhang/status/2126330475342123232)

<a id="recover"></a>
## 按需阅读 · 收尾：换电脑或证书到期时，还能恢复吗

- **今天就备份。** 把 SSH 私钥及公钥、含凭据的节点配置、服务端证书和私钥、端口和对应客户端版本放入加密备份，留一份在 VPS 外。面板恢复方法和解密口令放在换设备仍能取回的位置。把证书到期日和续费日记入自己的日历。
- **拿备份实际恢复一次。** 在另一空目录解密，对照最近一次已知成功的改动，例如新入口端口或证书指纹。把恢复出的客户端配置作为副本导入，在不依赖原配置的情况下重新访问两家回显站。云端曾有人每日备份成功，却把旧数据连续备份了多天。[备份事故](https://x.com/dbonneville/status/2114407177641476495)
- **按需要补监测。** 经常依赖这台机子时，可用另一个网络定期请求一个你有权测试的 HTTPS 目标。面板主机存活、入口可连和代理实际能出网各回答一个问题。记录证据后再决定是否值得长期运行监测。[异地备份与监控实例](https://x.com/AskYoshik/status/2125169229498622411)

最后填写[一页验收表](../templates/acceptance.md)。公开分享只写“本地运营商 / VPS / 上游”，保留系统、网络、时间和未测项。截图、订阅链接、私钥、密码和二维码留在自己手里。

第 3 步的服务端 JSON 和客户端 YAML 已在 Windows 回环环境中用 sing-box 1.14.4 和 Mihomo 1.19.32 配对测试。正确配置能取回测试网页，错误证书指纹、错误密码各自失败，恢复正确配置后再次成功。[备用线路](#backup)里的自动组也用本地健康检查地址做了对照，实际新请求依次经备用、恢复后的主路、再次中断后的备用成功。Ubuntu 的 systemd 启动及公网防火墙由读者在自己的实例上验收。RackNerd 和 QQG 的历史实测范围见[双机记录](cases.md)，各项社区经验的来源见[45 条阅读清单](x-reading-list.md)。
