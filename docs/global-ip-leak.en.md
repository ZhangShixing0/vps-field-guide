# Why does FlClash Global mode still show my public IP?

[简体中文](global-ip-leak.md) · **[English](global-ip-leak.en.md)**

[Home](../README.en.md) · [FAQ](faq.en.md) · [Test sheet](../templates/acceptance.en.md)

![One browser, three observations: HTTPS source, recursive resolver and WebRTC candidates](figures/browser-signals.en.svg)

## Read the three results separately

- **Web exit** is the source a particular website saw. If two sites show different regions, trace each domain separately.
- **DNS** shows which resolver looked up the name. It can differ from the web exit. Compare it with the resolver you meant to use.
- **WebRTC** supports real-time calls. Check separately for unexpected public addresses. An empty result means none was observed on this attempt.

Suppose you want only international sites to use a proxy. A local site can then see your home connection by design. If you switched to Global and expect every site to use the VPS, trace the exact domain that saw your home address.

## Trace a single connection in FlClash

In the [QQG case](cases.en.md#browser) we thought Global was active. The running profile was in Rule mode. A fresh request to `my.ip.cn` matched `GEOSITE,cn,DIRECT` while two other checks used the upstream.

1. Save the current profile. Record client and core versions, active subscription, runtime mode, system proxy and TUN state. Labels vary by version.
2. Close old test windows. In a new private session open [ipify](https://api.ipify.org/), [Cloudflare trace](https://www.cloudflare.com/cdn-cgi/trace) and the suspect domain separately. Each service sees its own request. Match each domain to a new connection by time.
3. **No matching connection.** Check caching, extensions, system proxy exceptions and app exclusions. Confirm this app reaches the core. Global mode chooses a route only for traffic the core receives.
4. **DIRECT appears.** In Rule mode find the first matching rule. To change only one domain, assign it to an existing proxy group above the broader direct rule. In Global mode expand [GLOBAL](https://wiki.metacubex.one/en/config/proxy-groups/built-in/) to the final selection and check for direct routing. Reload and trace a new connection.
5. **Expected node, wrong exit.** Select each node manually. Check server egress, upstream availability and both IP families. Entry and exit addresses may differ. If direct fallback is unacceptable, test in isolation that requests stop when the upstream fails.

## Run two independent browser checks

| Test | Read the result | If unexpected |
| --- | --- | --- |
| [DNS leak test](https://browserleaks.com/dns) | Repeat with fresh random names. Record all recursive resolvers. Their addresses often differ from the web exit. Location labels alone cannot establish a bypass | Compare OS DNS, browser secure DNS, client overrides and bootstrap resolution for proxy hostnames. Vary one setting per trial |
| [WebRTC](https://browserleaks.com/webrtc) | Compare public candidates with your local public IPv4 and IPv6. Record private addresses, mDNS names and TURN relays separately. Mark blank results unobserved | Check UDP, IPv6, app capture and browser policy. Retest a real call for side effects |

A [Mihomo user report](https://github.com/MetaCubeX/mihomo/issues/1594) illustrates why the exact DNS configuration and version matter. Check the route used by encrypted DNS too. See [DNS settings](https://wiki.metacubex.one/en/config/dns/), [TUN routing](https://wiki.metacubex.one/en/config/inbound/tun/) and [WebRTC address handling](https://www.rfc-editor.org/rfc/rfc8828.html). Keep a way back before trying strict routing, which can affect LAN access or another VPN.

Browsers may gather several possible addresses for a call. A private address like `192.168.x.x` differs from a public address assigned by your provider. A private address alone cannot tell you how public traffic left your device. [WebRTC · RFC 8828](https://www.rfc-editor.org/rfc/rfc8828.html)

<a id="terminal"></a>
## Why does my terminal return 403 when the browser works?

1. On the same device and network, compare the actual service, identity and permissions. Loading a home page does not prove API access. [HTTP 403 means refusal](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403). It cannot establish an IP ban by itself.
2. Try the same approved IP echo service in the browser and terminal. Privately compare IPv4, IPv6 and proxy connections, then check the failing app's settings and exclusions. [curl reads proxy environment variables](https://everything.curl.dev/usingcurl/proxies/env.html). Other apps may have their own settings. Share only “same”, “different” or “untested”. Never paste values, headers or tokens.
3. Try an isolated browser session or a fresh terminal while keeping the original. For matching routes, check authentication, permissions and service status. For different routes, change one confirmed setting at a time and repeat the original request. Avoid clearing all caches, forcing TUN or [disabling Windows IPv6](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/configure-ipv6-in-windows) by default.

## What passed in our retest

We checked the active GLOBAL selection, routed encrypted DNS through the proxy and adjusted strict routing on Windows TUN. Fresh Chrome and Edge sessions showed the intended web exits, only Cloudflare resolvers in this round and expected public WebRTC candidates. WebRTC had already varied before the changes. We changed multiple settings together and cannot isolate one cause.

**Record the scope.** Log device, network, browser, domain, rule, final node, web exit, resolvers and public candidates. Restart the client and repeat. Test Android Wi-Fi and mobile data separately. Time zone, language, location permissions and account region can also affect what a site displays.

---

[How to test VPN failover and failback](failover-test.en.md) · [Home](../README.en.md) · [Self-hosted VPN on a VPS: troubleshooting FAQ](faq.en.md) · [Test sheet](../templates/acceptance.en.md)
