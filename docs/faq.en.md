# Self-hosted VPN on a VPS: troubleshooting FAQ

[简体中文](faq.md) · **[English](faq.en.md)**

[Home](../README.en.md) · [Test sheet](../templates/acceptance.en.md)

Start with the symptom. Keep one known working path, change one variable, repeat the same request and record what remains unknown. The linked guides distinguish our observations from suggestions and community reports.

[Buying and handover](#buy) · [Access and recovery](#access) · [Connectivity and timeouts](#connect) · [Egress and privacy](#privacy) · [Failover and performance](#backup) · [Maintenance and help](#maintain)

- [Hysteria 2 timeout: where did the connection stop?](hysteria-timeout.en.md)
- [Why does FlClash Global mode still show my public IP?](global-ip-leak.en.md)
- [How to test VPN failover and failback](failover-test.en.md)

<a id="buy"></a>
## Buying and handover

[Detailed steps](beginner-walkthrough.en.md#buy)

### 1. Which route should I buy?

Try home broadband and mobile data if you use both. If you normally connect after dinner, a daytime review leaves your busiest hour untested.

### 2. Is one core and 1 GB enough?

We tested two entries on a 1 GB host. For personal browsing, start with one. If the system repeatedly stops services when memory runs out, check which process uses the most. RAM alone cannot predict speed or user capacity.

### 3. How many protocols first?

Get one connection working, load a familiar page and reconnect. Another protocol on the same machine also stops if that machine goes offline. Pick a backup for a specific failure.

### 4. What comes first?

Retest console login, verify the host fingerprint and note OS and ports. Schedule security updates and any restart, then verify access again.

<a id="access"></a>
## Access and recovery

[Detailed steps](beginner-walkthrough.en.md#access)

### 5. Console pasted commands as one line?

A message like `077mkdir: command not found` can mean two lines ran together. Check what already ran and move to your own terminal before trying the remaining steps one line at a time.

### 6. Why does SSH still ask for a password?

Read the prompt. `Enter passphrase for key` unlocks the key on your computer. `user@host’s password` asks for the server account password. The latter leaves key-only access unverified.

### 7. When can I disable password login?

Keep your working session. Sign back in through the provider console and verify key access and privileges in another terminal. Back up the settings, check the syntax and test a new session after applying changes. Keep required second factors.

### 8. What survives a laptop change?

Encrypt keys, profiles, certificate material, recovery notes and panel recovery codes. Store the passphrase separately and test a restore into a fresh directory.

<a id="connect"></a>
## Connectivity and timeouts

[Detailed steps](hysteria-timeout.en.md)

### 9. Only Hysteria 2 times out?

Select it manually and load real pages. Change networks on the same phone while observing the UDP port on the server.

### 10. Phone works, laptop fails?

Compare devices on one Wi-Fi network using the same service. Use a separate WireGuard key and profile per device. Then change the phone network. Two variables changed together in the RackNerd case.

### 11. Do all timeouts mean an IP block?

Too early to tell. Check the expiry date, remaining data and server power first. Then try the same page on one phone over Wi-Fi and mobile data.

### 12. Why does migration still fail?

If the computer works but the phone keeps calling the old address, check the active phone profile after refreshing its subscription. For a hostname, verify it points to the new address. Keep certificate checks on.

<a id="privacy"></a>
## Egress and privacy

[Detailed steps](global-ip-leak.en.md)

### 13. Local IP in Global mode?

Look at the row label. Web requests, DNS and WebRTC measure different things. Reload the page and find the domain in your client log to see whether it went directly or via a proxy.

### 14. Must resolver and exit match?

They may differ. One site sees the web request, the DNS test sees who looked up a name. Start a fresh test and compare every resolver shown with the service you chose.

### 15. Does blank WebRTC prove privacy?

Blank means you saw no result. Retry in your usual browser and look for an unexpected public address. If it stays blank, record “no result” and leave the check open.

### 16. Replace a residential exit marked Hosting?

Compare the observed exit, registration, routing and multiple classifications. If home broadband was promised, request access evidence or a replacement under the agreement.

<a id="backup"></a>
## Failover and performance

[Detailed steps](failover-test.en.md)

### 17. Is a group another protocol?

A group chooses a node. For example, Auto may use the primary or the backup. Open a new page and look up the final node in Connections. Check which rules refer to a group before removing it.

### 18. How do I tell nodes apart behind one exit?

Both nodes can share one exit. Open a fresh page and match its time and domain to the final node in the client log. The IP alone cannot identify the node.

### 19. Video froze after switching?

The video may still be waiting on its old connection. Open a new page and see whether it uses the backup. Time the page and the video separately to measure what the switch felt like.

### 20. Should probes run as fast as possible?

For a weekly trend, try five-minute checks first. Shorten the interval for brief stalls. Even one-minute checks can miss an interruption that lasts seconds.

<a id="maintain"></a>
## Maintenance and help

[Detailed steps](beginner-walkthrough.en.md#recover)

### 21. Failure after renewal?

Check clocks, validity, names and the served certificate. Verify any new pin over a trusted channel before updating clients.

### 22. Broken after reboot?

Check the boot time in the provider console. If SSH works but one node fails, check that service started at boot and still listens on its original port. If the console itself is unavailable, contact the provider.

### 23. Can upstream failure expose direct egress?

It depends on routing. Simulate loss in an isolated copy. If a fixed exit is required, any unexpected direct traffic fails the test.

### 24. What can I share safely?

For example, “Tuesday at 8 pm after a profile update, both devices used the same Wi-Fi. The computer loaded the page. The phone timed out but worked on mobile data.” Keep the error wording and remove addresses, account details and subscription links. Revoke and replace any exposed credentials.

See the [two-host records](cases.en.md) and [community sources](community-notes.en.md). Copy this redacted format when asking for help.

```text
Time and zone / device / network / version:
Expected route and symptom:
One change / identical retest:
Client observation / server observation:
What recovered / what remains unknown:
```

---

[Home](../README.en.md) · [Test sheet](../templates/acceptance.en.md)
