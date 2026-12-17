# Hysteria 2 timeout: where did the connection stop?

[简体中文](hysteria-timeout.md) · **[English](hysteria-timeout.en.md)**

[Home](../README.en.md) · [Self-hosted VPN on a VPS: troubleshooting FAQ](faq.en.md) · [Test sheet](../templates/acceptance.en.md)

Keep a working profile. Select Hysteria 2 manually, open two familiar HTTPS sites and check which node carried each request. If only the latency button fails, check its URL and deadline first. If both real requests fail, trace a fresh connection.

![Match a timed phone retry to incoming UDP and replies on the public interface](figures/udp-window.en.svg)

## Why a new server can time out

Hysteria 2 needs UDP for QUIC. SSH, ping and TCP 443 exercise other paths. A [same-host speed comparison](https://x.com/williamlong/status/2121906326855098875) measured throughput after connecting. A [QQG review](https://x.com/gwvpsceping/status/2128883815573852547) measured TCP latency. Neither establishes QUIC reachability from your network.

In our [QQG trial](cases.en.md#udp), REALITY worked on Windows while Hysteria 2 timed out. The same Android phone failed on Wi-Fi and mobile data. During the mobile retry we saw **zero** inbound UDP packets to port 443 on the public interface over two minutes. That narrows the next check to the sender and inbound path. We could not identify a specific hop or a provider-wide policy.

### Read the error before changing anything

For `timeout: no recent network activity`, check the active address, UDP port and server listener. For `authentication error`, compare the authentication settings on both sides. For a certificate warning, check the name, time and trust settings. Keep certificate verification on. [Hysteria’s error guide](https://v2.hysteria.network/docs/advanced/Troubleshooting/)

## Run a two-minute comparison

Note the time and the selected node on your phone. Open a page on Wi-Fi. Turn Wi-Fi off, wait for 4G or 5G and open the same page. If both attempts time out, return to the working node.

If you administer the server, compare the matching time window. Missing logs leave a gap. They do not prove that the server received zero packets.

<!-- packet-walkthrough -->

<details>
<summary>If you manage the VPS, compare packet counts for those two minutes</summary>

1. Record the active profile, resolved address, IP family, public UDP port and time. Check for a stale subscription. For forwarding or hopping, note the external range and internal listener separately.
2. Check the Ubuntu host. For containers verify UDP publishing and the listener inside the container too.

```sh
date -u
ip -br addr
sudo ss -lunp
sudo ufw status verbose
```

3. With tcpdump installed, substitute the actual interface and port below. Start observation first, then reconnect on the phone and note each attempt. Record permission or capture errors as untested.

```sh
sudo timeout 120 tcpdump -nn -q -i ens3 'udp port 443'
```

4. Match direction, addresses and times. Exclude unrelated traffic. For a range use a filter such as `udp portrange 41000-41100`. Check kernel drops at the end. If unsure of the interface, locate traffic with `-i any` first and allow for duplicate observations. Keep raw output private.

| Observation | Next check |
| --- | --- |
| No matching listener | Check unit logs, bind address, IP family and forwarding. Restore the listener first |
| No matching inbound traffic | Check destination resolution, actual sends and cloud UDP rules. Change networks on the same phone |
| Inbound only | Check host firewall counters, forwarding, service logs, matching obfuscation settings and the return interface |
| Both directions, still timing out | Check whether replies reach the client. Compare handshake, authentication and destination errors at both ends |
| Certificate or login error | Follow the [official error guide](https://v2.hysteria.network/docs/advanced/Troubleshooting/). Check clocks, server name, chain or pin and credentials. Keep verification enabled |

</details>

## When to try a backup

If only mobile data works, investigate the Wi-Fi path. If both fail and you need service now, try a permitted TCP entry separately. Save the working configuration and vary one thing at a time. On QQG the same Trojan service worked on TCP 80 after TCP 8443 failed. TLS stayed enabled. Check conflicts and provider rules before considering a port change.

**Pass criteria.** Make two fresh connections on each network. Record real page results, final node and errors. Restore the usual selection and close temporary ports. If only the TCP backup works, record that result and leave the UDP cause open.

---

[Why does FlClash Global mode still show my public IP?](global-ip-leak.en.md) · [Home](../README.en.md) · [Self-hosted VPN on a VPS: troubleshooting FAQ](faq.en.md) · [Test sheet](../templates/acceptance.en.md)
