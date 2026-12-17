<div align="center">

# VPS Field Guide

**[简体中文](README.md)** · [English](README.en.md)

[![用自己的 VPS 访问网站时，手机或电脑先连到 VPS，再由 VPS 访问网站。](docs/figures/guide/route.png)](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html)

**用第一台 VPS 自建 VPN，在电脑上装好监控面板。**<br>
没用过 Linux？让 AI 带你一步步搭建，测晚高峰稳不稳，再生成验收报告。

[![在线阅读](docs/figures/guide/guide.svg)](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html) [![AI 部署](docs/figures/guide/ai.svg)](https://zhangshixing0.github.io/vps-field-guide/assistant.html?stage=new) [![故障排查](docs/figures/guide/help.svg)](https://zhangshixing0.github.io/vps-field-guide/diagnose.html)

</div>

## 快速开始

你需要一台自己能管理的 Linux 服务器（VPS）。教程以 Ubuntu 为例。[还没买？先看选购指南](https://zhangshixing0.github.io/vps-field-guide/buy.html)

**让 AI 带你搭建**

打开 [AI 部署](https://zhangshixing0.github.io/vps-field-guide/assistant.html?stage=new)，点「复制指令」，发给你常用的 AI。这段指令会让 AI 先读手册，根据你的设备和网络推荐方案，再带你一步步搭建。

**跟着教程自己搭**

- [搭建 WireGuard](https://zhangshixing0.github.io/vps-field-guide/first-vps.html)　让整台设备通过 VPN 上网，需要网络支持 UDP。
- [配置 FlClash](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html#access)　在 VPS 上搭建代理节点，再导入 Windows 或安卓客户端。

密码、私钥和配置二维码只留在自己手里。

**搭好后，验证连接**

打开一个常用网页，再[查看出口 IP](https://zhangshixing0.github.io/vps-field-guide/beginner-walkthrough.html#verify)。如果检测请求通过 VPN 从这台 VPS 直接访问网站，显示的地址应与 VPS 的公网 IP 一致。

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

## 工具与资料

[工具下载 · v4.1.0](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v4.1.0) · [首周测线](https://zhangshixing0.github.io/vps-field-guide/week.html) · [AI 使用说明](https://github.com/ZhangShixing0/vps-field-guide/blob/main/AI-START-HERE.md)

<details>
<summary>进阶测试与项目资料</summary>

- [验证网页、DNS 和 WebRTC](https://zhangshixing0.github.io/vps-field-guide/acceptance.html) · [主备切换测试](https://zhangshixing0.github.io/vps-field-guide/failover-test.html) · [验收表](https://github.com/ZhangShixing0/vps-field-guide/blob/main/templates/acceptance.md)
- [换 IP 后，电脑和手机为什么表现不同](https://zhangshixing0.github.io/vps-field-guide/cases.html#racknerd) · [同一张网页为什么会显示两个地区](https://zhangshixing0.github.io/vps-field-guide/cases.html#browser)
- [核对住宅 IP](https://zhangshixing0.github.io/vps-field-guide/ip-check.html) · [SSH 登录和恢复](https://zhangshixing0.github.io/vps-field-guide/field.html) · [社区经验与来源](https://zhangshixing0.github.io/vps-field-guide/x-reading-list.html)
- [离线排障手册](https://github.com/ZhangShixing0/vps-field-guide/blob/main/knowledge/README.md) · [下载 AI 可读的手册](https://zhangshixing0.github.io/vps-field-guide/field-guide.zh.txt) · [下载独立 Skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip)

### 隐私与本机测试

只测自有或获准的服务器。在本机填写地址，只将 `measurements.json` 导入报告页。`private-session.json` 留在本机。向第三方网站检查出口时，对方能看到该次访问的 IP。

在 Windows 上使用 Python 3.9+，从仓库根目录运行下面的命令。将 `7890` 换成客户端的本机 HTTP 或 mixed 端口。按提示输入预期地址，脚本会通过 ipify 和 Cloudflare 分别核对。

```powershell
py -3 tools/check_exit.py `
  --proxy-port 7890 --verify
```

参与维护需要 Node.js 和 Python 3。在项目根目录运行 `npm ci` 和 `npm run dev`，提交前运行 `npm test` 和 `npm run build`。[查看 package.json](https://github.com/ZhangShixing0/vps-field-guide/blob/main/package.json)。[分享排障记录](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=field-case.yml)时请隐去地址和凭据，保留设备、网络、操作和结果。

</details>
