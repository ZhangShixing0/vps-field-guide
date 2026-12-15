<div align="center">

# VPS 自建 VPN 指南

**[简体中文](README.md)** · [English](README.en.md)

[![刚买好 VPS，怎么搭 VPN？ 先确认能登录，再按自己的设备选择搭建方案，最后验证网页和断线恢复。](docs/figures/first-steps.svg)](https://zhangshixing0.github.io/vps-field-guide/)

**第一次自建 VPN？跟着手册选 VPS、让 AI 带你搭建，遇到超时就按现象排查。**

[![在线阅读](docs/badges/read.svg?v=3.1.0)](https://zhangshixing0.github.io/vps-field-guide/) &nbsp; [![AI 部署](docs/badges/ai.svg?v=3.1.0)](https://zhangshixing0.github.io/vps-field-guide/assistant.html)

[选购 VPS](https://zhangshixing0.github.io/vps-field-guide/buy.html)　·　[开始搭建](https://zhangshixing0.github.io/vps-field-guide/plan.html?stage=new)　·　[故障排查](https://zhangshixing0.github.io/vps-field-guide/diagnose.html)

</div>

<details>
<summary>更多工具与资料</summary>

- **登录与测线**　[首次登录](https://zhangshixing0.github.io/vps-field-guide/unbox.html) · [定时测线](https://zhangshixing0.github.io/vps-field-guide/measure.html) · [SSH 交接与高峰测试](https://zhangshixing0.github.io/vps-field-guide/field.html)
- **AI 陪跑**　[逐步指导](https://zhangshixing0.github.io/vps-field-guide/assistant.html) · [让 AI 阅读本项目](AI-START-HERE.md) · [下载 Skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip)
- **验收**　[生成验收报告](https://zhangshixing0.github.io/vps-field-guide/report.html) · [一页验收表](templates/acceptance.md)
- **分时实测**　[安排本机测线](https://zhangshixing0.github.io/vps-field-guide/measure.html?scope=host)后，在[验收页导入 measurements.json](https://zhangshixing0.github.io/vps-field-guide/report.html)，比较平峰、下午和晚高峰。分享时只用脱敏图。
- **离线下载**　[3.1 发布记录与工具](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v3.1.0)
- **延伸阅读**　[常见问题 24 问](docs/faq.md) · [双机实录](docs/cases.md)

[![实测端：Windows 和安卓](docs/badges/clients.svg)](docs/cases.md) [![出口自查工具：Python 3.9 或以上](docs/badges/exit-tool.svg)](tools/check_exit.py)

</details>

## 刚买了 VPS，先把这段话发给 AI

> 我刚买好 VPS，想搭自己的 VPN。请先读 https://github.com/ZhangShixing0/vps-field-guide 的 AI-START-HERE.md。
>
> 先教我确认能从商家控制台登录，再按我的设备和网络推荐一种方案。
>
> 一次只教一步，告诉我应该看到什么，等我反馈。不要索取密码或私钥，改动前先征得同意。
>
> 搭好后带我用自己的设备打开网页、核对出口、验证断线恢复。没测过的项目请标明。

[预览并复制新机指令](https://zhangshixing0.github.io/vps-field-guide/assistant.html?stage=new)

如果 AI 打不开仓库，可以附上[手册文本](https://zhangshixing0.github.io/vps-field-guide/field-guide.zh.txt)。还在选购或已经遇到故障，可以[换一份指令](https://zhangshixing0.github.io/vps-field-guide/assistant.html)。

## 怎么解决单个节点超时的问题？

我们在 [QQG 上遇到过这个问题](docs/cases.md#udp)。保留能用的节点，先在同一设备、同一网络换节点访问同一个网页。没做过这一步就选「还没对照」。

[![按实际结果查看下一步，预览发给自己 AI 的排障指令](docs/figures/troubleshoot.png)](https://zhangshixing0.github.io/vps-field-guide/one-timeout.html)

[按症状排查](https://zhangshixing0.github.io/vps-field-guide/diagnose.html) · [直接读 8 种排查方法](knowledge/README.md) · [查看实测和社区反馈](https://zhangshixing0.github.io/vps-field-guide/cases.html)

## 常见问题速查

想从头跟着做，可以在 GitHub 阅读[完整图文教程](docs/beginner-walkthrough.md)，涵盖 Ubuntu 新机、WireGuard、FlClash 和主备验收。

| 你现在看到什么 | 先做哪件事 |
| --- | --- |
| 刚拿到新机，还没装服务 | [确认控制台能找回机器，再搭第一个节点](docs/first-vps.md) |
| Hysteria 2 一直 Timeout，另一个节点能用 | [用同一部手机切 Wi-Fi 和移动数据，对齐服务端收包时间](docs/hysteria-timeout.md) |
| 面板全绿，手机能用，电脑打不开 | [用同一条订阅区分设备、入口和出口](docs/cases.md#racknerd) |
| FlClash 全局仍显示本地 IP，怀疑 DNS 泄露 | [逐项验证网页、DNS 和浏览器 WebRTC](docs/global-ip-leak.md) |
| 怎样实测 VPN 主备切换和回切？ | [测主备切换和回切，再看它们共用什么](docs/failover-test.md) |
| 商家标了住宅 IP，检测站却写 Hosting | [分别核对实际出口、登记组织和网络用途](docs/cases.md#isp) |

[按症状查 24 个常见问题](docs/faq.md)。从买机、登录恢复、连接超时、出口隐私、主备性能到日常维护，每类都能找到可复测的步骤。

买的是 QQG 9929，网上测速很好，自己的手机却一直超时？有人测的是三地 TCP 延迟，有人测的是 Hysteria 2 连通后的下载速度，我们记下的是手机发起连接时服务端收到的 UDP 包数。三个结果可以同时成立。[社区测评与双机实录对读](docs/community-notes.md#qqg)

想查原文，可以按问题翻[34 位作者的 45 条 X 帖子](docs/x-reading-list.md)，涵盖新机交接、线路、主备、出口和备份。看到 Ubuntu 教程让你写一个 `99-*.conf` 时，先看看[怎样验证 SSH 真正生效的设置](docs/community-notes.md#ssh)。

## 同一个页面，为什么会显示两个出口

![QQG 修复前的 FlClash 路径：同一浏览器中，国内回显请求命中 DIRECT，看到本地运营商。另一回显请求经过 QQG 和指定上游，看到上游出口。](docs/figures/request-paths.svg)

检测页的每一栏可以发往不同域名。那次在 FlClash 的连接记录里查 `my.ip.cn`，发现它命中了国内直连规则。如果你也看到两个地区，先点开对应域名的一次新连接，看命中的规则和最终节点，再分别查 DNS 和 WebRTC。[当时的规则与修复前后对照](docs/cases.md#browser)

## 同一台 VPS，为什么一次等了 17 秒

Windows 经同一 Wi-Fi，通过 REALITY 主路和 Trojan 备用访问同一组 HTTPS 站点。我们只在隔离测试客户端上改变主路，服务端继续运行。图中从故障开始，计到**经备用节点发出的第一个新请求成功**。表格另列主路恢复后的回切时间。

![QQG 在同一 Wi-Fi 上实测：主路立即断开时，两轮分别用 1.515 秒和 1.546 秒切到备用；TCP 已建立但 TLS 无响应时用了 17.265 秒。](docs/figures/failover-times.svg)

| 测试客户端看到的主路故障 | 切到备用 | 恢复后首次经主路成功 |
| --- | ---: | ---: |
| 主路连接主动断开，第 1 轮 | 1.515 秒 | 12.469 秒 |
| 主路连接主动断开，第 2 轮 | 1.546 秒 | 12.329 秒 |
| TCP 已建立，后续 TLS 持续无响应 | 17.265 秒 | 10.140 秒 |

如果只测第一行，日常遇到超时的人就会误以为自己的配置坏了。已有视频通话能否续上、整台机器宕机后是否可用，需要各自做实验。[两台机器的经过和证据范围](docs/cases.md)

## 在电脑上验证出口（快速开始）

还没有节点就先走[新机起步](docs/first-vps.md)。已经有客户端，先看它的本机 **HTTP 或 mixed 端口**。在装有 Python 3.9 或更高版本的 Windows 电脑下载本仓库、解压并打开该目录，运行：

```powershell
py -3 tools/check_exit.py --proxy-port 7890
```

把 `7890` 换成自己的端口。脚本只连接本机代理，再请求两个固定的公网 HTTPS 回显服务。第三方服务会看到访问它的出口；终端输出只显示比较结果。下面是两站一致时的示例：

```text
ipify       已取得地址
Cloudflare  已取得地址
两站一致；尚未核对预期出口。
```

知道预期公网 IP 时，在命令末尾加 `--verify` 并按提示输入，输入内容不回显。两站各自返回相同的预期地址才算通过。脚本覆盖经过本机代理的 HTTPS 请求。普通浏览器、DNS 和 WebRTC 的独立验证见[验收步骤](docs/acceptance.md)。

## 分享排障结果时如何保护隐私

复制[一页验收表](templates/acceptance.md)，把设备、网络、当前模式和观测写在同一行。一次只改一个变量。想贡献案例时，附上改动前后的对照和仍未知的部分；公开材料用“本地运营商 / VPS / 上游出口”代替真实地址。变更后还能复做的案例最容易帮到下一位读者。

## 这些结果覆盖到哪里

实录来自 RackNerd 与 QQG 两台机器。桌面端有 Windows Wi-Fi 实测，安卓有部分移动数据与 Wi-Fi 对照；报告逐项标明。WireGuard 一节是据固定版本上游整理的网络层 VPN 入门路线。历史双机记录使用过代理节点，无法替 WireGuard 路线提供实机验收。读者可以按自己的目标选用。

如果手册帮你解决了问题，可以在 GitHub 点 ⭐ Star，换机或排查时方便找回来。欢迎[补充一次对照结果](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=field-case.yml)，没有解决的情况也有价值。

## 本地预览手册

在线阅读无需安装。要修改手册，请准备 Node.js 和 Python 3，在仓库根目录按 [package.json](package.json) 依次运行 `npm ci` 和 `npm run dev`。提交改动前运行 `npm test` 和 `npm run build`。
