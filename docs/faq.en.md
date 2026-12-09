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

Check your carrier, evening performance and refund terms. Try real pages over home and mobile access during the trial. Remote benchmarks are context.

### 2. Is one core and 1 GB enough?

Our two-entry trial used this size. Start small and watch peak CPU, memory, loss and billed traffic before adding users.

### 3. How many protocols first?

Verify one entry. Choose a backup for a specific failure. A host outage needs an independent machine.

### 4. What comes first?

Retest console login, verify the host fingerprint and note OS and ports. Schedule security updates and any restart, then verify access again.

<a id="access"></a>
## Access and recovery

[Detailed steps](beginner-walkthrough.en.md#access)

### 5. Console pasted commands as one line?

Stop and inspect errors. Use a local SSH terminal line by line and keep the console for recovery. Transfer only the public key.

### 6. Why does SSH still ask for a password?

Distinguish a local key passphrase from a remote password. Check user, permissions and effective sshd -T settings including connection-specific Match rules.

### 7. When can I disable password login?

Keep the old session. Verify console recovery and a second key-only login. Back up, validate syntax, reload and retest key acceptance and password rejection.

### 8. What survives a laptop change?

Encrypt keys, profiles, certificate material, recovery notes and panel recovery codes. Store the passphrase separately and test a restore into a fresh directory.

<a id="connect"></a>
## Connectivity and timeouts

[Detailed steps](hysteria-timeout.en.md)

### 9. Only Hysteria 2 times out?

Select it manually and load real pages. Change networks on the same phone while observing the UDP port on the server.

### 10. Phone works, laptop fails?

Compare devices on one Wi-Fi and profile first. Then change the phone network. Two variables changed together in the RackNerd case.

### 11. Do all timeouts mean an IP block?

Check expiry, quota, console, listeners and two networks. Compare both traffic directions. Our old host failure remains unexplained.

### 12. Why does migration still fail?

Update subscription, active cache, entry routing, DNS and certificate names. Test minimal and normal profiles on both devices.

<a id="privacy"></a>
## Egress and privacy

[Detailed steps](global-ip-leak.en.md)

### 13. Local IP in Global mode?

Trace the active profile and a fresh request to that domain. One QQG check matched a direct rule.

### 14. Must resolver and exit match?

They can differ. Probe fresh names and compare every resolver with the intended path.

### 15. Does blank WebRTC prove privacy?

Mark it unobserved. Repeat in another browser and check public candidates and IPv6 separately.

### 16. Replace a residential exit marked Hosting?

Compare the observed exit, registration, routing and multiple classifications. If home broadband was promised, request access evidence or a replacement under the agreement.

<a id="backup"></a>
## Failover and performance

[Detailed steps](failover-test.en.md)

### 17. Is a group another protocol?

Groups select members. Trace to the final node and confirm traffic uses the automatic group. Check references before removing one.

### 18. How do I tell nodes apart behind one exit?

Match new requests to final nodes by time. Measure failover and return separately.

### 19. Video froze after switching?

The old connection may still be waiting. Send a fresh request and time video recovery separately.

### 20. Should probes run as fast as possible?

Test rejection and silence first. Frequent probes cost data and battery and may react to brief fluctuations.

<a id="maintain"></a>
## Maintenance and help

[Detailed steps](beginner-walkthrough.en.md#recover)

### 21. Failure after renewal?

Check clocks, validity, names and the served certificate. Verify any new pin over a trusted channel before updating clients.

### 22. Broken after reboot?

Check startup, listeners, persistent firewall rules and clock sync. Reconnect externally.

### 23. Can upstream failure expose direct egress?

It depends on routing. Simulate loss in an isolated copy. If a fixed exit is required, any unexpected direct traffic fails the test.

### 24. What can I share safely?

Share redacted versions, network type, times, error class and minimal steps. Revoke and rotate exposed credentials or subscriptions.

See the [two-host records](cases.en.md) and [community sources in Chinese](community-notes.md). Copy this redacted format when asking for help.

```text
Time and zone / device / network / version:
Expected route and symptom:
One change / identical retest:
Client observation / server observation:
What recovered / what remains unknown:
```

---

[Home](../README.en.md) · [Test sheet](../templates/acceptance.en.md)
