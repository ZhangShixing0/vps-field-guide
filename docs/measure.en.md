# Compare providers and schedule peak-hour tests

This test measures **how often a connection opens and how long it takes**. To check a plan’s advertised download speed, use a permitted download separately.

<!-- interactive:measure -->

## First run

1. Get permitted targets and open ports for the same region and route as each candidate. Record renewal cost, quota rules and refund deadline. Leave unavailable evidence unknown.
2. Use your usual network. Note city, carrier, Wi-Fi or Ethernet, time zone and active tunnels. Verify the route before calling it direct. Preserve working connections.
3. Install [Python](https://www.python.org/downloads/). Extract the kit. On Windows right-click inside the folder, open a terminal and check `py --version`. Substitute `python` if needed. On macOS or Linux use `python3` in that folder. Test mobile data separately.
4. Try a short run first. At the prompt replace `a.example@443 b.example@8443` with permitted endpoints. Keep the A/B mapping privately in input order. Never enter a subscription or password.

```sh
python3 field_probe.py --scope buy --count 3
python3 field_probe.py --scope buy --at 11:00,16:00,20:30 --days 2 --count 30
```

Already bought a VPS? Use the following commands instead. Enter only one authorized endpoint on the delivered host. Try once, then schedule if the computer can stay awake.

```sh
python3 field_probe.py --scope host --count 3
python3 field_probe.py --scope host --at 11:00,16:00,20:30 --days 2 --count 30
```

<!-- /interactive -->

## Try a short run before scheduling

Use the provider’s approved test address and port before buying. After delivery, use a port you have already reached on your VPS. If every attempt fails, check the target before waiting until tonight. Note any active VPN or proxy so you can tell whether the path was direct.

## Schedule

The examples sample quiet, afternoon and evening periods in the computer's local time. Adjust to your actual busy hours. Each slot begins at its next occurrence and repeats on local calendar days. Add 16:15, 16:30 and 16:45 for a longer afternoon comparison. Check refund deadlines and keep the same time zone.

The terminal waits between windows. You may close the web page. Keep the computer awake, online and the terminal open. No background service is installed. Restart the command after closing or rebooting. Windows more than five minutes late are marked missed. Unattempted windows stay pending. Ctrl+C stops the run and retains completed windows only.

## Should I worry about one failed attempt in 30?

Start with **successful TCP connections**. At 29/30 one attempt failed. One more failure would move the rate by about 3.3 percentage points. Try another evening before switching providers.

Suppose two afternoons both show 30/30 and two evenings show 24/30 with slow browsing. Check the port, then try Ethernet or another network. If only Ping is silent and pages load normally, keep the plan on your shortlist.

This tool needs at least 30 known TCP outcomes per window for ranking and complete checks. A good round cannot guarantee future performance. P95 shows what a slower successful connection feels like.

<details>
<summary>How to read Ping, TCP and P95</summary>

Each target gets roughly one Ping and one TCP attempt per second. Slow probes extend the interval. Each window uses one resolved address. Use an authorized numeric address to hold it constant. IPv6 supports TCP only here. Missing ping, permissions or unrecognized output can leave ICMP unknown.

| Observation | Next check |
| --- | --- |
| ICMP silence but stable TCP and browsing | Check application performance and possible ICMP filtering |
| Both degrade | Compare local access, ports, other targets and another day |
| TCP failures | Verify the port is open. Refusals and timeouts both count. This rate cannot measure raw path loss |
| Intermittent stalls | Compare successful P95 and failures across repeated windows. One miss in 30 is about 3.3% |

</details>

## Repeat after delivery

Test the purchased host in the same windows before the refund deadline. Add handshakes, mobile browsing and a permitted peak-hour download. Each run creates a separate my-report folder containing report.md and measurements.json. Keep pre-purchase and actual-host results separately.

<details>
<summary>Optional exit check through an existing local proxy</summary>

Optional `--verify-exit 7890` uses the actual local HTTP or mixed port once at startup. ipify and Cloudflare see the proxy exit. Enter the expected address privately. Ping and TCP still follow OS routing. Check browser, DNS, WebRTC and UDP separately. Files omit host and exit addresses. Review timestamps, ports and results before sharing.

</details>
