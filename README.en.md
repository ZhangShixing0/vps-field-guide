<div align="center">

# Your first self-hosted VPN on a VPS

[简体中文](README.md) · **[English](README.en.md)**

[![Build your first VPN. Open the online guide](docs/figures/cover.en.svg?v=3.0.0)](https://zhangshixing0.github.io/vps-field-guide/en/)

**Choose a VPS, set up your VPN with AI, then test peak-hour reliability and failover.**

[![Read online](docs/badges/read.en.svg?v=3.0.0)](https://zhangshixing0.github.io/vps-field-guide/en/) &nbsp; [![Set up with AI](docs/badges/ai.en.svg?v=3.0.0)](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html)

[Choose a VPS](https://zhangshixing0.github.io/vps-field-guide/en/buy.html) · [Set up](https://zhangshixing0.github.io/vps-field-guide/en/plan.html?stage=new) · [Troubleshoot](https://zhangshixing0.github.io/vps-field-guide/en/diagnose.html)

</div>

<details>
<summary>More tools and guides</summary>

- **Access and testing**　[First login](https://zhangshixing0.github.io/vps-field-guide/en/unbox.html) · [Schedule tests](https://zhangshixing0.github.io/vps-field-guide/en/measure.html) · [SSH and peak hours](https://zhangshixing0.github.io/vps-field-guide/en/field.html)
- **AI assistance**　[Step-by-step help](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html) · [AI instructions](AI-START-HERE.md) · [Download skill](https://zhangshixing0.github.io/vps-field-guide/deploy-personal-vps.zip)
- **Verification**　[Build a report](https://zhangshixing0.github.io/vps-field-guide/en/report.html) · [Test sheet](templates/acceptance.en.md)
- **Further reading**　[24 questions](docs/faq.en.md) · [Field cases](docs/cases.en.md)

[![Tested on Windows and Android](docs/badges/clients.svg)](docs/cases.en.md) [![Exit checker requires Python 3.9+](docs/badges/exit-tool.svg)](tools/check_exit.py)

</details>

## Why test a VPS at different times?

In this example, all 30 afternoon connections succeeded. During the evening only 24 of 30 did. Check the port, then repeat the test from the same network. These simulated TCP results cannot establish packet loss or long-term uptime.

1. [Schedule tests](https://zhangshixing0.github.io/vps-field-guide/en/measure.html?scope=host) on your computer for a quiet period, the afternoon and the evening.
2. [Open the report](https://zhangshixing0.github.io/vps-field-guide/en/report.html) and import the server’s `measurements.json`.
3. Preview and save the redacted PNG locally. Keep the full report and project file private.

[![Sample report showing 24 successful evening TCP connections out of 30 and a recommendation to retest](docs/figures/report.en.png)](https://zhangshixing0.github.io/vps-field-guide/en/report.html)

[What’s new in 3.0 and offline downloads](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v3.0.0)

## Common problems

Prefer reading on GitHub? Follow the [full walkthrough](docs/beginner-walkthrough.en.md) for Ubuntu, WireGuard, FlClash and failover checks.

| Symptom | First check |
| --- | --- |
| Fresh Ubuntu VPS | [Test console recovery and choose a tunnel or proxy](docs/first-vps.en.md) |
| Hysteria 2 timeout on Wi-Fi and mobile data | [Match a phone retry to UDP arrivals on the server](docs/hysteria-timeout.en.md) |
| Phone works, laptop fails | [Hold the profile constant while changing networks](docs/cases.en.md#racknerd) |
| Global mode still shows a local IP | [Check the active rule, DNS resolvers and WebRTC](docs/global-ip-leak.en.md) |
| How do I verify VPN failover and failback? | [Test failover, recovery and shared dependencies](docs/failover-test.en.md) |
| A residential exit is classified as hosting | [Check the observed address, registration and access network separately](docs/cases.en.md#isp) |

The [troubleshooting FAQ](docs/faq.en.md) groups 24 questions by setup, recovery, connectivity, privacy, failover and maintenance. Each section links to a test you can run.

A review of QQG's Los Angeles 9929 service measured TCP latency. Another user compared throughput after both protocols connected. Our phone test counted incoming UDP packets during a failed connection. Each observation answers a different question. [Compare the evidence](docs/community-notes.en.md#qqg)

The [annotated reading list](docs/x-reading-list.en.md) covers 45 posts by 34 authors. One setup detail worth checking is the order of OpenSSH configuration fragments. A file named `99-*.conf` can lose to an earlier setting. [Check effective SSH settings](docs/beginner-walkthrough.en.md#access)

## Why one page showed two exits

![Before the fix, FlClash sent one lookup directly and another via QQG and a fixed upstream.](docs/figures/request-paths.en.svg)

The page requested several domains. The active rule sent `my.ip.cn` directly, so that lookup saw the local ISP. Check a fresh request in the connection log, then test DNS and WebRTC independently. [Browser observations](docs/cases.en.md#browser)

## Why one failover took 17 seconds

One Windows test client on Wi-Fi used REALITY first and Trojan second. We interrupted only the primary path on the test client. The server stayed up. Each clock stops at the **first successful new HTTPS request** through the intended node.

![Two immediate disconnects took about 1.5 seconds each. A stalled TLS handshake took 17.265 seconds.](docs/figures/failover-times.en.svg)

| Primary fault | Time to backup | Time back to primary after restoration |
| --- | ---: | ---: |
| Immediate disconnect, trial 1 | 1.515 s | 12.469 s |
| Immediate disconnect, trial 2 | 1.546 s | 12.329 s |
| TCP connected, TLS stalled | 17.265 s | 10.140 s |

A running call and a whole-host outage each need their own test. [What the two machines showed](docs/cases.en.md)

## Quick start to verify the exit

For a working Windows client, find its local HTTP or mixed port. Download and unpack the repository, open PowerShell there and run this with Python 3.9+. Substitute your port for 7890.

```powershell
py -3 tools/check_exit.py --proxy-port 7890
```

The script connects to your loopback proxy and queries two public HTTPS services. They see the exit address. The terminal prints the comparison in Chinese without displaying the address. A successful comparison looks like this.

```text
ipify       已取得地址
Cloudflare  已取得地址
两站一致；尚未核对预期出口。
```

Both sites returned the same address. Add `--verify` to enter the expected IP at a hidden prompt. With that flag both replies must match it. Browser traffic, DNS and WebRTC need [separate checks](docs/acceptance.en.md).

## Privacy when reporting a test

Copy the [test sheet](templates/acceptance.en.md). Change one variable per run. Use “local ISP”, “VPS” or “upstream” in public reports. Keep orders, keys, subscription URLs and QR codes private. Include the before and after observations and what remains unknown.

## Scope

The field cases cover RackNerd and QQG, Windows over Wi-Fi and selected Android Wi-Fi and mobile tests. The [WireGuard instructions](docs/first-vps.en.md) follow a pinned upstream installer. The two historical proxy deployments provide evidence only for the paths and clients tested.

## Preview the guide locally

Reading online requires no installation. To edit the guide, install Node.js and Python 3. In the repository root run `npm ci` and `npm run dev` using the scripts in [package.json](package.json). Run `npm test` and `npm run build` before submitting changes.
