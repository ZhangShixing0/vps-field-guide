# Generate your VPS acceptance report

Failures take priority over conflicts, missing evidence and review flags. Clear all before a pass. Export partial reports anytime. Without a server snapshot the assessment stays incomplete. Results apply only to this network and time.

Worried about evening stalls after setup? [Try first-week checks](week.en.md) on the same device. Open the separate weekly report on your computer.

## Share a line check

Import the server’s `measurements.json`, open “Preview image” and choose “Save redacted PNG”. Compare successful TCP connections with known outcomes in each period. Unknown results appear separately. A dash means no samples. One perfect period cannot verify the whole setup.

Your browser draws the totals, verdict, next step and guide URL locally. The image omits names, addresses, ports, cities, timestamps and raw logs. Keep the Markdown report and JSON project private.

## What needs a separate test

The probe summarizes Ping, TCP and optional HTTPS exit comparisons. Check time windows, network and target labels. Save failures and retests separately.

Console recovery, real apps, DNS, WebRTC, IPv6, takeover and return need independent evidence. This page cannot inspect SSH or contact your server. Export and clear old records before switching hosts.

[Verification](acceptance.en.md) · [Failover drill](failover-test.en.md) · [Detailed worksheet](../templates/acceptance.en.md)

<a id="server"></a>
## Optional Ubuntu server snapshot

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
