# How do I monitor my VPS?

[简体中文](komari.md) · [English](komari.en.md)

## What do you need to know while your computer is off?

**Is my home connection slow at night?** Open the [local dashboard](monitor.en.md) on your usual computer. Start with the PC-to-VPS graph. The graph has gaps when the computer is off.

**Did the server go offline overnight?** Check it from another device that stays online. A monitor on the same VPS cannot alert you if the whole machine loses power.

**Can I use my phone?** Open a familiar page on Wi-Fi and mobile data. Even a healthy server can be unreachable from a particular app or network.

<!-- helper:komari -->

## Run your first Field Monitor check

![Field Monitor demo. The bottom left shows PC connections. The top right shows connections from the VPS to carrier targets.](figures/monitor.en.png)

Thanks to [Komari](https://github.com/komari-monitor/komari) and its [web interface](https://github.com/komari-monitor/komari-web) for inspiring the dashboard layout. Field Monitor runs on your own computer. You can use it without installing Komari or its agent.

**Read the example.** Two of 40 PC connections failed, hence the 5% reading. Both exits matched. If this happens to you, open a familiar page on the same PC. Note the time of any stall and compare it with **Afternoon and evening**. The example uses fixed sample data.

Try changing regions in the [interactive demo](https://zhangshixing0.github.io/vps-field-guide/monitor-preview.html?lang=en). Then pick `field-monitor-windows.zip` or `field-monitor.zip` (Python) from the [v5.0 downloads](https://github.com/ZhangShixing0/vps-field-guide/releases/tag/v5.0.0). Field Monitor runs independently of any existing Komari installation.

**For one connection, stop after step one.** Ask your assistant to read this chapter and `tools/monitor/README.md` and guide you one step at a time. Enter private values only on your own computer.

1. **Start locally.** Extract into a new folder. Open `preview.html` for sample data. On Windows, run `FieldMonitor.exe` without administrator access. It is unsigned. Do not bypass security warnings. With the source package use `python3 field_monitor.py` or `python field_monitor.py` and Python 3.9+. Select **Connect my VPS**. Replace `192.0.2.1@443` with an authorized IPv4 address and open TCP port, confirm permission, select **Start checks** and look for a successful sample in **This PC → VPS**.
<details>
<summary>Add carrier and primary/backup exit checks</summary>

2. **Add server data if needed.** Open **Read server resources and carrier latency** in the first step of Settings. Use an existing unprivileged SSH alias with a verified host key and non-interactive key access. Linux needs Python 3 and readable /proc. Each round reads metrics and optionally contacts up to six IPv4 targets across two regions, without installing a server process. Confirm carrier, region, port and permitted frequency with the provider. Leave unknowns blank. These paths start at the VPS. Interface rates are short samples. Use provider billing for actual traffic totals.
3. **Verify exits and notifications.** Enter two loopback HTTP or mixed proxy ports only when each is pinned to a different node. A shared automatic port checks the current route only. Each configured port contacts ipify and Cloudflare once per round over HTTPS. Both see the exit IP. Confirm your client routing before opting in. Without an expected IP, only agreement can be checked. Verify [browsing, DNS and WebRTC](global-ip-leak.en.md) separately.

</details>

### Why does an overseas connection take just a few milliseconds?

One QQG test took 15 ms on the default route. Two control checks bound to Wi-Fi on the same PC each took 219 ms. A virtual adapter can answer locally. A short TCP handshake alone cannot establish end-to-end latency.

Note the original reading first. If you agree to a possible direct connection from the chosen adapter, run `ipconfig` on Windows and find the active Wi-Fi or Ethernet IPv4. In **Settings**, expand **Choose an adapter** in step one, enter that address locally and start again. Only the PC-to-VPS test binds to it. A failed bind after a network change leaves a gap. Check the address and retry. Restarting clears this session’s history.

### When will I get an alert?

Check every 1 or 5 minutes. The same issue three rounds in a row triggers one alert, followed by a single recovery. CPU, memory and root disk use a 90% threshold. Two identical replies differing from the expected exit alert immediately. An SSH failure leaves carrier data missing. TCP failure rates and packet loss are different measurements.

**Keep the launcher open.** Press Enter there to reopen the page or Q to quit. On Windows, opt in to desktop notifications and confirm a test arrives. System policy and focus mode may suppress them. Offline or sleeping computers cannot provide continuous outage alerts.

The dashboard binds to loopback. Keep the launch link and real screenshots private. History uses local time and stays in memory for up to seven days of this session. Starting over clears history. Only opt-in settings store plain-text addresses, aliases and ports in `%LOCALAPPDATA%\VPSFieldGuide\FieldMonitor` or `~/.local/share/VPSFieldGuide/FieldMonitor`. Select **Stop and forget** to clear them.

## Pick a question worth an alert

| Question | Where to measure | While your PC is off |
| --- | --- | --- |
| Do pages stall at home in the evening? | Run [first-week checks](week.en.md) on your usual PC and compare on a phone | Home samples are missing |
| Is memory tight or traffic unusual? | Run an agent on the server and send results to a private Komari panel | Records continue while both run |
| Who tells me if the whole server fails? | Put the panel or an external check on an independent device | Notification delivery must also work independently |

You can close the browser. A Windows-only alert needs your PC running. If both panel and agent share the VPS, a full outage can silence both. For home evening stalls alone, start with the first row.

### Does a quiet night mean the server stayed up?

Check the timestamp of the last sample. If it matches the moment you shut down your computer, you have no overnight evidence. To distinguish an outage from a stopped monitor, use another device that stays on and alert separately on missing samples.

## If you need Komari

1. **Record the starting point.** Note CPU, available memory, free disk, running services and ports. Check your usual web page and retain console recovery access. If you already have a panel, check its version and backups before installing anything.
2. **Restrict access before starting the panel.** Choose the official [binary](https://komari-monitor.github.io/komari-document/install/binary.html) or [Docker](https://komari-monitor.github.io/komari-document/install/docker.html) instructions. Allow only local or trusted private access first. Review container port mappings too. Get the initial credentials privately and change them immediately. Enable private mode. Sign out and check what remains visible in host details and the [API](https://komari-monitor.github.io/komari-document/dev/api.html). Keep it local if unsure.
3. **Connect one agent first.** Use a different credential per machine and verify HTTPS certificates across hosts. Review [non-root operation](https://komari-monitor.github.io/komari-document/faq/agent-no-root.html) for monitoring. Enable [`--disable-web-ssh`](https://komari-monitor.github.io/komari-document/dev/agent.html) on the agent to disable control features including the web terminal and remote commands. Look for a fresh timestamp before adding another host.
4. **Set a retention limit.** Check one day of memory use and disk growth. Back up configuration, database and any external storage. For Docker identify the host directory behind `/app/data`. Encrypt backups and test a restore in isolation. Keep tokens, logs and full screenshots private.

## Does everything need a one-minute interval?

Separate agent resource reports, network probes and page checks. These are starting suggestions. Check actual settings and cost.

- **Intermittent stalls**. Try one lightweight check per minute on an authorized target for a few days. Compare TCP from home, the page and host load at the same time. A probe from a data center to a carrier measures only that path.
- **Long-term trends**. Try five minutes for network checks and fifteen for a small page. Avoid recurring speed downloads. Compare traffic with provider billing. The [first-week estimate](week.en.md) only covers the local lightweight test.
- **Outage alerts**. Three consecutive failures take roughly two to three minutes at one-minute intervals or ten to fifteen minutes at five-minute intervals, plus timeout and delivery delays. Alert separately on missing samples and recovery. Shorten the interval for critical checks if needed.

## Verify an alert and its recovery

1. Send a test notification from the panel. Confirm delivery and the host name. For local alerts, record which programs must keep running.
2. Use a dedicated test check with a disposable test service. Cause a brief failure and restore it. Keep live services running. Compare event, delivery and recovery times. Allow several cycles for slower schedules.
3. Without an independent observer, mark whole-server outage delivery as unverified on the [worksheet](../templates/acceptance.en.md). Recheck the original page, load, disk and traffic after a day. If monitoring disrupts service, stop new checks first, then the new agent. Revoke its token and restore the panel configuration from backup. Preserve existing application data.
