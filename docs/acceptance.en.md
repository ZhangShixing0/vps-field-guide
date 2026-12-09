# Test the connection you actually use

[简体中文](acceptance.md) · **[English](acceptance.en.md)** · [Blank test sheet](../templates/acceptance.en.md)

[FAQ](faq.en.md) · [Hysteria 2 timeout](hysteria-timeout.en.md) · [Browser leaks](global-ip-leak.en.md) · [Failover drill](failover-test.en.md)

Write down the expected path first. A local exit may be intentional for a split rule. The same observation would fail a requirement to use a fixed upstream for every test destination.

## Trace a fresh request

| Where | What to verify |
| --- | --- |
| Provider console | Log out and back in. Confirm the host identity so you have recovery access if SSH fails. |
| Ubuntu server | Check service status and `ss -lntu` for address family, transport and port. Test public reachability from another device. |
| Client | Record the active profile, mode, group and selected node. Keep the app's latency reading separate. |
| Application | Compare explicit HTTP or mixed proxy requests with the ordinary browser on the same sites. |
| Second network | Keep the phone, profile and node fixed. Retry on Wi-Fi and mobile data. |

## Check browser exit, DNS and WebRTC separately

1. Open [ipify](https://api.ipify.org/) and [Cloudflare trace](https://www.cloudflare.com/cdn-cgi/trace) in a fresh session. Check the address or `ip=` line. Trace each domain's matched rule and final node if the replies differ.
2. Use a [DNS probe](https://browserleaks.com/dns) that generates random names and reports recursive resolvers observed by the authoritative server. Record every resolver, repeat, and mark empty results inconclusive. Resolver and web addresses can differ. Check system DNS, client overrides and browser secure DNS.
3. Collect [WebRTC ICE candidates](https://browserleaks.com/webrtc). Look for unexpected public addresses. Record local addresses and mDNS names separately. With no public candidates mark “none observed” and repeat in another browser. Record the browser settings and scope. [IETF address handling](https://www.rfc-editor.org/rfc/rfc8828.html)

<a id="failover"></a>
## Measure failover and return

Select each node by hand and make two fresh requests on each. Then select the automatic group and confirm the actual node. With a shared exit, use active connections to distinguish nodes. [Mihomo fallback](https://wiki.metacubex.one/config/proxy-groups/fallback/)

Keep the working profile and management path available. Use a separate test client and impair only its primary path. First cause an immediate disconnect. Separately simulate TCP established with no subsequent TLS response if possible. Mark skipped trials untested.

For each trial time the first successful new request via backup from fault onset. Restore the primary and measure from restoration to the first new success via primary. Record probe interval, timeout, target, device, network and number of trials. Test an ongoing download or call separately. Protocols on one machine share host and public endpoint failures. [Worked example](../README.en.md)

## Restore and retest

Close the test client. Confirm the normal profile, selection and exit. Encrypt a backup, note OS, client version and certificate or pin rotation date, and decrypt it into a fresh directory. Share only a redacted test sheet.
