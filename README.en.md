<div align="center">

# VPS Field Guide

[简体中文](README.md) · **[English](README.en.md)**

[![VPS Field Guide 5.0. Set up a VPN on your own VPS.](docs/figures/guide/cover.en.png)](https://zhangshixing0.github.io/vps-field-guide/en/)

**Set up and test your first VPN.**

**[Guide](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html)** · **[AI setup](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html?stage=quick)** · **[Get help](https://zhangshixing0.github.io/vps-field-guide/en/diagnose.html)**

[![Release v5.0.0](docs/badges/release.svg)](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v5.0.0) [![Windows and Android clients](docs/badges/clients.svg)](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html#build)

</div>

## Quick start

**With AI** · Open [AI setup](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html?stage=quick), choose your starting point and select **Copy prompt**. Paste it into your AI chat. Your assistant will follow the [guide](AI-START-HERE.md) one step at a time and explain how to check each result. If it can’t open links, attach the [text guide](https://zhangshixing0.github.io/vps-field-guide/field-guide.en.txt).

**On your own** · The examples use an Ubuntu server you control. Already have one? Start at step 2.

1. **[Choose a VPS](https://zhangshixing0.github.io/vps-field-guide/en/buy.html)**. Check renewal prices and the refund deadline. If the provider offers a test endpoint, compare daytime and evening performance from home.
2. **[Sign in and check the server](https://zhangshixing0.github.io/vps-field-guide/en/unbox.html)**. Try the provider’s web console, then verify SSH key access in a second window. [Test your own server](https://zhangshixing0.github.io/vps-field-guide/en/measure.html) before the refund window closes.
3. **[Connect one device](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html#build)**. For a device-wide VPN on a network that supports UDP, try [WireGuard](https://zhangshixing0.github.io/vps-field-guide/en/first-vps.html). To check web traffic first, use the FlClash proxy walkthrough for Windows or Android.
4. **[Verify the connection](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html#verify)**. Open a familiar site and check your public IP. A request that exits directly from the VPS should show its public address. Save the results in a [report](https://zhangshixing0.github.io/vps-field-guide/en/report.html).
5. **[Add monitoring if you need it](https://zhangshixing0.github.io/vps-field-guide/en/monitor.html)**. If evenings seem slow, record a few days of connections before deciding whether to keep alerts on.

Keep passwords, private keys and setup QR codes private. Remove addresses and credentials from error messages before sharing them.

<details>
<summary>Which IP address does a website see?</summary>

![Your device connects to the VPS. The VPS connects to the website, which sees the server’s public address.](docs/figures/guide/route.en.png)

With split routing, only requests that follow this path use this address. Loading one site tells you nothing about the route another app takes.

</details>

## Personal dashboard

**[Field Monitor](https://zhangshixing0.github.io/vps-field-guide/en/monitor.html)** checks the connection from your computer to the VPS. You can also track server load, compare latency from the VPS to three carriers, check the primary and backup exit IPs, and get alerts.

**[Download Field Monitor](https://zhangshixing0.github.io/vps-field-guide/en/monitor.html#start)** · [Setup guide](https://zhangshixing0.github.io/vps-field-guide/en/komari.html) · [Try the demo with sample data](https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=en)

<p>
<a href="https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=en"><picture>
  <source media="(max-width: 680px) and (prefers-reduced-motion: reduce)" srcset="docs/figures/guide/panel-static.en.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/figures/monitor.en.png">
  <source media="(max-width: 680px)" srcset="docs/figures/guide/panel-mobile.en.gif">
  <img src="docs/figures/guide/panel.en.gif" alt="Field Monitor sample. Two of 40 checks from the PC failed. Both exits matched. Carrier checks start at the VPS.">
</picture></a>
</p>

Where does **5%** come from? Two of the 40 connection attempts from the computer to the VPS failed. This tells you the connection failure rate. Measuring packet loss takes a separate test.

The dashboard draws inspiration from [Komari](https://github.com/komari-monitor/komari). Field Monitor runs locally and works without a Komari server.

## Connection report

Schedule checks with **FieldProbe** on the same computer at different times of day. In this example, **93.3%** of all 90 connections succeeded. The evening rate fell to **80%**, with all six failures in that window.

**[Schedule checks](https://zhangshixing0.github.io/vps-field-guide/en/measure.html)** · [Build a report from my results](https://zhangshixing0.github.io/vps-field-guide/en/report.html)

<p>
<a href="https://zhangshixing0.github.io/vps-field-guide/en/report.html"><picture>
  <source media="(max-width: 680px)" srcset="docs/figures/guide/report-mobile.en.png">
  <img src="docs/figures/report.en.png" alt="Sample report. All 30 afternoon connections succeeded. Only 24 of the 30 evening connections succeeded.">
</picture></a>
</p>

## Common problems

Pick a problem and select what you observed. The guide gives you the next check and a prompt you can copy into your AI assistant.

- [The VPN connects but pages won’t load](https://zhangshixing0.github.io/vps-field-guide/en/connected-no-internet.html)
- [My phone works but my computer doesn’t](https://zhangshixing0.github.io/vps-field-guide/en/phone-desktop.html)
- [Sites still see my local IP in global mode](https://zhangshixing0.github.io/vps-field-guide/en/unexpected-ip.html)
- [The connection slows down every evening](https://zhangshixing0.github.io/vps-field-guide/en/evening-slow.html)
- [Only one connection times out](https://zhangshixing0.github.io/vps-field-guide/en/one-timeout.html)

[All FAQs](https://zhangshixing0.github.io/vps-field-guide/en/faq.html) · [Glossary](https://zhangshixing0.github.io/vps-field-guide/en/glossary.html)

Stuck? Choose **Stuck on this step?** at the end of a chapter for a suggestion or a question to copy into your AI chat. You can also [tell us what was unclear](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=guide-help.md). Feedback is public. Omit addresses and credentials.

## Tools and resources

[Downloads · v5.0.0](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v5.0.0) · [First-week checks](https://zhangshixing0.github.io/vps-field-guide/en/week.html) · [AI instructions](https://github.com/ZhangShixing0/vps-field-guide/blob/main/AI-START-HERE.md)

The Windows apps are unsigned. If your system blocks one, keep protection on and use the Python source instead.

<details>
<summary>Advanced checks and project resources</summary>

- [Browser, DNS and WebRTC](https://zhangshixing0.github.io/vps-field-guide/en/acceptance.html) · [Failover tests](https://zhangshixing0.github.io/vps-field-guide/en/failover-test.html) · [Test sheet](https://github.com/ZhangShixing0/vps-field-guide/blob/main/templates/acceptance.en.md)
- [Why two devices behaved differently after an IP change](https://zhangshixing0.github.io/vps-field-guide/en/cases.html#racknerd) · [Why one page showed two locations](https://zhangshixing0.github.io/vps-field-guide/en/cases.html#browser)
- [Check a residential IP](https://zhangshixing0.github.io/vps-field-guide/en/ip-check.html) · [SSH access and recovery](https://zhangshixing0.github.io/vps-field-guide/en/field.html) · [Community sources](https://zhangshixing0.github.io/vps-field-guide/en/x-reading-list.html)
- [Offline troubleshooting](https://github.com/ZhangShixing0/vps-field-guide/blob/main/knowledge/README.en.md) · [Guide for AI assistants](https://zhangshixing0.github.io/vps-field-guide/field-guide.en.txt) · [Download the skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip)

### Privacy and local tests

Test only your own servers or authorized targets. Enter addresses locally. Import only `measurements.json` into the report builder. Keep `private-session.json` on your machine. External IP checks reveal the exit address to the services you contact.

[![Exit check requires Python 3.9 or later](docs/badges/exit-tool.svg)](tools/check_exit.py)

On Windows with Python 3.9+, run the following from the repository root. Replace `7890` with your app’s local HTTP or mixed port. Enter the expected exit address when prompted. The script asks ipify and Cloudflare to verify it. The terminal messages are in Chinese.

```powershell
py -3 tools/check_exit.py `
  --proxy-port 7890 --verify
```

To edit the guide, install Node.js and Python 3. Run `npm ci` and `npm run dev` at the repository root. Run `npm test` and `npm run build` before submitting. [See package.json](https://github.com/ZhangShixing0/vps-field-guide/blob/main/package.json). When [sharing a field report](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=field-case.yml), describe the device, network, steps and outcome. Remove addresses and credentials.

</details>
