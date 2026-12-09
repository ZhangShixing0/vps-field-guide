# Generate your VPS acceptance report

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
