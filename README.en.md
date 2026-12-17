<div align="center">

# VPS Field Guide

[简体中文](README.md) · **[English](README.en.md)**

[![When you browse through your VPS, traffic goes from your phone or computer to the server and then to the website.](docs/figures/guide/route.en.png)](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html)

**Run a self-hosted VPN on your first VPS and monitor it from your computer.**<br>
New to Linux? Follow the guide with your AI assistant, test your evening connection and save a report.

[![Guide](docs/figures/guide/guide.en.svg)](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html) [![AI setup](docs/figures/guide/ai.en.svg)](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html?stage=new) [![Get help](docs/figures/guide/help.en.svg)](https://zhangshixing0.github.io/vps-field-guide/en/diagnose.html)

</div>

## Quick start

You’ll need a Linux VPS you control and a phone or computer. The guides use Ubuntu. [Still shopping? Compare plans first.](https://zhangshixing0.github.io/vps-field-guide/en/buy.html)

**Set up with an AI assistant**

Open [AI setup](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html?stage=new), select **Copy prompt** and paste it into your assistant. It asks the assistant to read this project, recommend a setup for your network and guide you through each step.

**Follow the guide yourself**

- For a device-wide VPN, [set up WireGuard](https://zhangshixing0.github.io/vps-field-guide/en/first-vps.html). Your network must support UDP.
- Already using FlClash? [Set up a proxy on your VPS and import the profile](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html#access) on Windows or Android.

Keep passwords, private keys and configuration QR codes private.

**Check the connection**

Open a familiar site, then [check your public IP](https://zhangshixing0.github.io/vps-field-guide/en/beginner-walkthrough.html#verify). If the test goes through your VPN and exits directly from the VPS, the address should match the VPS’s public IP.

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

## Tools and resources

[Downloads · v4.1.0](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v4.1.0) · [First-week checks](https://zhangshixing0.github.io/vps-field-guide/en/week.html) · [AI instructions](https://github.com/ZhangShixing0/vps-field-guide/blob/main/AI-START-HERE.md)

<details>
<summary>Advanced checks and project resources</summary>

- [Browser, DNS and WebRTC](https://zhangshixing0.github.io/vps-field-guide/en/acceptance.html) · [Failover tests](https://zhangshixing0.github.io/vps-field-guide/en/failover-test.html) · [Test sheet](https://github.com/ZhangShixing0/vps-field-guide/blob/main/templates/acceptance.en.md)
- [Why two devices behaved differently after an IP change](https://zhangshixing0.github.io/vps-field-guide/en/cases.html#racknerd) · [Why one page showed two locations](https://zhangshixing0.github.io/vps-field-guide/en/cases.html#browser)
- [Check a residential IP](https://zhangshixing0.github.io/vps-field-guide/en/ip-check.html) · [SSH access and recovery](https://zhangshixing0.github.io/vps-field-guide/en/field.html) · [Community sources](https://zhangshixing0.github.io/vps-field-guide/en/x-reading-list.html)
- [Offline troubleshooting](https://github.com/ZhangShixing0/vps-field-guide/blob/main/knowledge/README.en.md) · [Guide for AI assistants](https://zhangshixing0.github.io/vps-field-guide/field-guide.en.txt) · [Download the skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip)

### Privacy and local tests

Test only your own servers or authorized targets. Enter addresses locally. Import only `measurements.json` into the report builder. Keep `private-session.json` on your machine. External IP checks reveal the exit address to the services you contact.

On Windows with Python 3.9+, run the following from the repository root. Replace `7890` with your app’s local HTTP or mixed port. Enter the expected exit address when prompted. The script asks ipify and Cloudflare to verify it. The terminal messages are in Chinese.

```powershell
py -3 tools/check_exit.py `
  --proxy-port 7890 --verify
```

To edit the guide, install Node.js and Python 3. Run `npm ci` and `npm run dev` at the repository root. Run `npm test` and `npm run build` before submitting. [See package.json](https://github.com/ZhangShixing0/vps-field-guide/blob/main/package.json). When [sharing a field report](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=field-case.yml), describe the device, network, steps and outcome. Remove addresses and credentials.

</details>
