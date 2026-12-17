# When the usual connection drops, will the backup work?

[简体中文](failover-test.md) · **[English](failover-test.en.md)**

[Home](../README.en.md) · [Self-hosted VPN on a VPS: troubleshooting FAQ](faq.en.md) · [Test sheet](../templates/acceptance.en.md)

Imagine a page stops loading. Your app has two connection profiles. It usually uses the first and can switch to the second if the first fails. This is **failover**. Moving back after recovery is **failback**. Both can show the same IP. Open a new page and check which profile handled it in the connection log.

![Time to first backup success and time from restoration to first primary success have different starting points](figures/two-clocks.en.svg)

## Decide which failure you need to survive

On QQG, REALITY and Trojan share a host. They can cover some single-entry failures. A shared IP, facility, client or upstream can still take both down. Two successful manual tests cannot estimate the probability of joint failure. For host outages, add an independent entry and check whether it still depends on the same exit.

### Can I check this on my only computer?

Wait until switching is safe. Select the primary manually, then the backup. Load the same page with each, check the connection log and restore the original choice. If both work, record “manual selection works, automatic switching untested”. Stop here if a drill might interrupt your work.

<details>
<summary>Optional automatic switching with a Mihomo test profile</summary>

Mihomo [fallback](https://wiki.metacubex.one/en/config/proxy-groups/fallback/) follows priority order. [url-test](https://wiki.metacubex.one/en/config/proxy-groups/url-test/) optimizes for latency. A manual parent must actually select the automatic group. Merge this item into the existing list in a **test copy**, replace both names and avoid duplicate top-level keys. Verify both nodes can reach the probe URL or use a lightweight target you trust.

```yaml
proxy-groups:
  - name: Lab-Auto
    type: fallback
    proxies: [Primary, Backup]
    url: https://www.gstatic.com/generate_204
    interval: 30
    timeout: 5000
    lazy: false
```

Interval is in seconds and timeout in milliseconds. Periodic checks use data and battery. These practice settings do not reproduce the historical timings below. If using subscription providers, check their health checks separately. See [group parameters](https://wiki.metacubex.one/en/config/proxy-groups/).

</details>

## Run a drill away from your working connection

1. **Keep recovery access.** Use a spare device or isolated instance with a free loopback-only mixed port. Leave the working profile, SSH and server alone. Set your own time limits before starting.
2. **Establish controls.** Select each node manually and visit two sites twice. Route test traffic to Lab-Auto and verify new connections use Primary. Record versions, network, probe URL and time. Fix any single-node failure first.
3. **Trigger a clear failure.** Reject the primary connection only on the isolated test path, for example with a temporary rule scoped to that instance and endpoint. Record T0 when it takes effect. If you can only change the primary port to a known closed one and reload the copy, label that a cold selection test. Reloading can reset health state.
4. **Keep making fresh requests.** Record T1 when the first request through Backup finishes with the expected body. Restore the primary at T2. Record T3 when the first new request through Primary succeeds again. Report an observation deadline if recovery never occurs.
5. **Try silence separately.** If available, use an isolated test relay that accepts TCP and stays silent during TLS. Immediate rejection, dropping connection attempts and silence after TCP establishment exercise different failures. Mark skipped trials untested. Aim for three trials per scenario and test an ongoing download or call separately.
6. **Clean up.** Undo temporary rules, close the test instance, restore the original profile, selection and ports, then check the exit. Keep your only management path available throughout.

## How do I time a switch?

Suppose your test primary goes offline at 20:00:00 and a new page first loads via the backup at 20:00:12. Failover took 12 seconds. Restore the primary at 20:03:00. If it carries a new request at 20:03:08, failback took 8 seconds. Exclude the time you waited before restoring it.

Without an isolated test setup, select each connection manually and load a page. Record individual availability separately from automatic failover. There is no need to cause an outage for the first check.

<details>
<summary>Advanced · Run an isolated TCP drill in a second SSH window</summary>

This optional exercise simulates refusal locally. It changes the primary path, so report it separately from real WAN failures and our earlier QQG measurements. Use it only if your existing SSH account permits forwarding and the primary TCP service accepts connections on the server loopback. Skip it if either condition fails. Keep the management session open.

1. In a separate terminal run the command below. Replace my-vps with your verified SSH alias, 443 with the server listener and 18443 with an unused local port. Keep that window open. A successful bind alone cannot verify the remote listener.

```sh
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18443:127.0.0.1:443 my-vps
```

2. In the isolated profile only, point Primary to `127.0.0.1:18443`. Preserve the original explicit TLS server name, verification, keys and any required Host header. Leave Backup unchanged. Ensure SSH itself runs outside the test proxy. If the client disallows loopback targets or validation fails, stop here.
3. Verify each node, select Lab-Auto and confirm Primary carries new requests. Press Ctrl+C in the **forwarding window only**. Record T0 when the listener closes and T1 on backup success. Restart the same command, record T2 when the listener returns, then wait for T3. Leave the client running throughout.
4. Close the forward, discard the test copy and verify normal traffic. This drill covers TCP only. It cannot reproduce a silent TLS peer or UDP loss.

</details>

## Observe a fresh request

In Windows PowerShell repeat these lines with your test mixed port in place of 17890. Each curl process makes a fresh connection. Record completion time, exit code, HTTP status, body and the matching final node. Include failures. Keep raw addresses private.

```powershell
curl.exe --proxy http://127.0.0.1:17890 --noproxy invalid.example --max-time 8 -sS -f -w "\nHTTP %{http_code}\n" https://api.ipify.org/
"exit=$LASTEXITCODE finished=$([DateTimeOffset]::UtcNow.ToString('o'))"
```

The bypass list contains only a reserved example domain so an inherited NO_PROXY cannot exclude this target. Record sampling gaps and deadlines. Manual polling limits timing precision.

## Why silence took longer than a clean disconnect

A disconnect gives the app a failure signal right away. When the connection stays open but silent, the app may wait for a timeout before trying the backup. Our third QQG trial took about 17 seconds. Your network and client can behave differently.

| Windows on the same Wi-Fi | Backup T1 − T0 | Return T3 − T2 |
| --- | ---: | ---: |
| Immediate disconnect, first trial | 1.515 s | 12.469 s |
| Immediate disconnect, second trial | 1.546 s | 12.329 s |
| TCP established, TLS silent | 17.265 s | 10.140 s |

Waiting for a timeout can take much longer than receiving an immediate error. Three trials cannot establish an upper bound. A [community report](https://github.com/MetaCubeX/mihomo/issues/2223) describes a stale page after selection changed. Record old sessions, new requests and return separately. If probes pass but the app fails, compare the actual destination. If return stalls, check manual overrides, order, health and fresh connections before tuning intervals.

**Pass criteria.** Both transitions meet your chosen limits with the expected body, final node and exit. Manual success on both Android nodes establishes individual reachability only. Run a separate automatic drill there. Put T0 through T3, fault type, polling gaps, old-session impact and omissions on the test sheet.

---

[Hysteria 2 timeout: where did the connection stop?](hysteria-timeout.en.md) · [Home](../README.en.md) · [Self-hosted VPN on a VPS: troubleshooting FAQ](faq.en.md) · [Test sheet](../templates/acceptance.en.md)
