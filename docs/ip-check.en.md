# Does the exit match what you bought?

[简体中文](ip-check.md) · [English](ip-check.en.md)

## Check the promise first

Save the exact listing and refund deadline privately. A static address stays fixed. Exclusive use means it is yours alone. Household broadband describes the last mile. Check each promise separately. If the listing only says static ISP, ask how the service is delivered.

**Compare one address at a time.** Check the actual exit in the same app, on the same device and network. Keep IPv4 and IPv6 separate. If a page shows both local and overseas addresses, [compare the browser, terminal and routing](global-ip-leak.en.md#terminal) first. Pause if the addresses differ. The entry server can have a different IP from the final exit.

## Find two independent records without code

1. Check only public IPs you have permission to look up. External sites can see your connection and the address you submit. Enter just the IP. Never paste a proxy configuration, port, username or password.
2. Look up the same address at [IPinfo](https://ipinfo.io/) and in the [MaxMind demo](https://www.maxmind.com/en/geoip-demo). Record date, product, **field name and exact value**. Compare only explicit usage classifications. Choose “No usable field” if access requires an account you lack or you only see an ISP name, city, risk score or proxy detection result. Two sites can share one data source.
3. Look up the origin in [RIPEstat](https://stat.ripe.net/). Use the optional tool below for registration. A network label describes a registration record. The origin ASN shows who announces the route. Neither identifies a physical home connection. City estimates have [accuracy limits](https://support.maxmind.com/hc/en-us/articles/4407630607131-Geolocation-Accuracy).

**Example**. A page shows 84 points and Hosting. Record Hosting as one usage label. The score and a negative proxy test add no residential evidence. If the other source only names a carrier, usage remains uncertain.

<!-- helper:ip-check -->

<details>
<summary>Optional · Look up registration and routes with Python</summary>


Open a terminal in the repository’s `tools` directory or the extracted toolkit containing `ip_evidence.py`. Use Python 3.9 or newer. Windows users can replace `python3` with `py -3`.

```sh
python3 ip_evidence.py
```

Type `YES` only if you agree to disclose the IP to external services. Then enter the public IPv4 or IPv6 alone. The tool uses the IANA [IPv4](https://www.iana.org/assignments/rdap-ipv4/rdap-ipv4.xhtml) or [IPv6](https://www.iana.org/assignments/rdap-ipv6/rdap-ipv6.xhtml) directory to find a registry. It sends the address to that registry and [RIPEstat](https://stat.ripe.net/docs/data-api/api-endpoints/network-info). The terminal shows the time, network label and origin. No automatic exit detection or report file. If one source is unavailable, keep the other result and retry later.

</details>

## Should I ask for a replacement?

If the order promises a fixed IP, check that the address stays the same after reconnecting and on different days during the agreed period. If it promises a home broadband line, save the wording and lookup dates and ask how the provider verifies the access type.

| Evidence | Action before the refund deadline |
| --- | --- |
| Both say hosting, but the order promises home broadband | Keep screenshots and request verification, an exchange or a refund under the terms. |
| Sources disagree, or you only see ISP labels | Ask for evidence of access type and exclusive use. |
| Both say residential | Still check stability, exclusivity and your actual application. |

Redact addresses and credentials in screenshots. Adapt this note for support.

> My order promises [exact wording]. On [date] I checked one exit and found [source, field and value] and [source, field and value]. Please confirm household broadband access, exclusive use and the exchange or refund deadline if delivery differs.

After any change, retest in the same app and update your [worksheet](../templates/acceptance.en.md).
