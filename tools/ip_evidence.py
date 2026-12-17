"""Optional public records lookup. No IP auto-detection, files, commercial services or API tokens."""
import datetime as dt
import http.client
import ipaddress
import json
import re
import urllib.parse
import urllib.request

RIRS = frozenset(("rdap.db.ripe.net", "rdap.apnic.net", "rdap.arin.net",
                  "rdap.lacnic.net", "rdap.afrinic.net"))
HOSTS = RIRS | {"stat.ripe.net", "data.iana.org"}


def public_address(text):
    addr = ipaddress.ip_address(text.strip())
    if (not addr.is_global or addr.is_multicast or addr.is_reserved or
            getattr(addr, "scope_id", None) or getattr(addr, "ipv4_mapped", None)):
        raise ValueError
    return addr


def allow(url, hosts):
    u = urllib.parse.urlsplit(url)
    if (u.scheme != "https" or u.hostname not in hosts or u.netloc != u.hostname or
            u.username is not None or u.password is not None):
        raise ValueError
    return url


class RegistryRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        source = urllib.parse.urlsplit(req.full_url).hostname
        allow(newurl, RIRS if source in RIRS else {source})
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url):
    request = urllib.request.Request(allow(url, HOSTS), headers={
        "Accept": "application/rdap+json,application/json",
        "User-Agent": "VPS-Field-Guide/5.0"})
    with urllib.request.build_opener(RegistryRedirect()).open(request, timeout=10) as res:
        raw = res.read(1024 * 1024 + 1)
    if len(raw) > 1024 * 1024:
        raise ValueError
    return json.loads(raw)


def registry(addr, read):
    boot = read("https://data.iana.org/rdap/ipv%d.json" % addr.version)
    candidates = []
    for prefixes, urls in boot["services"]:
        for prefix in prefixes:
            network = ipaddress.ip_network(prefix)
            if addr in network:
                candidates.append((network.prefixlen, urls))
    _, urls = max(candidates, key=lambda c: c[0])
    base = next(url for url in urls if url.startswith("https://"))
    data = read(allow(base, RIRS).rstrip("/") + "/ip/" + str(addr))
    if not ipaddress.ip_address(data["startAddress"]) <= addr <= ipaddress.ip_address(data["endAddress"]):
        raise ValueError
    # Only return a network label. No contacts, addresses or free-form remarks.
    label = data.get("name") or data.get("handle")
    if not isinstance(label, str) or not label.strip() or not re.fullmatch(r"[A-Za-z0-9:,.+_/() -]{1,100}", label):
        raise ValueError
    return label


def route(addr, read):
    answer = read("https://stat.ripe.net/data/network-info/data.json?resource=" + str(addr))
    if answer.get("status") != "ok" or addr not in ipaddress.ip_network(answer["data"]["prefix"]):
        raise ValueError
    asns = answer["data"]["asns"]
    if not isinstance(asns, list) or not asns or len(asns)>64:
        raise ValueError
    if not all(re.fullmatch(r"[0-9]{1,10}",str(a)) and 0 < int(a) < 2**32 for a in asns):
        raise ValueError
    return ", ".join("AS"+str(a) for a in asns)


def check(addr, read=fetch):
    for title, function in (("RIR · 注册网段名称 / Network label",registry),
                            ("RIPEstat · 路由起源 / Origin ASN",route)):
        try:
            result = function(addr, read)
        except (OSError, http.client.HTTPException, ValueError, LookupError, TypeError,
                AttributeError, StopIteration, OverflowError, RecursionError):
            result = "未取得有效结果 / Unknown"
        yield title, result


def main():
    print("仅查你获准核对的公网出口。将向 IANA 取目录，向对应注册局和 RIPEstat 发送待查 IP。")
    print("Only check an authorized public exit. Fetch the IANA directory, then send the IP to the registry and RIPEstat.")
    print("第三方可能记录请求。无自动检测或保存。 / Providers may log requests. No auto-detection or file output.")
    if input("同意请输入 YES / Type YES to continue > ").strip() != "YES":
        return
    try:
        addr = public_address(input("只填 IP，不填端口或密码 / IP only > "))
    except ValueError:
        print("无效或非公网地址 / Invalid or non-public IP")
        return
    print(dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"))
    for title, result in check(addr):
        print(title, "·", result)
    print("注册和路由信息不能证明家宽或独享。 / Neither record proves household use or exclusivity.")


if __name__ == "__main__":
    try:
        main()
    except (EOFError,KeyboardInterrupt):
        pass
