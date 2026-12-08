"""Compare two HTTPS egress observations through a local HTTP CONNECT proxy."""

import argparse
import getpass
import http.client
import ipaddress
import ssl
import sys


SITES = (("ipify", "api.ipify.org", "/"), ("Cloudflare", "www.cloudflare.com", "/cdn-cgi/trace"))


def observed_ip(label, body):
    text = body.decode("ascii")
    if label == "Cloudflare":
        values = [line[3:] for line in text.splitlines() if line.startswith("ip=")]
        if len(values) != 1:
            raise ValueError("missing or ambiguous trace IP")
        text = values[0]
    return ipaddress.ip_address(text.strip())


def check_site(site, port):
    label, host, path = site
    conn = http.client.HTTPSConnection(
        "127.0.0.1", port, timeout=8, context=ssl.create_default_context()
    )
    # Establish CONNECT on loopback, then verify the public site's TLS identity.
    conn.set_tunnel(host, 443)
    try:
        conn.request("GET", path, headers={"Host": host, "User-Agent": "vps-field-guide"})
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError("unexpected HTTP status")
        body = response.read(8193)
        if len(body) > 8192:
            raise ValueError("unexpected response size")
        return observed_ip(label, body)
    finally:
        conn.close()


def main():
    parser = argparse.ArgumentParser(description="通过本机 HTTP/mixed 代理比对两个 HTTPS 出口回显。")
    parser.add_argument("--proxy-port", type=int, required=True, help="本机客户端的 HTTP 或 mixed 端口")
    parser.add_argument("--verify", action="store_true", help="私下输入预期出口，额外核对两站是否匹配")
    args = parser.parse_args()
    if not 1 <= args.proxy_port <= 65535:
        parser.error("端口应在 1 到 65535 之间")
    expected = None
    if args.verify:
        if not sys.stdin.isatty():
            parser.error("--verify 需要可交互的终端")
        try:
            expected = ipaddress.ip_address(getpass.getpass("预期公网 IP（输入不回显）：").strip())
        except (EOFError, ValueError):
            parser.error("请提供单个有效的 IPv4 或 IPv6 地址")
    observations = []
    for site in SITES:
        try:
            observations.append(check_site(site, args.proxy_port))
            result = "已取得地址"
        except ssl.SSLError:
            result = "TLS 失败，请核对系统时间和证书"
        except (OSError, ValueError, http.client.HTTPException):
            result = "未取得有效回显，请核对本机端口、节点和目标站点"
        print(f"{site[0]:<12}{result}")
    if len(observations) != len(SITES):
        print("证据不足，无法比较两站。")
        return 2
    if observations[0] != observations[1]:
        print("两站地址不同，请分别检查实际路由与地址族。")
        return 1
    if expected is None:
        print("两站一致；尚未核对预期出口。")
        return 0
    if observations[0] != expected:
        print("两站一致，均与预期出口不同。")
        return 1
    print("两站均与预期出口一致。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
