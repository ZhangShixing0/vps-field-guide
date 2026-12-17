# Your first VPS, from purchase to a tested connection

[简体中文](beginner-walkthrough.md) · **[English](beginner-walkthrough.en.md)** · [Home](../README.en.md)

[FAQ](faq.en.md) · [Hysteria 2 timeout](hysteria-timeout.en.md) · [Browser leaks](global-ip-leak.en.md) · [Failover drill](failover-test.en.md)

Start with one device and a copy of the [test sheet](../templates/acceptance.en.md). Record time, access network, client and outcome for each run. The same profile can behave differently on home Wi-Fi and mobile data.

[1. Choose and test](#buy) → [2. Sign in and retest](#access) → [3. Set up](#build) → [4. Verify](#verify) → [5. Monitor if needed](#monitor)

More help · [Diagnose](#diagnose) · [Fail over](#backup) · [Recover](#recover)

<a id="buy"></a>
## 1. Choose a VPS and test the route

A VPS is a computer you rent and operate remotely. The provider gives you a sign-in. You still need to choose how your phone or laptop will connect. Start with a single goal. [Compare plans](buy.en.md) or [sign in to a new server](unbox.en.md).

Write down a concrete goal, such as “Both my Android browser on mobile data and my Windows browser on home Wi-Fi should exit through the VPS.” If you only need access to a NAS, consider a private network with a subnet route. Restrict which home devices the VPS may reach. Routing public browsing through home also requires an exit node. [Tailscale exit nodes](https://tailscale.com/docs/features/exit-nodes)

| Before ordering | What to find out |
| --- | --- |
| Billing | Check renewal, reset date, inbound and outbound accounting, overages and refund traffic limits. |
| Recovery and addressing | Confirm console access, permitted use and whether you get public IPv4, IPv6 only or mapped ports. |
| Path | Compare the reviewer's city, carrier, time and transport with yours. Try a test address at busy hours and repeat on your assigned instance. |

A [QQG review](https://x.com/gwvpsceping/status/2128883815573852547) measured TCP latency in three cities. Our Hysteria 2 trial needed UDP. On RackNerd, a phone on mobile data could connect when a laptop on Wi-Fi could not. Keep unknowns on your test sheet.

If the provider offers an authorized test address for the exact plan, [compare a quiet period with a busy evening](measure.en.md?scope=buy) from your usual network. If there is no test address, leave performance unknown and check the refund policy before paying. Keep these results separate from tests of the delivered server.

<a id="access"></a>
## 2. Sign in and check the server

**Provider console.** Find the server account, SSH port and address. Log out of VNC or the serial console and log back in. Record the SHA256 host fingerprint from this trusted console. If the file is missing, inspect the configured HostKey paths and compare like algorithms.

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

**Windows PowerShell.** Enter your own panel values. Give the private key a passphrase. If the filename already exists, choose a fresh name and keep using it below. Verify the ED25519 host fingerprint against the console before accepting it. Only the short fingerprint command needs the web console.

```powershell
$VpsAddress = Read-Host 'Public VPS address or hostname'
$VpsUser = Read-Host 'SSH user from the provider'
$VpsPort = [int](Read-Host 'SSH port')
$VpsKey = "$env:USERPROFILE\.ssh\my-first-vps"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.ssh" | Out-Null
ssh-keygen -t ed25519 -f $VpsKey
ssh -p $VpsPort -o HostKeyAlgorithms=ssh-ed25519 "$VpsUser@$VpsAddress"
```

Keep this session open. In a second local PowerShell window set the same four variables again. Reuse the key. If the panel can add keys to the running instance, add the output of `Get-Content "$VpsKey.pub"` to the same account. Otherwise use the first SSH session to run `mkdir -p ~/.ssh && chmod 700 ~/.ssh && nano ~/.ssh/authorized_keys`. Append the full **public** key on its own line, preserving existing keys. Save and run `chmod 600 ~/.ssh/authorized_keys`. From the second PowerShell window test key-only login.

```powershell
ssh -p $VpsPort -i $VpsKey -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -o PasswordAuthentication=no -o KbdInteractiveAuthentication=no "$VpsUser@$VpsAddress"
```

**Pass** when both the console and the second session reach the intended account. Encrypt a backup of your private key and trial-decrypt it. Record the old SSH settings before tightening access. Check for `PubkeyAuthentication yes`, `PasswordAuthentication no` and `KbdInteractiveAuthentication no`. Many OpenSSH settings take the first value read, so inspect included files too. Run `sudo sshd -t` for syntax and `sudo sshd -T` for effective values. With Match rules, include the actual connection conditions via `-C`. Reload the Ubuntu SSH service only after checks pass, then test a third session. Keep the original session for recovery and restore the previous settings from the console if needed. Install security updates and schedule any restart when recovery access is available. [Ubuntu OpenSSH](https://ubuntu.com/server/docs/how-to/security/openssh-server/)

<a id="measure"></a>
### Retest the server you received

Use your usual network and the server you received. Open [scheduled tests](measure.en.md?scope=host) and use a known open TCP port on the delivered server. Only test your own machine or a target the provider has authorized.

- **Try once.** If it fails, check the address, port and current network before scheduling more attempts.
- **Pick two times.** Try a quiet time and your busiest evening hour on the same computer and network. Check your time zone and refund deadline. Keep the computer awake. Leave missed periods blank.
- **Read the results.** Record attempts, unsuccessful connections and connection times for each period. You can connect a device while you wait for the evening test. Finish your checks when you have the results.

Keep any pre-sale test address separate. A successful TCP connection checks this port only. Verify actual browsing and the VPN separately.

<a id="build"></a>
## 3. Set up your VPN

For a system tunnel with UDP access, follow the [pinned WireGuard route](first-vps.en.md). If you already have a working node, save the profile and [measure it first](#verify). The example below gives FlClash users a single TCP exit with Trojan over TLS. Pinning the leaf certificate means updating each device when the certificate changes.

![Match the server port, password and leaf certificate to their client settings. Keep the private key on the server.](figures/setup.en.svg)

### Install on a fresh Ubuntu 24.04 server

This example assumes sudo and a dedicated public IPv4. Check `sudo ss -lntup` first. If TCP 443 is occupied, choose a free reachable TCP port and update the listener, both firewalls and client. With port mapping, check the provider's external port too.

Keep management access open and restrict public ingress until your own configuration is ready. Follow the Debian APT instructions to add the signed repository and install stable sing-box. Check `sing-box version` and `openssl version`. Install the Ubuntu openssl package if needed. Confirm with `systemctl cat sing-box` that the service runs as `sing-box` and reads `/etc/sing-box`. [Official packages](https://sing-box.sagernet.org/installation/package-manager/) · [Service definition](https://github.com/SagerNet/sing-box/blob/v1.14.4/release/config/sing-box.service)

### Generate a private certificate and password

In SSH run `sudo -i` for a root shell. Check that the filenames below are unused. The test name labels the certificate. The client dials the public IP, so the example needs no domain registration.

```bash
install -d -m 0750 -o root -g sing-box /etc/sing-box/tls
cd /etc/sing-box/tls
umask 077
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -sha256 \
  -subj '/CN=vpn.example.test' -addext 'subjectAltName=DNS:vpn.example.test' \
  -addext 'basicConstraints=critical,CA:FALSE' -keyout server.key -out server.crt
chgrp sing-box server.key server.crt
chmod 0640 server.key server.crt
openssl x509 -in server.crt -noout -fingerprint -sha256 -enddate
openssl rand -hex 32
```

Save the SHA-256 certificate fingerprint, expiration and final random password in your password manager. Use the hex after the equals sign and remove colons. Mihomo checks the exact leaf when pinned this way. Distribute the new fingerprint securely on renewal even if the name stays the same. Keep the private key on the server and in the encrypted recovery copy. [Mihomo TLS verification](https://wiki.metacubex.one/config/proxies/tls/)

### Configure the server

Still in the root shell, save any original file with `cp -p /etc/sing-box/config.json /root/sing-box.before-first-node.json`. Open `nano /etc/sing-box/config.json`, replace the contents below with your password filled in, then use Ctrl+O, Enter and Ctrl+X. Keep backups outside the service configuration directory. Check which other JSON files it will load.

```json
{
  "inbounds": [{
    "type": "trojan",
    "listen": "0.0.0.0",
    "listen_port": 443,
    "users": [{"password": "REPLACE_WITH_RANDOM_PASSWORD"}],
    "tls": {
      "enabled": true,
      "certificate_path": "/etc/sing-box/tls/server.crt",
      "key_path": "/etc/sing-box/tls/server.key"
    }
  }],
  "outbounds": [{"type": "direct"}]
}
```

```bash
chown root:sing-box /etc/sing-box/config.json
chmod 0640 /etc/sing-box/config.json
sing-box check -C /etc/sing-box
```

After validation succeeds, run `systemctl enable --now sing-box` and `systemctl restart sing-box` so an already running service reads the file. Check `systemctl is-active sing-box` and `ss -lntp` for the active listener owned by sing-box. On failure inspect `journalctl -u sing-box -n 30 --no-pager` for syntax, port conflicts and key permissions. Open the chosen TCP port in the provider firewall. With UFW already active the example uses `ufw allow 443/tcp`. Preserve SSH access. Leave the root shell with `exit`. [Inbound reference](https://sing-box.sagernet.org/configuration/inbound/trojan/)

### Import on the device

Save this as a private `first-vps.yaml`. Replace the address, password and fingerprint. Import a new profile, select it, start FlClash, use rule mode and select **MyVPS**. Enable the system proxy on Windows or accept the local VPN prompt on Android. Transfer the file privately because it contains a password.

```yaml
mode: rule
proxies:
  - name: MyVPS
    type: trojan
    server: "REPLACE_WITH_VPS_IPV4"
    port: 443
    password: "REPLACE_WITH_RANDOM_PASSWORD"
    sni: vpn.example.test
    fingerprint: "REPLACE_WITH_CERT_SHA256"
    skip-cert-verify: false
proxy-groups:
  - name: Manual
    type: select
    proxies: [MyVPS]
rules:
  - MATCH,Manual
```

**Pass** when a fresh browser request appears on MyVPS and both reflectors below show the expected exit. In a disposable copy change one fingerprint digit and start a new request. It should fail. Restore the good profile and repeat. If the bad pin still appears to work, check for direct traffic, a reused connection or a different active profile. [Client fields](https://wiki.metacubex.one/config/proxies/trojan/)

<a id="verify"></a>
## 4. Verify the connection

1. Open [ipify](https://api.ipify.org/) and [Cloudflare trace](https://www.cloudflare.com/cdn-cgi/trace) in a fresh browser session. Compare both replies (the `ip=` line on Cloudflare) to the intended exit. Test IPv4 and IPv6 separately where available, including on an IPv4-only proxy.
2. For a Windows HTTP or mixed proxy, find the local listening port and run `py -3 tools/check_exit.py --proxy-port 7890 --verify` from the unpacked project. Substitute the port. Use `python` for `py -3` if that launches Python 3.9+. The hidden prompt requests the expected IP. Compare the outcome with the ordinary browser and check the system proxy, TUN, rules and browser settings if they differ.
3. Repeat [DNS](https://browserleaks.com/dns) and [WebRTC](https://browserleaks.com/webrtc) twice. Record every recursive resolver seen by the authoritative probe and each public ICE candidate. Resolvers may differ from the web exit. Mark empty results inconclusive. Investigate unexpected local public addresses.
4. Keep the phone, node and destination fixed. Test Wi-Fi, then turn Wi-Fi off and use mobile data. Leave the work laptop connected. Compare two devices on one network separately.
5. Repeat the same page or fixed-size download at quiet and busy hours. Track failures, time to first response and throughput against your own acceptable delay. A green latency probe covers only its own target.

On QQG one lookup followed a domestic DIRECT rule. Find a fresh request for the domain in FlClash and read the actual rule and final node. Test each phone separately. [Before and after](cases.en.md#browser)

Save what you actually checked in [your report](report.en.md). Back up keys and profiles privately and [check that you can recover](#recover). You can stop here if the connection meets your needs.

<a id="monitor"></a>
## 5. Set up monitoring

**Optional.** If you want to know whether the connection slows down after work, [record a few evenings](week.en.md). For a live view, open [Field Monitor](monitor.en.md) and check that the first real sample has a current timestamp. An example chart and an empty period tell you nothing about the health of your connection.

If you need checks to continue with your computer off, consider [server-side monitoring and alerts](komari.en.md). Test one notification before relying on it. To detect a complete server outage, run the check from another machine.

<a id="diagnose"></a>
## Also useful · Narrow down a timeout

![Use the same device and target on two networks. Check arrivals before TLS and the application exit.](figures/timeout.en.svg)

- **Only UDP fails.** Check listener and port. Match the phone retry to arrivals on the public interface. QQG counted zero inbound packets during one two-minute mobile retry. Inspect the sender and path first. When traffic arrives, use the error to distinguish authentication, TLS and transport. [Hysteria troubleshooting](https://v2.hysteria.network/docs/advanced/Troubleshooting/)
- **After an address change.** Check endpoint, cache, direct route and certificate. Compare minimal and full profiles on the same phone and network. RackNerd once replied to repeated TCP handshakes that the laptop never finished. The cause remains unknown. [Migration notes](cases.en.md#racknerd)
- **Only one port fails.** Match the listener, cloud firewall, host firewall and client transport. On QQG the same TLS service worked over TCP 80 after 8443 failed. That result applies to the measured path. [Port comparison](cases.en.md#udp)

<a id="backup"></a>
## Also useful · Choose the failure you need to survive

A second tested entry can cover a single port or protocol failure. The QQG REALITY and Trojan pair still shares a host and public IP. For whole-host outages consider another provider, site and access path, with the extra bill and maintenance. A required upstream can still fail for both. Decide whether losing it should stop traffic or allow a different exit. Verify the final address separately from any residential claim. [Upstream checks](cases.en.md#isp)

If both nodes already work manually and a short outage is tolerable, try restart and recovery first. Two manual successes cannot tell you how often both will fail together.

In a disposable copy keep both working proxy entries. Replace the group and rule sections with the snippet below, substituting your real node names. Check the probe URL through each node first. In global mode also select this group under GLOBAL. The interval is 30 seconds and the individual timeout is 5,000 milliseconds. Measure actual recovery separately. [Mihomo fallback](https://wiki.metacubex.one/config/proxy-groups/fallback/)

```yaml
proxy-groups:
  - name: Auto
    type: fallback
    proxies: [Primary, Backup]
    url: https://www.gstatic.com/generate_204
    interval: 30
    timeout: 5000
    lazy: false
rules:
  - MATCH,Auto
```

On an isolated client interrupt only the primary. Time the first successful new HTTPS request via backup. Restore the primary, wait for health checks and record the first new success via primary. Confirm the node in the connection log if both exits look identical. If possible repeat with TCP established and TLS unresponsive. Mark skipped scenarios untested. QQG took about 1.5 seconds in two immediate failures and 17.3 seconds in one stall. Test active calls and downloads separately. [Raw results](../README.en.md)

If direct fallback is unacceptable, use a spare device to query a reflector before, during and after restarting the proxy client itself. Record intended exit, local exit or request failure. Mark a missed window untested. This scenario comes from an [OpenClash user's report](https://x.com/dasungta_zhang/status/2126330475342123232). The historical FlClash timings cover a different failure.

<a id="recover"></a>
## Also useful · Recover on another device

Keep an encrypted copy off the VPS of the SSH keys, server and client configurations, certificate, private key, ports and client versions. Store the recovery method and passphrase separately where you can recover them. Set renewal and certificate reminders.

Decrypt into an empty directory. Check the last working change, such as the port or fingerprint. Import a restored copy and reach both reflectors without relying on the old profile. For critical use, monitor an authorized HTTPS target from another network. Host uptime, listener reachability and successful proxy traffic are separate checks. [Stale backup incident](https://x.com/dbonneville/status/2114407177641476495)

Finish the [test sheet](../templates/acceptance.en.md). Keep addresses, keys, passwords, QR codes, private screenshots and subscription URLs out of public reports.

The example was tested on Windows loopback with sing-box 1.14.4 and Mihomo 1.19.32. Correct credentials fetched a test page, a bad pin and a bad password failed separately, and restoration succeeded. With a local health target new requests also succeeded on backup, recovered primary and backup again. Verify Ubuntu service startup, public firewalls and real network behavior on your own instance. [Field evidence](cases.en.md) · [45 annotated posts](x-reading-list.en.md)
