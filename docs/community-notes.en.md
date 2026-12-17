# What community reports changed in our tests

We selected [45 reports from 34 authors](x-reading-list.en.md) from 232 candidate posts. Use the sources to design a repeatable check. Results depend on location, time and client.

Suppose a post says “Changing the port fixed it.” Did the author retry the same page on the same device and network? In [our QQG comparison](cases.en.md#udp) we held the service and certificate constant and changed the public entry. That narrowed the question.

## Three details to find in a review

For a “low latency” claim, check **who ran the test, when, and to which destination**. A reviewer on one carrier in Shanghai may reach Los Angeles over a different route than you. Shortlist the plan and try it during the hours you use it.

For illustrated background, see MeowVPS’s [first-server guide](https://meowvps.com/blog/vpsstart/), [network routes](https://meowvps.com/blog/route/) and [test methods](https://meowvps.com/blog/script/) in Chinese. These independent articles help explain the numbers. You can read the methodology without running every script.

<a id="qqg"></a>
## Good route scores and a phone timeout can coexist

[A QQG review](https://x.com/gwvpsceping/status/2128883815573852547) reported roughly 150–190 ms for TCP probes across three locations and included a purchase link. [Another user](https://x.com/williamlong/status/2121906326855098875) saw roughly twice the speed with Hysteria 2 on one server, with limited test details. In [our mobile retry](cases.en.md#udp), the observed interface saw zero matching inbound UDP packets in two minutes. Throughput comparisons only make sense once both routes work.

Record the time zone, access network, node and port. Compare simultaneous client errors and server observations. Repeat a real request at quiet and busy hours. Keep timeout, certificate and authentication errors separate.

## Restart the client during an isolated drill

A [Surge note](https://x.com/SurgeBeta/status/2118350204705685744) describes low throughput despite good probe latency. An [OpenClash report](https://x.com/dasungta_zhang/status/2126330475342123232) describes a brief direct exit during restart. Repeat the test with your own client. Record request success, selected route and actual exit before, during and after recovery.

## Identify shared dependencies before buying a backup

Draw the device, access network, server, upstream and destination. Two listeners share host and address failures. Test [failover and failback](failover-test.en.md) separately. If direct traffic is unacceptable, verify the failure policy with harmless requests.

## Record billing details

Save renewal price, currency, cancellation deadline, reset time, traffic accounting, overage policy and recovery options. Repeat route tests within any trial window.

<a id="ssh"></a>
## Prove key access in a second window

Test console recovery and encrypted restore first. Check effective SSH settings for the actual user and source. Verify a fresh login and administrative privileges after changes. Keep the original session open until then. Follow the [handover drill](field.en.md#access).

## Inventory every public listener

Separate management, web and node ports. Check IPv4, IPv6, cloud rules and container publishing. Verify from another authorized network. Keep private keys and full profiles out of screenshots and issues.

## Audit REALITY after setup

Check client compatibility, target reachability, certificate validity, negotiated TLS and ALPN, and repeated handshake times. Use authorized targets. A popular hostname alone gives no reliability guarantee.

## When only one phone fails

Keep the old profile. Record app version, network, selected group, exact error and time. Change one variable and repeat. A later recovery alone cannot isolate the cause.

## Verify both legs of a fixed exit

Check client to VPS and VPS to upstream separately. Compare web, DNS, IPv6 and WebRTC observations with your routing policy. ASN ownership and reputation labels cannot prove household delivery. See the [browser checks](global-ip-leak.en.md).

## Restore a recent change

A fresh archive timestamp can hide stale inputs. Restore to a separate directory, check a known recent revision, verify permissions and rehearse recovery. Keep a copy outside the server and protect the recovery secret separately.

## Why does a new address keep getting CAPTCHA challenges?

[Algo’s troubleshooting guide](https://github.com/trailofbits/algo/blob/main/docs/troubleshooting.md) notes that a newly assigned cloud address may have a history. If two familiar sites work and one keeps asking for verification, record that site and its message. Check the exit used for that request. A challenge at one site alone cannot establish a VPS outage.

If a new address breaks the connection, try the sequence in the [PiVPN FAQ](https://docs.pivpn.io/faq/). Compare the server’s current public entry with the address the client actually uses. For a hostname, check where it resolves. Use your own software’s documentation for commands.
