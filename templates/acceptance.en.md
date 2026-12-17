# My VPS test sheet

For example, “Tuesday 20:30, page loaded on phone Wi-Fi, timed out on mobile data, computer untested.” Write down what happened first. Fill in only the checks you tried. Remove addresses, tokens and QR codes before sharing.

[简体中文](acceptance.md) · **[English](acceptance.en.md)** · [How to test](../docs/beginner-walkthrough.en.md#verify)

## Record one device and network

If the phone failed only after switching networks, repeat that switch on the same phone and node. To summarize the results online, [build a report](../docs/report.en.md).

<details>
<summary>Login, browsing, exit and backup checklist</summary>

Copy this sheet for each device and network. Record the date, time zone, OS, client version, access network, active profile, mode, selected group and node. Write the expected exit and the one change made before this run. Mark each item passed, failed, untested or inconclusive.

| Check | Observed | Result |
| --- | --- | --- |
| Console re-login and independent key-only SSH login | | |
| Renewal price, traffic reset and overage policy | | |
| Management and node exposure on IPv4 and IPv6 | | |
| Primary, two HTTPS replies | | |
| Backup, two HTTPS replies | | |
| Everyday browser, both sites | | |
| All recursive resolvers seen by the authoritative probe | | |
| Public WebRTC candidates | | |
| Same phone on Wi-Fi and mobile data | | |
| Same target at quiet and busy hours | | |
| Decrypted backup in an empty directory | | |
| Restored configuration contains the last working change | | |

</details>

## Time each direction separately

If the primary stops at 20:00:00 and a new page loads on the backup at 20:00:12, failover took 12 seconds. Start a new timer when the primary recovers. Skip this with one route.

<details>
<summary>Failover and return times</summary>

[Failover drill](../docs/failover-test.en.md). Duplicate this block for each trial. Record one time zone, target, allowed interruption, polling gap and observation deadline. Mark missing events unobserved.

| Event | Timestamp | Final node and redacted result |
| --- | --- | --- |
| T0 fault applied | | |
| T1 first new success on backup | | |
| T2 primary restored | | |
| T3 first new success on primary | | |

Backup delay = T1 − T0. Return delay = T3 − T2. Record ongoing sessions separately.

| Fault and trial | Probe interval / timeout | First success on backup | First success after return | How the node was verified |
| --- | --- | --- | --- | --- |
| Immediate disconnect | | | | |
| Connected but unresponsive | | | | |

</details>

## What happens during a restart?

Only test this if the exit during the restart matters. Without a fresh request during that window, leave it untested.

<details>
<summary>Before, during and after a restart</summary>

If direct traffic during an outage matters, test a spare client against a public HTTPS reflector. Record what is allowed and what occurred. A missed observation window counts as untested.

| Client state | Expected | Observed exit or failed request |
| --- | --- | --- |
| Before restart | | |
| During restart | | |
| After recovery | | |

Record shared dependencies, whether an existing session survived, conclusions, unknowns and the next single variable to change. Before sharing, replace addresses with roles and remove account names, subscriptions, keys, fingerprints, QR codes and log identifiers.

</details>

## Keep evidence separate for each device

Use an alias. Record observations only, without addresses, keys or raw logs. A TCP probe cannot establish a WireGuard handshake. Label mismatches as conflicts until resolved.

<details>
<summary>Compare phone and computer results</summary>

| Device / network | Source and time | Handshake and counters if needed | Actual request and route | Conflict or gap | Next check |
| --- | --- | --- | --- | --- | --- |
| Computer | | | | | |
| Phone on Wi-Fi | | | | | |
| Phone on mobile data | | | | | |

</details>
