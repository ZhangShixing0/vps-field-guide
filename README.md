<div align="center">

# VPS 自建 VPN 指南

**[简体中文](README.md)** · [English](README.en.md)

[![刚买好 VPS，怎么搭 VPN？ 先确认能登录，再按自己的设备选择搭建方案，最后验证网页和断线恢复。](docs/figures/first-steps.svg)](https://zhangshixing0.github.io/vps-field-guide/)

**买好 VPS，让 AI 一步步带你搭 VPN，再用自己的手机和电脑验收。**

[![在线阅读](docs/badges/read.svg?v=4.1.0)](https://zhangshixing0.github.io/vps-field-guide/) &nbsp; [![AI 部署](docs/badges/ai.svg?v=4.1.0)](https://zhangshixing0.github.io/vps-field-guide/assistant.html)

</div>

## 快速开始 · 把这段话发给 AI

> 我刚买好一台 VPS，想搭自己的 VPN。请先读 https://github.com/ZhangShixing0/vps-field-guide 里的 AI-START-HERE.md。
>
> 先问我用什么设备、平时在哪种网络下使用。教我从商家网页控制台登录，再推荐一种适合我的方案。
>
> 一次只教一步，说清楚在哪里操作、应该看到什么，等我回复再继续。不要向我索取密码、私钥或订阅链接。改动前先征得我的同意。
>
> 搭好后，带我用自己的设备打开网页、核对出口 IP、测试断线恢复。最后给我一份验收报告，分清哪些通过了、哪些失败了、哪些还没测。

**[按我的情况生成完整指令 →](https://zhangshixing0.github.io/vps-field-guide/assistant.html?stage=new)**　如果 AI 打不开仓库，把[中文手册](https://zhangshixing0.github.io/vps-field-guide/field-guide.zh.txt)作为附件发给它。

## 搭好后，怎么验证 VPN 真的能用？

**第一步，用自己的电脑测线路**

[下载 Windows 工具](https://github.com/ZhangShixing0/vps-field-guide/releases/download/v4.1.0/field-windows.zip)，解压后打开 `FieldProbe.exe`。有自己的服务器就选「已购 VPS」，只有商家测试地址就选「买前对比」。先点「现在测」，想对比下午和晚高峰再[安排定时测线](https://zhangshixing0.github.io/vps-field-guide/measure.html?scope=host)。

[![线路实测主窗口。默认显示买前对比，已有服务器可切换到右侧的已购 VPS。](site/public/windows-guide.png)](https://zhangshixing0.github.io/vps-field-guide/measure.html?scope=host)

**第二步，对着报告试一次真实上网**

测完「已购 VPS」，只把 `measurements.json` 导入[验收页](https://zhangshixing0.github.io/vps-field-guide/report.html)，把 `private-session.json` 留在本机。亲自打开常用网页，核对出口 IP，再试一次断线恢复。网站不会登录你的 VPS，[服务器检查](docs/report.md#server)可按需运行。

[![验收报告示例，使用演示数据。晚高峰 30 次连接失败 6 次，建议在同一网络复测并打开常用网页。](docs/figures/report.png)](https://zhangshixing0.github.io/vps-field-guide/report.html)

<details>
<summary>只有晚上偶尔卡？试试首周观察</summary>

点击工具右上角的「首周观察」，[先测一个晚上](docs/week.md)，分清 Ping 未回复、TCP 建连失败和电脑休眠造成的空档。Windows 版无需 Python。

[![首周观察窗口，可设置服务器、天数、采样间隔和时区。](site/public/windows-week.png)](https://zhangshixing0.github.io/vps-field-guide/week.html)

[多方核对出口 IP](docs/ip-check.md) · [用 Komari 做长期监控](docs/komari.md)

</details>

**我们在 QQG 上的实测结果**

我们在 QQG 租了一台 VPS，搭了两条线路。用手机手动切换，两条都能用。电脑上，主线路直接断开时，约 **1.5 秒**就能通过备用线路打开网页。主线路连着却没回应的那次，等了 **17 秒**。

![QQG 实测。安卓移动数据手选两个节点，出口均符合预期，手机自动切换未测。电脑 Chrome 和 Edge 的网页和 WebRTC 公网地址符合预期。Windows Wi-Fi 下，主路立即断开时，备用首次成功用了 1.515 秒和 1.546 秒，连接后无响应时用了 17.265 秒。](docs/figures/qqg-checks.svg)

<details>
<summary>查看测试方法、DNS 结果和回切时间</summary>

上图根据我们几次实测的记录整理，已隐去真实地址。[安卓手机](docs/cases.md#udp)用移动数据分别手选 REALITY 和 Trojan。电脑修复分流规则后，[Chrome 和 Edge 复测](docs/cases.md#browser)的网页出口和 WebRTC 公网地址都符合预期，DNS 测试只观察到 Cloudflare 解析器。

[三轮切换测试](docs/failover-test.md)使用同一台 Windows 电脑和同一个 Wi-Fi。我们只在测试客户端上中断主线路，服务器仍在运行。每次从主路故障或恢复开始，计到目标线路上的第一个新网页请求成功。

| 主线路发生了什么 | 切到备用 | 恢复后切回 |
| --- | ---: | ---: |
| 立即断开，第 1 次 | 1.515 秒 | 12.469 秒 |
| 立即断开，第 2 次 | 1.546 秒 | 12.329 秒 |
| 已连接，但迟迟没有回应 | 17.265 秒 | 10.140 秒 |

最后一次客户端多等了一段时间才尝试备用。这三次只代表当时的网络。两个节点共用同一台 VPS，整机离线时都会受影响。通话能否持续、手机能否自动切换都要另测。

</details>

### v4.1 · 用 Field Monitor 看实时状态

网页又卡了，先看左下角的「我的电脑 → VPS」。如果这里连接正常，再看右下角的主备出口。右上角的三网延迟测的是从 VPS 出发的另一段路。

[![Field Monitor 演示数据。电脑到 VPS 的 40 次连接中有两次失败，主备出口均符合预期。点击打开交互示例。](docs/figures/monitor.png)](https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=zh)

1. **先看效果。** [打开示例面板](https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=zh)，试着切换地区和时间。示例不会连接你的服务器。
2. **测自己的 VPS。** [下载 Windows 版](https://github.com/ZhangShixing0/vps-field-guide/releases/download/v4.1.0/field-monitor-windows.zip)并解压，打开 `FieldMonitor.exe`，点「连接我的 VPS」。填自己的 IPv4 和开放端口，勾选许可，点「开始监测」。程序未签名，请保留系统安全防护。也可用 [Python 源码版](https://github.com/ZhangShixing0/vps-field-guide/releases/download/v4.1.0/field-monitor.zip)。
3. **按需加功能。** 在[监控教程](https://zhangshixing0.github.io/vps-field-guide/komari.html)展开「让 AI 一步步带我搭建」，再加服务器资源、获准的三网测点、主备出口和提醒。地址只在本机填写。保留启动窗口，按回车重开面板，输入 `Q` 退出。

## RackNerd 和 QQG 的两次排查

**手机能连，电脑却连不上。** 测 RackNerd 时，手机用移动数据，电脑用 Wi-Fi。想分清是设备还是网络的问题，先让手机连上电脑的 Wi-Fi 再试。[看当时的排查记录](docs/cases.md#racknerd)

**同一张检测页显示了两个地区。** 测 QQG 时，我们在 FlClash 的连接记录里发现，一个查询走本地网络，另外两个走代理。遇到这种情况，先查每个网址走了哪条线路。[看请求路径图](docs/figures/request-paths.svg) · [看修复前后的结果](docs/cases.md#browser)

## 解决常见问题

| 你现在想做什么 | 从这里开始 |
| --- | --- |
| 还没买 VPS | [选购指南](https://zhangshixing0.github.io/vps-field-guide/buy.html) · [买前测线](https://zhangshixing0.github.io/vps-field-guide/measure.html) |
| 买好了，怎么搭？ | [首次登录](https://zhangshixing0.github.io/vps-field-guide/unbox.html) · [选方案](https://zhangshixing0.github.io/vps-field-guide/plan.html?stage=new) · [图文教程](docs/beginner-walkthrough.md) |
| 一个节点显示 Timeout | [按实际情况排查](https://zhangshixing0.github.io/vps-field-guide/one-timeout.html) · [Hysteria 2 超时](docs/hysteria-timeout.md) |
| 全局模式仍显示本地 IP | [分开检查网页、DNS 和 WebRTC](docs/global-ip-leak.md) |
| 备用能接手吗？ | [测试主备切换和回切](docs/failover-test.md) |
| 买了住宅 IP，却被标成机房 | [核对实际出口和运营商信息](docs/cases.md#isp) |

[按现象排查 8 种故障](https://zhangshixing0.github.io/vps-field-guide/diagnose.html) · [常见问题 24 问](docs/faq.md) · [VPS 小词典](https://zhangshixing0.github.io/vps-field-guide/glossary.html)

<details>
<summary>下载工具、AI 部署 Skill 和验收表</summary>

- [让 AI 阅读本项目](AI-START-HERE.md) · [下载独立 Skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip) · [v4.1 工具与发布说明](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v4.1.0)
- [SSH 交接与晚高峰测试](https://zhangshixing0.github.io/vps-field-guide/field.html) · [一页验收表](templates/acceptance.md) · [逐项验收方法](docs/acceptance.md)
- [离线排障手册](knowledge/README.md) · [实测与社区反馈](https://zhangshixing0.github.io/vps-field-guide/cases.html) · [34 位作者的 45 条 X 帖子](docs/x-reading-list.md)
- [为什么网上测速快，手机却超时](docs/community-notes.md#qqg) · [怎样确认 SSH 设置生效](docs/community-notes.md#ssh)

</details>

<details>
<summary>在 Windows 上用一条命令核对出口 IP</summary>

安装 Python 3.9 或更高版本。下载并解压仓库，在根目录打开 PowerShell。把 `7890` 换成客户端的本机 HTTP 或 mixed 端口。

```powershell
py -3 tools/check_exit.py --proxy-port 7890
```

[脚本](tools/check_exit.py)通过本机代理访问两个 HTTPS 服务。它们会看到这次请求的出口 IP，终端只显示比较结果。两站一致时，输出示例如下。

```text
ipify       已取得地址
Cloudflare  已取得地址
两站一致；尚未核对预期出口。
```

知道预期 IP 时，在命令末尾加 `--verify`，按提示输入地址，输入不会回显。两站都返回预期地址才算通过。浏览器、DNS 和 WebRTC 需要单独验证。

</details>

<details>
<summary>实测范围与参与贡献</summary>

[RackNerd 和 QQG 记录](docs/cases.md)覆盖 Windows Wi-Fi 和部分安卓网络场景。两台机器测的是代理节点。[WireGuard 教程](docs/first-vps.md)依据固定版本的上游安装器整理，仍需在你的设备上验收。

### 分享排查记录时怎么保护隐私？

公开分享时，用“本地运营商、VPS、上游出口”代替真实地址。可分享脱敏图，原始报告、JSON、密码、私钥、订阅链接和二维码请留在本地。

### 在本地修改手册

请准备 Node.js 和 Python 3，在仓库根目录依次运行 `npm ci` 和 `npm run dev`。提交前运行 `npm test` 和 `npm run build`。[查看构建脚本](package.json)

</details>

手册帮你解决了问题？点 **Star** 方便下次换机时找到它。也欢迎[分享你的排查记录](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=field-case.yml)，写清试了什么、前后有什么变化，暂时没解决也可以。
