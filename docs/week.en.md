# First-week checks after setup

[简体中文](week.md) · [English](week.en.md)

## What can you verify tonight?

Check the **refund deadline** first. With a one-day trial, review tonight's evidence before the cutoff. Still shopping? Use the [pre-purchase test](measure.en.md?scope=buy). For a quick connection check, stop after one round.

<!-- interactive:week -->

## FieldProbe on Windows

Download from [first-week checks online](https://zhangshixing0.github.io/vps-field-guide/en/week.html). If the site still offers an older build, see `tools/windows` in the repository for build instructions.

1. Extract the `field-windows.zip`, open `FieldProbe.exe` and choose First week at the top right. No Python required. The app is unsigned. Use a trusted source and keep system protections enabled.
2. Enter an authorized IPv4 and its open TCP port separately, or paste `IPv4@port` in the address field. Use Add comparison addresses only if needed. Click Test once and confirm a successful TCP connection. For UDP-only services, test your app directly.
3. Choose 1, 3 or 7 days before the refund deadline and local or Beijing time. Pick one minute for occasional stalls or five for trends. Click Start monitoring. You can minimize. Sleep gaps stay blank and sampling ends automatically. After closing or restarting, begin a fresh run.
4. Choose View report to open `week.html`, switch languages or print to PDF. The report and `samples.csv` are in a separate folder under `%LOCALAPPDATA%\VPS Field Guide`. Click Stop to finish early. [Jump to interpretation](#read-week).

## macOS, Linux or Python terminal

1. On your usual computer, install [Python 3.9 or later](https://www.python.org/downloads/). [Download the tools](https://zhangshixing0.github.io/vps-field-guide/field-tools.zip) and extract them. Alternatively, put the repository's `tools/week_watch.py` and `tools/field_probe.py` in the same folder. Open a terminal there.
2. Run the command below. On Windows you can replace `python3` with `py -3`. Enter your own **IPv4@open TCP port** locally, replacing the example `192.0.2.1@443`. No passwords. This check cannot validate UDP-only services.
3. Press Enter twice to skip controls, or supply your router's IPv4 and another authorized host that usually answers Ping. Check whether a proxy or TUN intercepts your operating system's route. Start a new run after changing networks or endpoints.

```sh
python3 week_watch.py --once
```

Open the printed `my-report-week-…/week.html` path. TCP failed 0/1 means that one connection succeeded. On failure, confirm the service and port. A dash means no usable result. Check that the system ping command works.

<!-- /interactive -->

## One day or seven?

**Start with one evening.** Every five minutes works for trends. Use one-minute checks for intermittent stalls, though a very short outage can still slip through. Run seven days to compare weekdays with the weekend.

If a video stalls at 8:15 pm, note the time and network. Later, look at nearby samples in the report. Sleep gaps tell you when the computer missed checks. Leave those periods ungraded.

<details>
<summary>Sampling intervals, traffic estimates and command options</summary>

Try a weekday evening on the same device and network. For intermittent stalls, replace 1 below with 7. Each round sends one Ping and opens one TCP connection to your VPS, plus up to two control Pings. No server login or speed downloads.

```sh
python3 week_watch.py --days 1
```

- The computer's clock defines afternoon (14–17), evening (19–23) and all other hours. End times are exclusive. Add `--beijing` for UTC+8. Keep the same time zone throughout the run.
- One round per minute gives 10,080 rounds in seven days. Assuming 0.5–1.5 KB per round on the VPS, expect roughly 5–15 MB. Retries and billing can vary. Use `--interval 5` for broader trends at the cost of missing short stalls.
- Close the browser if you like. **Keep the terminal open.** Sleep gaps are skipped on wake. Ctrl+C saves and stops. Closing the process or shutting down interrupts the run. Start a new one after restarting. No background service is installed.
- Keep `week.html` and `samples.jsonl` private. Check the update time and terminal status. The files omit target addresses, but times and results may still identify a session. This report is separate from the acceptance page's `measurements.json`.

</details>

<a id="read-week"></a>

## When the connection stalls

An awake computer without network access can record failed checks. Mark those times before attributing failures to the VPS.

| Same-time observation | Next step |
| --- | --- |
| Router also misses replies | Verify that it usually replies. Try Ethernet or move closer. Leave sleep gaps unmeasured. |
| Both controls reply, the VPS misses Ping | Compare TCP and real browsing. Repeat on the same phone over cellular. This alone cannot identify a responsible carrier. |
| TCP succeeds but feels slow | Check connects over one second, P95 for successes, and failures. Compare browsing at that time, server load and any upstream exit. |

**Our QQG case.** In an initial two-hour window we had 119 complete comparisons and one gap. Ping missed 12 replies. All 119 TCP connections succeeded, eight taking over one second. Separate web checks passed eight times on each path. Keeping every fifth result with each possible starting offset caught between zero and three slow connects. This short window cannot predict the week.

Record time, app, network and recovery. [Compare browser and terminal](global-ip-leak.en.md#terminal) and add mobile, browsing and failover evidence to the [worksheet](../templates/acceptance.en.md). Review real failures, coverage, renewal price and remaining checks before the refund deadline.

### Do both evenings cover the slowdown?

Suppose Monday’s run covered 8–10 pm, but you closed the lid at 8:15 pm on Tuesday. Only the first 15 minutes overlap. If trouble usually starts at 9 pm, Tuesday tells you nothing about that hour. Cover that window next time.

## When to consider Komari

A single host can start without a panel. For multiple servers or CPU, memory and bandwidth history while your computer is off, see the [Komari monitoring and alert checks](komari.en.md). Server observations cannot fill gaps on your home Wi-Fi. If the panel shares the host, a full outage can also stop alerts.

Check headroom, retention, monitoring permissions and backups. Prefer private access for a status dashboard. Disable unnecessary remote commands and terminal features. Keep agent tokens private. Test alert delivery and recovery. Review ongoing needs after a week. Update failure and missing-data windows whenever the sampling interval changes.
