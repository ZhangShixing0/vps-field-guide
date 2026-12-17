# Generate your VPS acceptance report

## When can I save?

**Save at any time.** If you only tried your office computer, record that first. Add your phone at home. Even when a page loads, the assessment stays incomplete without the server snapshot.

Start with failed checks, then resolve conflicting results, then fill gaps. For example, if you selected WireGuard but checked only a TCP port, you still need to verify the UDP connection.

### Why can the report still be incomplete?

Suppose the computer works on home Wi-Fi and the phone fails on mobile data. Keep the computer result and [investigate the phone](faq.en.md#connect). If you never tried the phone, leave that result open. Recording a failure there would send you looking for a problem you haven’t seen.

## Read the report and decide what to do

1. On Windows choose View report after a test, or open `report.html` in the results folder. Shopping results use A to F in entry order. First-week history lives in a separate `week.html`.
2. After purchase, choose My VPS and test again. Import only `measurements.json`, then check browsing, exit and recovery yourself. Keep `private-session.json` on your PC for resuming tests. It contains addresses.
3. Choose Download report · HTML. Open it to see the verdict and next action. Expand the details for individual rounds. Switch languages or print to PDF on desktop. Save Markdown separately for an assistant.

The HTML file works offline with JavaScript enabled. Keep it private because it includes test times and ports.
![Sample offline report showing the verdict, suggested checks and connection rates by time of day.](figures/report.en.png)

**Demo data.** The evening test succeeded 24 times out of 30 (80%). Repeat it at the same time while opening a familiar website. Six failed TCP connections alone cannot tell you where the problem is.

<details>
<summary>Sharing a connection summary safely</summary>


Import the server’s `measurements.json`, open “Preview image” and choose “Save redacted PNG”. Compare successful TCP connections with known outcomes in each period. Unknown results appear separately. A dash means no samples. One perfect period cannot verify the whole setup.

Your browser draws the totals, verdict, next step and guide URL locally. The image omits names, addresses, ports, cities, timestamps and raw logs. Keep the Markdown report and JSON project private.

</details>

## What needs a separate test

The probe summarizes Ping, TCP and optional HTTPS exit comparisons. Check time windows, network and target labels. Save failures and retests separately.

Console recovery, real apps, DNS, WebRTC, IPv6, takeover and return need independent evidence. This page cannot inspect SSH or contact your server. Export and clear old records before switching hosts.

[Verification](acceptance.en.md) · [Failover drill](failover-test.en.md) · [Detailed worksheet](../templates/acceptance.en.md)

<details id="server">
<summary>Optional · How to get server.json from Ubuntu</summary>


Extract the kit and review server_check.py. It reports time, SSH validation, three authentication defaults, non-loopback listening ports and the Ubuntu reboot marker. Missing permissions or tools can leave checks unknown. Review times and ports before sharing.

From the extracted folder on **your computer**, substitute USER and HOST or use a verified SSH alias for a custom port. Choose an unused remote filename and preserve existing reports.

```sh
scp server_check.py USER@HOST:~/server_check.py
ssh USER@HOST
```

On **the VPS**, inspect the file before execution. Administrator privileges are optional and needed here for SSH checks.

```sh
sudo python3 -I ~/server_check.py
```

Save the complete JSON output as UTF-8 server.json on your computer and import it above. Omit sudo to leave SSH unknown. The script changes no service, SSH setting or firewall. Investigate validation errors before changes. Defaults cannot prove a particular login works. An absent reboot marker cannot establish patch status.


### Save directly on your computer

After copying and reviewing the script, if your account already has sufficient rights, run this in your local terminal. Use a fresh filename. Check that the file contains only JSON. On Windows use PowerShell 7 for UTF-8 or save the output manually as UTF-8. Never share login details.

```sh
ssh USER@HOST "python3 -I ~/server_check.py" > server.json
```

</details>

## Why are there separate results?

Verify device use with real requests, recovery in a fresh session and time coverage with scheduled TCP checks. WireGuard also requires its UDP listener, recent handshake, traffic and intended routes. Test mobile data separately if you need it away from home. Read the first-week `week.html` separately. Import the scheduled `measurements.json` here.
