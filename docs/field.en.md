# Two practical drills for a new VPS

These examples use Ubuntu 24.04. If you haven’t signed in yet, [start here](unbox.en.md). To check for evening slowdowns, [schedule a test](measure.en.md?scope=host).

<a id="access"></a>
## Keep access while changing SSH authentication

For example, “Enter passphrase for key” unlocks your local private key. If you still need the server account password, keep the working session. Check [where the public and private keys belong](https://ubuntu.com/server/docs/how-to/security/openssh-server/).

<details>
<summary>Show the second-session checks</summary>

[Community prompt from @cc6pazpo](https://x.com/cc6pazpo/status/2127285477614977477). Start with recovery. Sign in again through the provider console, keep the current SSH session open and test restoring an encrypted copy of your key and profiles. Store the recovery password separately.

### Inspect the server

Run each line separately. Stop on errors and check permissions. Socket activation can affect which units are active.

```sh
id
sudo sshd -t
sudo sshd -T | grep -E '^(port|permitrootlogin|pubkeyauthentication|passwordauthentication|kbdinteractiveauthentication|authenticationmethods) '
systemctl is-active ssh.service ssh.socket
sudo ss -lntup
sudo ufw status verbose
```

On QQG the public key was already present but public key authentication was off. Check the effective policy before copying the key again.

### Open an independent session

Verify the host fingerprint through the trusted console. Install only the public key for the intended administrator. Replace all placeholders and run this on your computer for a key-only policy. Preserve any required second factor.

```sh
ssh -S none -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -i KEY_PATH -p PORT USER@HOST
```

If your Windows client lacks multiplexing support, omit `-S none` and ensure a fresh connection. A local key passphrase prompt is normal. Verify identity with `id` and administrative access with `sudo -v`.

Back up the configuration. Included snippets may take precedence over later values. For conditional rules, check the intended connection explicitly.

```sh
sudo sshd -T -C user=USER,host=CLIENT_NAME,addr=CLIENT_IP,laddr=SERVER_IP,lport=PORT
```

For key-only access, verify public keys are enabled and both password and keyboard-interactive paths are disabled as intended. Check root policy separately. Keep console recovery available. Validate syntax again before applying changes. If only authentication changed and the running service supports reload, use `sudo systemctl reload ssh.service`. Handle port changes separately. Repeat the independent login and privilege test before closing the old session. If it fails, restore the saved configuration through that session or console, validate, reload and retest.

### Check public exposure

- Compare successful and failed logins with expected activity. Preserve unfamiliar records. Empty logs prove little.
- Match cloud rules and host rules against listeners for both address families and transports. Check published Docker ports separately. From another network test only your own endpoints. Windows `Test-NetConnection HOST -Port PORT` checks TCP. Exercise UDP with the real client.
- Plan security updates and any reboot. Retest access and exits afterwards. Check log rotation, debug settings and exposed admin panels. Rotate published secrets even if you later add an ignore rule.

References include [Ubuntu OpenSSH](https://ubuntu.com/server/docs/how-to/security/openssh-server/), [automatic updates](https://documentation.ubuntu.com/server/how-to/software/automatic-updates/) and [Docker firewall behavior](https://docs.docker.com/engine/network/packet-filtering-firewalls/).

</details>

<a id="backup"></a>
## Compare normal traffic, peak hours and outages

Two connections on one VPS can cover some individual connection failures. Both stop when that VPS loses power. Decide which outage you care about first.

<details>
<summary>Show the comparison and backup checks</summary>

[Community prompt from @JustLikeBit](https://x.com/JustLikeBit/status/2130189634915164359). Start by selecting each candidate manually on desktop and mobile. Try two authorized HTTPS targets. Record actual route, exit and failures. Keep certificate and identity checks enabled. Verify clocks and target compatibility.

1. Require a successful handshake and request before comparing speed. For UDP failures use the [packet checklist](hysteria-timeout.en.md).
2. Hold device, network, destination and upstream constant. Note unavoidable differences. Repeat during quiet and busy hours across several days.
3. Alternate A, B, B, A. Collect at least five fresh requests per route per period. Compare successful median and slowest times, count failures separately and use the same permitted file for throughput within quota.
4. Test browser sessions, long connections and shared upstream failures separately.

For a local HTTP or mixed proxy on Windows, substitute its actual port and a trusted reflector. The service sees your source address.

```powershell
curl.exe --proxy http://127.0.0.1:17890 --noproxy invalid.example --max-time 12 -sS -f -w "\nHTTP=%{http_code} TTFB=%{time_starttransfer}s TOTAL=%{time_total}s\n" https://api.ipify.org/
"exit=$LASTEXITCODE"
```

Start a new process each time. The reserved exception overrides ambient bypass settings. Verify the response body and selected route. This 12-second request budget is too short to measure an entire recovery.

On QQG, one two-minute mobile retry showed no matching inbound UDP packets at the observed interface. The loss location remains unknown. REALITY and Trojan worked in that environment. Separate drills took about 1.5 seconds on fast failure and 17.265 seconds on silent TLS. See the [failover procedure](failover-test.en.md).

A second process can cover a process failure. A host outage requires an independent host. For a shared exit outage, decide whether to stop or switch to another approved exit. Test with isolated, non-sensitive traffic and restore the profile afterwards. Compare another device and another access network before blaming the server.

[Cloudflare proxying](https://developers.cloudflare.com/dns/proxy-status/) has [protocol and port limits](https://developers.cloudflare.com/fundamentals/reference/network-ports/). Check origin certificates for [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/). Preserve management access. DNS changes cannot erase historical disclosures or run an offline origin.

</details>

<a id="record"></a>
## Record the outcome

For example, “Wednesday evening, nine successes and one timeout on the primary, ten successes on the backup.” That compares the two entries that evening. To time automatic switching, run a [separate drill](failover-test.en.md).

<details>
<summary>Compare quiet and busy hours on a worksheet</summary>

| Period and network | Route | Successes / attempts | Successful time to first byte, median / slowest |
| --- | --- | --- | --- |
| Quiet | A | | |
| Quiet | B | | |
| Peak | A | | |
| Peak | B | | |

Add the time zone, destination, failure type and whether the exit matched.

</details>

Use the [worksheet](../templates/acceptance.en.md) for console recovery, key login, privileges, ports, failback, old connections and upstream outages. Mark untested items and redact identifiers before sharing.
