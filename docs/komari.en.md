# What should you keep monitoring?

[简体中文](komari.md) · [English](komari.en.md)

## Pick a question worth an alert

| Question | Where to measure | While your PC is off |
| --- | --- | --- |
| Do pages stall at home in the evening? | Run [first-week checks](week.en.md) on your usual PC and compare on a phone | Home samples are missing |
| Is memory tight or traffic unusual? | Run an agent on the server and send results to a private Komari panel | Records continue while both run |
| Who tells me if the whole server fails? | Put the panel or an external check on an independent device | Notification delivery must also work independently |

You can close the browser. A Windows-only alert needs your PC running. If both panel and agent share the VPS, a full outage can silence both. For home evening stalls alone, start with the first row.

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
