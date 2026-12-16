<div align="center">

# Your first self-hosted VPN on a VPS

[简体中文](README.md) · **[English](README.en.md)**

[![Your first VPS. Set up a VPN. Confirm console access, pick a setup for your devices and check browsing and recovery.](docs/figures/first-steps.en.svg)](https://zhangshixing0.github.io/vps-field-guide/en/)

**Let AI guide your VPN setup, then test it on your own phone and computer.**

[![Read online](docs/badges/read.en.svg?v=4.1.0)](https://zhangshixing0.github.io/vps-field-guide/en/) &nbsp; [![Set up with AI](docs/badges/ai.en.svg?v=4.1.0)](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html)

</div>

## Quick start · Ask your AI

> I just bought a VPS and want to set up my own VPN. Please read AI-START-HERE.md in https://github.com/ZhangShixing0/vps-field-guide first.
>
> Ask which devices and networks I use. Help me sign in through the provider’s web console, then recommend one setup that fits.
>
> Give me one step at a time. Say where to do it and what I should see, then wait for my reply. Never ask for passwords, private keys or subscription links. Get my permission before making changes.
>
> Once it works, help me load websites, check my exit IP and test recovery after a disconnect on my own devices. Give me a report showing what passed, what failed and what we haven’t tested.

**[Get a prompt for your situation →](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html?stage=new)**　If your assistant can’t open GitHub, attach the [English guide](https://zhangshixing0.github.io/vps-field-guide/field-guide.en.txt).

## How do I test my VPN after setup?

**1. Test from the computer you use every day**

[Download FieldProbe for Windows](https://github.com/ZhangShixing0/vps-field-guide/releases/download/v4.1.0/field-windows.zip), extract the ZIP and open `FieldProbe.exe`. Choose **My VPS** for your own server or **Compare offers** for a provider's test address. Start with **Now**. To compare afternoons and evenings, [schedule a test](https://zhangshixing0.github.io/vps-field-guide/en/measure.html?scope=host).

[![FieldProbe opens on Compare offers. Select My VPS to test a server you own.](site/public/windows-guide.en.png)](https://zhangshixing0.github.io/vps-field-guide/en/measure.html?scope=host)

**2. Check the results against a real website**

After a **My VPS** test, import only `measurements.json` into the [report builder](https://zhangshixing0.github.io/vps-field-guide/en/report.html). Keep `private-session.json` on your PC. Try a website, verify the exit IP and check recovery after a disconnect. The site never logs into your server. [Server checks are optional.](docs/report.en.md#server)

[![Example report with demo data. Six of 30 evening connections failed. Repeat the check on the same network while browsing.](docs/figures/report.en.png)](https://zhangshixing0.github.io/vps-field-guide/en/report.html)

<details>
<summary>Only slow at night? Try first-week checks</summary>

Open **First week** in FieldProbe. [Start with one evening](docs/week.en.md) to distinguish missed pings, failed TCP connections and gaps while the PC slept. No Python required on Windows.

[![First-week checks in English with server, interval and time zone settings.](site/public/windows-week.en.png)](https://zhangshixing0.github.io/vps-field-guide/en/week.html)

[Cross-check an exit IP](docs/ip-check.en.md) · [Set up ongoing Komari alerts](docs/komari.en.md)

</details>

**What happened on our QQG server**

We set up two connections on a VPS from QQG. Both worked when selected manually on Android. On Windows the backup served a new request in about **1.5 seconds** when the primary dropped, but took **17 seconds** when the primary stayed connected and stopped responding.

![QQG test results. Both nodes showed the expected exit on Android mobile data. Automatic switching on mobile was untested. Web and WebRTC addresses matched in Chrome and Edge. On Windows Wi-Fi, the backup served a new request in 1.515 and 1.546 seconds after immediate disconnects and 17.265 seconds after a stall.](docs/figures/qqg-checks.en.svg)

<details>
<summary>See how we tested DNS, failover and recovery</summary>

The chart combines several tests with identifying details removed. On [Android mobile data](docs/cases.en.md#udp) we selected REALITY and Trojan in turn. After routing changes on Windows, [fresh sessions in Chrome and Edge](docs/cases.en.md#browser) showed the intended public IP for HTTPS and WebRTC. Only Cloudflare resolvers appeared in those DNS checks.

In [three trials](docs/failover-test.en.md) on the same Windows computer and Wi-Fi network, we interrupted the primary connection on an isolated client. The server stayed up. Each timer started when the primary connection failed or recovered and stopped at the first successful new HTTPS request over the intended connection.

| Primary connection | Time to backup | Time back after recovery |
| --- | ---: | ---: |
| Dropped immediately, trial 1 | 1.515 s | 12.469 s |
| Dropped immediately, trial 2 | 1.546 s | 12.329 s |
| Connected but stopped responding | 17.265 s | 10.140 s |

The client waited longer before trying the backup in the last trial. These times apply only to those runs. Both connections share one VPS, so losing that host affects both. An ongoing call and automatic switching on mobile each need a separate test.

</details>

### v4.1 · Check your connection with Field Monitor

When a page stalls, start with **This PC → VPS** at bottom left. If the connection is healthy, check the primary and backup exits at bottom right. The carrier chart measures a separate path starting at the VPS.

[![Field Monitor demo. Two of 40 connections from this PC failed. Both node exits matched. Open the interactive example.](docs/figures/monitor.en.png)](https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=en)

1. **Explore the [demo](https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=en).** Switch regions and time windows. The demo never contacts your VPS.
2. **Check your VPS.** Extract the [Windows app](https://github.com/ZhangShixing0/vps-field-guide/releases/download/v4.1.0/field-monitor-windows.zip), open `FieldMonitor.exe` and select **Connect my VPS**. Enter an authorized IPv4 address and open port, confirm permission and select **Start checks**. The app is unsigned. Keep system protections enabled. A [Python version](https://github.com/ZhangShixing0/vps-field-guide/releases/download/v4.1.0/field-monitor.zip) is available.
3. **Add what you need.** Expand **Walk me through setup with AI** in the [monitoring guide](https://zhangshixing0.github.io/vps-field-guide/en/komari.html) to add resource readings, authorized carrier targets, exit checks and alerts. Enter addresses locally. Keep the launcher open, press Enter to reopen the panel or type `Q` to quit.

## Two field cases from RackNerd and QQG

**RackNerd worked on a phone but failed on a laptop.** The phone used mobile data and the laptop used Wi-Fi. Two things changed at once. Put the phone on the laptop’s Wi-Fi and try again to narrow down the cause. [Read the field notes](docs/cases.en.md#racknerd)

**One page showed two regions on QQG.** The FlClash connection log showed that one lookup went directly through the local network while the others used the proxy. Check the route taken by each domain. [See the paths](docs/figures/request-paths.en.svg) · [Compare the results](docs/cases.en.md#browser)

## Common problems and tools

| What do you need? | Start here |
| --- | --- |
| Choose a VPS | [Buying guide](https://zhangshixing0.github.io/vps-field-guide/en/buy.html) · [Test before buying](https://zhangshixing0.github.io/vps-field-guide/en/measure.html) |
| Set it up yourself | [First login](https://zhangshixing0.github.io/vps-field-guide/en/unbox.html) · [Choose a setup](https://zhangshixing0.github.io/vps-field-guide/en/plan.html?stage=new) · [Full walkthrough](docs/beginner-walkthrough.en.md) |
| One node says “Timeout” | [Check your connection](https://zhangshixing0.github.io/vps-field-guide/en/one-timeout.html) · [Hysteria 2 timeouts](docs/hysteria-timeout.en.md) |
| Global mode still shows a local IP | [Check web traffic, DNS and WebRTC](docs/global-ip-leak.en.md) |
| Will my backup take over? | [Test failover and recovery](docs/failover-test.en.md) |
| A residential IP is labeled “Hosting” | [Check the exit and provider](docs/cases.en.md#isp) |

[Troubleshoot eight symptoms](https://zhangshixing0.github.io/vps-field-guide/en/diagnose.html) · [24 common questions](docs/faq.en.md) · [VPS glossary](https://zhangshixing0.github.io/vps-field-guide/en/glossary.html)

<details>
<summary>Download tools, the AI setup skill and a test sheet</summary>

- [AI instructions](AI-START-HERE.md) · [Download the skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip) · [v4.1 tools and release notes](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v4.1.0)
- [SSH handover and peak hours](https://zhangshixing0.github.io/vps-field-guide/en/field.html) · [Test sheet](templates/acceptance.en.md) · [Verification steps](docs/acceptance.en.md)
- [Offline troubleshooting guide](knowledge/README.en.md) · [Tests and community reports](https://zhangshixing0.github.io/vps-field-guide/en/cases.html) · [45 posts from 34 authors](docs/x-reading-list.en.md)
- [Why a fast benchmark can coexist with a timeout](docs/community-notes.en.md#qqg) · [Check effective SSH settings](docs/community-notes.en.md#ssh)

</details>

<details>
<summary>Check your exit IP on Windows with one command</summary>

Install Python 3.9 or later. Download and unpack the repository, then open PowerShell in its root folder. Replace `7890` with the local HTTP or mixed port shown in your client.

```powershell
py -3 tools/check_exit.py --proxy-port 7890
```

The [script](tools/check_exit.py) uses the local proxy to contact two HTTPS services. Both see the exit address. The terminal prints only the comparison, in Chinese. Here is what you’ll see when the two addresses agree.

```text
ipify       已取得地址
Cloudflare  已取得地址
两站一致；尚未核对预期出口。
```

The last line says the expected IP hasn’t been checked yet. Add `--verify` to enter it at a hidden prompt. Both services must return that address to pass. Test the browser, DNS and WebRTC separately.

</details>

<details>
<summary>Test coverage and contributions</summary>

[The RackNerd and QQG tests](docs/cases.en.md) covered Windows Wi-Fi and selected Android networks. Both deployments used proxy nodes. The [WireGuard walkthrough](docs/first-vps.en.md) follows a pinned upstream installer and needs separate checks on your devices.

### Privacy when sharing a test

Use “local ISP”, “VPS” or “upstream exit” in public notes. Share only the redacted image. Keep raw reports, JSON files, passwords, private keys, subscription links and QR codes private.

### Edit the guide locally

Install Node.js and Python 3. Run `npm ci` and `npm run dev` in the repository root. Run `npm test` and `npm run build` before submitting changes. [View build scripts](package.json)

</details>

If this helped, **star the repository** to find it again when you change servers. You can also [share a field report](https://github.com/ZhangShixing0/vps-field-guide/issues/new?template=field-case.yml). Tell us what you tried and what changed, even if the cause is still unknown.
