# Field notes from RackNerd and QQG

[简体中文](cases.md) · **[English](cases.en.md)** · [Walkthrough](beginner-walkthrough.en.md)

[FAQ](faq.en.md) · [Hysteria 2 timeout](hysteria-timeout.en.md) · [Browser checks](global-ip-leak.en.md) · [Failover](failover-test.en.md)

Match the test conditions first. For example, a computer failing on Wi-Fi and a phone working on mobile data differ in two ways. Try the phone on the same Wi-Fi to isolate one difference.

<a id="racknerd"></a>
## RackNerd after an address change

We updated the subscription endpoint and the direct route to the new server. On Windows we bound the isolated test client to physical Wi-Fi so a working proxy could not carry the test by accident. Both a minimal profile and the full subscription with DNS and routing rules reached two HTTPS reflectors through the expected upstream.

During a later failure we saw the laptop's TCP SYN arrive. The server repeatedly sent SYN-ACK, but the handshake never finished. An Android phone subsequently reached the original endpoint over mobile data. That changed both the device and access network. The cause of the old address failure is still open.

After an IP change, check the subscription, cached endpoint, direct route and certificate. Compare the same phone on two networks, then two devices on the same Wi-Fi. Retest the original address before reporting recovery.

<a id="udp"></a>
## QQG and a Hysteria 2 timeout

REALITY reached both HTTPS reflectors on Windows Wi-Fi. Hysteria 2 timed out there and on the same Android phone over Wi-Fi and mobile data. During a two-minute mobile retry the public interface counted **zero inbound packets to UDP 443**. The sending device and path both remain candidates. The observation cannot identify a specific hop.

We tested Trojan over TCP as a backup, holding the password, certificate and hostname constant.

| Test | Observation |
| --- | --- |
| Public TCP 8443 | The client received no certificate. The server saw control connections from the same source on other ports and zero arrivals on 8443. |
| Temporary TCP 80 to the same TLS service | Both sites worked. A wrong password and a wrong certificate fingerprint each failed. |
| After keeping TCP 80 | Windows passed TLS and switching checks. Android on mobile data reached the expected exit through each manually selected node. |

Choose a free port you can verify on your own path. Both nodes still share the host, address and provider. [Measure failover](beginner-walkthrough.en.md#backup)

<a id="browser"></a>
## Why FlClash showed two regions

![Two requests from the same browser followed different rules.](figures/request-paths.en.svg)

The active profile used rule mode. The lookup for `my.ip.cn` matched `GEOSITE,cn,DIRECT`. The other lookups used the proxy. The resolver list included local and system DNS.

| Probe | Before | After |
| --- | --- | --- |
| HTTPS | Local ISP for one lookup, upstream for two | New Chrome and Edge sessions showed the upstream for all three and for the standalone local lookup. |
| Authoritative DNS test | Local ISP and Cloudflare resolvers | Only US Cloudflare resolvers appeared in these runs. |
| Public WebRTC candidates | The first capture showed the local public IP. A fresh Chrome run already showed the upstream before changes. | Both browsers showed only the expected exit. |

We checked the loaded profile and GLOBAL selection, sent encrypted DNS through the proxy and enabled strict routing for Windows TUN. Several settings changed together. We cannot attribute each result to one change. Test the phone separately. [Mihomo groups](https://wiki.metacubex.one/config/proxy-groups/built-in/) · [DNS](https://wiki.metacubex.one/config/dns/) · [TUN](https://wiki.metacubex.one/config/inbound/tun/)

<a id="isp"></a>
## What a residential label proves

Two matching HTTPS replies confirmed use of the purchased upstream. Registration and routing pointed to one large network. Commercial databases variously reported hosting, data center and ISP proxy. Neither the ASN nor a favorable reputation score established the last-mile connection.

Compare the order promise with the provider's access carrier and product type. Test any replacement before migrating. Record the lookup date and classification privately. [ARIN registration](https://www.arin.net/resources/registry/whois/rdap/) · [RIPEstat routing](https://stat.ripe.net/)
