# Test the connection you actually use

[简体中文](acceptance.md) · **[English](acceptance.en.md)** · [Blank test sheet](../templates/acceptance.en.md)

## Try one device, then repeat on the other

Suppose the browser should use your VPS. Select your connection, load a familiar page and try these three checks. If you only need a file at home, open that file instead. Your public address can stay the same.

1. **Check the browser exit.** Open [ipify](https://api.ipify.org/) and compare the address with the `ip=` line on [Cloudflare](https://www.cloudflare.com/cdn-cgi/trace). Both sites see your request address. Compare with your expected VPS exit, or with the upstream exit if you use one. Check IPv4 and IPv6 separately.
2. **Change networks.** Keep the same node, turn off Wi-Fi and try the page on mobile data. Leave this open if you cannot test it.
3. **Reconnect.** On a device you can safely disconnect, reconnect and reload the page. Record success only if the fresh request works.

A useful entry can be as simple as “phone on Wi-Fi passed, mobile data failed, computer untested.” [Record these results](report.en.md).

### Do the addresses look different?

`192.0.2.8` is an example IPv4 address. `2001:db8::8` is an example IPv6 address. When the sites show different families, compare each to the expected exit for that family. If you only saw IPv4, IPv6 remains untested.

## If the address surprises you

Find that exact domain in the client connection list. Did it go directly or through your selected node? Split routes can show different addresses on different sites. [Trace the request](global-ip-leak.en.md).

<details>
<summary>Check each part of the connection</summary>

| Where | What to verify |
| --- | --- |
| Provider console | Log out and back in. Confirm the host identity so you have recovery access if SSH fails. |
| Ubuntu server | Check service status and `ss -lntu` for address family, transport and port. Test public reachability from another device. |
| Client | Record the active profile, mode, group and selected node. Keep the app's latency reading separate. |
| Application | Compare explicit HTTP or mixed proxy requests with the ordinary browser on the same sites. |
| Second network | Keep the phone, profile and node fixed. Retry on Wi-Fi and mobile data. |

</details>

## Check DNS and WebRTC separately

To check whether your browser reveals any other addresses, try the two extra tests below. Each test page receives your connection details.

1. Use a [DNS probe](https://browserleaks.com/dns) that generates random names and reports recursive resolvers observed by the authoritative server. Record every resolver, repeat, and mark empty results inconclusive. Resolver and web addresses can differ. Check system DNS, client overrides and browser secure DNS.
2. Collect [WebRTC ICE candidates](https://browserleaks.com/webrtc). Look for unexpected public addresses. Record local addresses and mDNS names separately. With no public candidates mark “none observed” and repeat in another browser. Record the browser settings and scope. [IETF address handling](https://www.rfc-editor.org/rfc/rfc8828.html)

<a id="failover"></a>
## Does the backup take over?

Select each node by hand and make two fresh requests on each. Then select the automatic group and confirm the actual node. With a shared exit, use active connections to distinguish nodes. [Mihomo fallback](https://wiki.metacubex.one/config/proxy-groups/fallback/)

Keep the working profile and management path available. Use a separate test client and impair only its primary path. First cause an immediate disconnect. Separately simulate TCP established with no subsequent TLS response if possible. Mark skipped trials untested.

For each trial time the first successful new request via backup from fault onset. Restore the primary and measure from restoration to the first new success via primary. Record probe interval, timeout, target, device, network and number of trials. Test an ongoing download or call separately. Protocols on one machine share host and public endpoint failures. [Worked example](../README.en.md)

## Restore and retest

Close the test client. Confirm the normal profile, selection and exit. Encrypt a backup, note OS, client version and certificate or pin rotation date, and decrypt it into a fresh directory. Share only a redacted test sheet.
