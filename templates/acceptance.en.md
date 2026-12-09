# My VPS test sheet

[简体中文](acceptance.md) · **[English](acceptance.en.md)** · [How to test](../docs/beginner-walkthrough.en.md#verify)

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

If direct traffic during an outage matters, test a spare client against a public HTTPS reflector. Record what is allowed and what occurred. A missed observation window counts as untested.

| Client state | Expected | Observed exit or failed request |
| --- | --- | --- |
| Before restart | | |
| During restart | | |
| After recovery | | |

Record shared dependencies, whether an existing session survived, conclusions, unknowns and the next single variable to change. Before sharing, replace addresses with roles and remove account names, subscriptions, keys, fingerprints, QR codes and log identifiers.
