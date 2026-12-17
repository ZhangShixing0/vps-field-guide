<div align="center">

# VPS Field Guide

**[简体中文](README.md)** · [English](README.en.md)

[![VPS Field Guide 5.0 · 用自己的 VPS 搭建 VPN](docs/figures/guide/cover.png)](https://zhangshixing0.github.io/vps-field-guide/)

**从选机到上网，五步搭好 VPN。**

**[在线阅读](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html)**&ensp;·&ensp;**[AI 部署](https://zhangshixing0.github.io/vps-field-guide/assistant.html?stage=quick)**&ensp;·&ensp;**[故障排查](https://zhangshixing0.github.io/vps-field-guide/diagnose.html)**

[![下载 v5.0.0](docs/badges/release.svg)](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v5.0.0) [![Windows 和安卓客户端](docs/badges/clients.svg)](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html#build)

</div>

## 快速开始

**跟着 AI 做**　打开 [AI 部署](https://zhangshixing0.github.io/vps-field-guide/assistant.html?stage=quick)，选好当前进度，点「复制指令」，再粘贴到 AI 对话里。AI 会按[操作指南](AI-START-HERE.md)一步步带你做，告诉你怎么检查结果。打不开链接时，把[纯文本手册](https://zhangshixing0.github.io/vps-field-guide/field-guide.zh.txt)发给 AI。

**自己动手**　教程以你能管理的 Ubuntu 服务器为例。已经买好 VPS？直接从第 2 步开始。

1. **[挑选 VPS](https://zhangshixing0.github.io/vps-field-guide/buy.html)**。核对续费价和退款期限。商家允许测试时，用家里的网络对比白天和晚高峰。
2. **[登录并检查新机](https://zhangshixing0.github.io/vps-field-guide/unbox.html)**。先试商家的网页控制台，再开第二个窗口验证 SSH 密钥登录。安排[实机复测](https://zhangshixing0.github.io/vps-field-guide/measure.html)，在退款期内看结果。
3. **[搭建并连接一台设备](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html#build)**。网络支持 UDP、想让整台设备走 VPN，可以用 [WireGuard](https://zhangshixing0.github.io/vps-field-guide/first-vps.html)。用 FlClash 的 Windows 或安卓用户可以先验证网页代理。
4. **[检查连接和出口](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html#verify)**。打开常用网站，核对出口 IP。如果请求直接从 VPS 出去，看到的应是它的公网地址。把实测结果写入[验收报告](https://zhangshixing0.github.io/vps-field-guide/report.html)。
5. **[按需设置监控](https://zhangshixing0.github.io/vps-field-guide/monitor.html)**。想知道是不是每天晚上都慢？先记录几天的连接情况，再决定是否开长期提醒。

密码、私钥和配置二维码请留在自己手里。遇到卡点，只分享去掉地址和凭据的错误提示。

<details>
<summary>什么是出口 IP？看一张连接示意图</summary>

![设备连接 VPS，VPS 再连接网站，网站看到的是 VPS 的出口地址。](docs/figures/guide/route.png)

如果配置了分流，只有走这条线路的请求会使用这个出口。一个网页能打开，还不能说明所有应用都走了 VPN。

</details>

## 个人监控面板

用 **[Field Monitor](https://zhangshixing0.github.io/vps-field-guide/monitor.html)** 查看电脑到 VPS 的连接是否稳定。还可以按需开启服务器负载监控、三网延迟测试、主备节点出口检查和异常提醒。

**[下载监控面板](https://zhangshixing0.github.io/vps-field-guide/monitor.html#start)** · [接入自己的 VPS](https://zhangshixing0.github.io/vps-field-guide/komari.html) · [在线演示（示例数据）](https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=zh)

<p>
<a href="https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=zh"><picture>
  <source media="(max-width: 680px) and (prefers-reduced-motion: reduce)" srcset="docs/figures/guide/panel-static.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/figures/monitor.png">
  <source media="(max-width: 680px)" srcset="docs/figures/guide/panel-mobile.gif">
  <img src="docs/figures/guide/panel.gif" alt="Field Monitor 示例。电脑到 VPS 的 40 次连接中有 2 次失败，主备出口都符合预期。三网延迟从 VPS 测起。">
</picture></a>
</p>

图里的 **5%** 是怎么算的？电脑尝试连接 VPS 共 40 次，有 2 次没连上。这是连接失败率，单凭它还无法判断网络丢包率。

面板设计参考了 [Komari](https://github.com/komari-monitor/komari)。Field Monitor 在你的电脑上运行，无需另外安装 Komari。

## 线路验收报告

用 **FieldProbe** 在同一台电脑上分时段测试连接。下图中，90 次连接的总成功率是 **93.3%**，单看晚高峰却只有 **80%**。6 次失败都集中在这个时段。

**[设置定时测线](https://zhangshixing0.github.io/vps-field-guide/measure.html)** · [用我的结果生成报告](https://zhangshixing0.github.io/vps-field-guide/report.html)

<p>
<a href="https://zhangshixing0.github.io/vps-field-guide/report.html"><picture>
  <source media="(max-width: 680px)" srcset="docs/figures/guide/report-mobile.png">
  <img src="docs/figures/report.png" alt="示例报告。下午 30 次连接全部成功，晚高峰 30 次连接中有 6 次失败。">
</picture></a>
</p>

## 解决常见问题

点开你遇到的问题，选出实际看到的结果，就能查看下一步或生成 AI 排障指令。

- [显示已连接，网页却打不开](https://zhangshixing0.github.io/vps-field-guide/connected-no-internet.html)
- [手机能用，电脑连不上](https://zhangshixing0.github.io/vps-field-guide/phone-desktop.html)
- [开了全局模式，网页还显示本地 IP](https://zhangshixing0.github.io/vps-field-guide/unexpected-ip.html)
- [白天很快，晚上变慢](https://zhangshixing0.github.io/vps-field-guide/evening-slow.html)
- [只有一个节点超时](https://zhangshixing0.github.io/vps-field-guide/one-timeout.html)

[全部问题](https://zhangshixing0.github.io/vps-field-guide/faq.html) · [VPS 小词典](https://zhangshixing0.github.io/vps-field-guide/glossary.html)

卡在某一步？点在线手册页尾的「这一步卡住了？」查看建议或复制问题给 AI。也可以[告诉我们哪里没讲清](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=guide-help.md)。反馈是公开的，请隐去地址和凭据。

## 工具与资料

[工具下载 · v5.0.0](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v5.0.0) · [首周测线](https://zhangshixing0.github.io/vps-field-guide/week.html) · [AI 使用说明](https://github.com/ZhangShixing0/vps-field-guide/blob/main/AI-START-HERE.md)

Windows 工具未签名。如果系统拦截，请保留安全防护，改用 Python 源码版。

<details>
<summary>进阶测试与项目资料</summary>

- [验证网页、DNS 和 WebRTC](https://zhangshixing0.github.io/vps-field-guide/acceptance.html) · [主备切换测试](https://zhangshixing0.github.io/vps-field-guide/failover-test.html) · [验收表](https://github.com/ZhangShixing0/vps-field-guide/blob/main/templates/acceptance.md)
- [换 IP 后，电脑和手机为什么表现不同](https://zhangshixing0.github.io/vps-field-guide/cases.html#racknerd) · [同一张网页为什么会显示两个地区](https://zhangshixing0.github.io/vps-field-guide/cases.html#browser)
- [核对住宅 IP](https://zhangshixing0.github.io/vps-field-guide/ip-check.html) · [SSH 登录和恢复](https://zhangshixing0.github.io/vps-field-guide/field.html) · [社区经验与来源](https://zhangshixing0.github.io/vps-field-guide/x-reading-list.html)
- [离线排障手册](https://github.com/ZhangShixing0/vps-field-guide/blob/main/knowledge/README.md) · [下载 AI 可读的手册](https://zhangshixing0.github.io/vps-field-guide/field-guide.zh.txt) · [下载独立 Skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip)

### 隐私与本机测试

只测自有或获准的服务器。在本机填写地址，只将 `measurements.json` 导入报告页。`private-session.json` 留在本机。向第三方网站检查出口时，对方能看到该次访问的 IP。

[![出口检查工具需要 Python 3.9 或更高版本](docs/badges/exit-tool.svg)](tools/check_exit.py)

在 Windows 上使用 Python 3.9+，从仓库根目录运行下面的命令。将 `7890` 换成客户端的本机 HTTP 或 mixed 端口。按提示输入预期地址，脚本会通过 ipify 和 Cloudflare 分别核对。

```powershell
py -3 tools/check_exit.py `
  --proxy-port 7890 --verify
```

参与维护需要 Node.js 和 Python 3。在项目根目录运行 `npm ci` 和 `npm run dev`，提交前运行 `npm test` 和 `npm run build`。[查看 package.json](https://github.com/ZhangShixing0/vps-field-guide/blob/main/package.json)。[分享排障记录](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=field-case.yml)时请隐去地址和凭据，保留设备、网络、操作和结果。

</details>
