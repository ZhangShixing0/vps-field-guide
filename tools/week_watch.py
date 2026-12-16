"""Optional local first-week check. Python 3.9+. No installer or server login."""
import argparse
import datetime as dt
import html
import ipaddress
import json
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import time

from field_probe import ping, tcp, summarize, render_html

BEIJING = dt.timezone(dt.timedelta(hours=8))
BANDS = ("下午 / Afternoon", "晚高峰 / Evening", "其他 / Other")
FIELDS = ("ping", "tcp", "router", "control")


def address(value):
    ip = ipaddress.IPv4Address(value.strip())
    if ip.is_multicast or ip.is_unspecified or str(ip) == "255.255.255.255":
        raise ValueError
    return str(ip)


def endpoint(value):
    ip, sep, port = value.strip().partition("@")
    if not sep or not port.isascii() or not port.isdigit() or not 1 <= int(port) <= 65535:
        raise ValueError
    return address(ip), int(port)


def sample(host, port, router=None, control=None):
    """Each round has one authorized TCP port and zero to two ICMP controls."""
    with ThreadPoolExecutor(max_workers=4) as pool:
        jobs = {"ping": pool.submit(ping, host), "tcp": pool.submit(tcp, host, port)}
        for name, ip in (("router", router), ("control", control)):
            if ip:
                jobs[name] = pool.submit(ping, ip)
        return {k: job.result() for k, job in jobs.items()}


def period(ts, zone):
    local = dt.datetime.fromtimestamp(ts, zone)
    band = 0 if 14 <= local.hour < 17 else 1 if 19 <= local.hour < 23 else 2
    return local.strftime("%Y-%m-%d"), BANDS[band]


def stats(items):
    data = {k: summarize([row.get(k, "unknown") for row in items]) for k in FIELDS}
    data["slow"] = sum(isinstance(r["tcp"], (float, int)) and r["tcp"] > 1000 for r in items)
    paired = [r for r in items if r["ping"] is None and all(
        r.get(k, "unknown") != "unknown" for k in ("router", "control"))]
    data["paired"] = len(paired)
    data["alone"] = sum(r["router"] is not None and r["control"] is not None for r in paired)
    return data


def groups(start, elapsed, step, zone, rows):
    by_slot = {r["slot"]: r for r in rows}
    buckets = defaultdict(list)
    for i in range(elapsed):
        day, label = period(start + i * step, zone)
        for k in ("全部 / All", label, day + " · " + label):
            buckets[k].append(by_slot.get(i))
    return {k: dict(planned=len(v), recorded=len(v)-v.count(None),
                    **stats([r for r in v if r is not None])) for k, v in buckets.items()}


def ratio(n, total):
    return f"{n}/{total}" if total else "—"


def misses(d):
    return ratio(d["n"] - d["ok"], d["n"])


def report(start, slots, step, zone, rows, elapsed, state):
    buckets = groups(start, elapsed, step, zone, rows)
    def group(key):
        original = buckets[key]
        name = "all" if key == "全部 / All" else str(BANDS.index(key.split(" · ")[-1]))
        if " · " in key:
            name = key.split(" · ")[0] + "/" + name
        return dict(original, name=name, coverage=ratio(original["recorded"], original["planned"]))
    visual = render_html(dict(
        kind="week", state=state, slots=slots, step=step//60,
        start=dt.datetime.fromtimestamp(start, zone).astimezone(zone).isoformat(),
        updated=dt.datetime.now(zone).astimezone(zone).isoformat(),
        all=group("全部 / All") if buckets else dict(name="all", planned=0, recorded=0, **stats([])),
        groups=[group(k) for k in sorted(buckets) if k != "全部 / All"],
    ), state=="running")
    if visual:
        return visual
    def fmt(ts):
        return dt.datetime.fromtimestamp(ts, zone).astimezone(zone).strftime("%m-%d %H:%M %z")
    def line(k):
        s = buckets[k]
        t = s["tcp"]
        delay = f'{t["median"]:.0f} / {t["p95"]:.0f}' if t["ok"] else "—"
        cols = (k, ratio(s["recorded"], s["planned"]), misses(s["ping"]), misses(t),
                ratio(s["slow"], t["ok"]), delay, misses(s["router"]), misses(s["control"]),
                ratio(s["alone"], s["paired"]))
        return "<tr>" + "".join("<td>" + html.escape(c) + "</td>" for c in cols) + "</tr>"
    summary = [k for k in ("全部 / All", *BANDS) if k in buckets]
    detail = sorted(set(buckets) - set(summary))
    headers = ("时段<br>Period", "已测 / 应测<br>Recorded / due", "Ping 未回<br>No reply",
               "TCP 失败<br>TCP failed", "成功但超 1 秒<br>Slow / connected",
               "中位 / P95 毫秒<br>Median / P95 ms", "网关未回<br>Router misses",
               "参照未回<br>Control misses", "仅主机未回<br>Host only*")
    head = "".join("<th>" + h + "</th>" for h in headers)
    def table(keys):
        return "<div><table><thead><tr>" + head + "</tr></thead><tbody>" + "".join(
            line(k) for k in keys) + "</tbody></table></div>"
    refresh = '<meta http-equiv="refresh" content="60">' if state == "running" else ""
    status = {"running": "采集中 / Running", "stopped": "已中断 / Stopped",
              "done": "已结束 / Finished"}[state]
    return f"""<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">{refresh}
<title>首周观察 · VPS Field Guide</title>
<style>
body{{margin:0;background:#0d1f25;color:#e5f1f0;font:16px/1.6 system-ui,sans-serif}}
main{{max-width:1240px;padding:4vw;margin:auto}}small,h2,td:first-child{{color:#89dfc3}}
h1{{font-size:clamp(23px,4vw,34px);margin:8px 0}}p,th{{color:#b9cecf}}h2{{font-size:19px}}
div{{overflow:auto;border:1px solid #325054;border-radius:12px}}table{{border-collapse:collapse;
width:100%;font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}}
th,td{{padding:12px;text-align:right;border-bottom:1px solid #325054}}
th:first-child,td:first-child{{text-align:left;position:sticky;left:0;background:#142f35}}
th{{background:#142f35}}summary{{cursor:pointer;margin:20px 0}}
</style><main><small>VPS FIELD GUIDE　/　{status}</small>
<h1>首周观察 · First-week checks</h1>
<p>计划 / Plan　{fmt(start)} → {fmt(start+slots*step)}　·　{step//60} min
<br>记录于 / Updated　{fmt(time.time())}　·　{elapsed}/{slots} 个时段已到 / slots due</p>
{table(summary)}
<p>下午 14–17 时，晚高峰 19–23 时。缺测与无法识别的结果不计失败。中位数和 P95 只统计成功建连。
<br>Afternoon 14–17, evening 19–23. Unknowns and gaps are excluded from failures. Latencies use successful TCP connects.</p>
<p>* 主机 Ping 未回且两项对照都有明确结果时，有多少次只有主机没回？横线表示无有效样本。
<br>* Of host Ping misses with both controls measured, how often did both controls reply? A dash means no usable sample.</p>
<details><summary>按天展开 / Daily breakdown</summary>{table(detail)}</details>
<h2>接下来 / Next</h2>
<p>电脑休眠或进程退出会中断采样。若更新时间停滞，检查终端。只有 Ping 未回时先复测日常网页。
如 TCP 也变慢，核对同一时段的网关和参照点，再换网络复测。此工具没有验证应用、出口或账号。
<br>Sleep or closing the process interrupts checks. If updates stall, check the terminal. Test a real page after Ping misses.
If TCP also slows, compare controls and retry on another network. App, exit and account checks remain separate.</p>
</main></html>"""


def run(folder, probe, slots, step, zone, clock=time.time, sleep=time.sleep):
    start = int(clock())
    rows = []
    state = "running"
    def save(due):
        tmp = folder / "week.html.tmp"
        tmp.write_text(report(start, slots, step, zone, rows, due, state), encoding="utf8")
        tmp.replace(folder / "week.html")
    try:
        while True:
            now = int(clock())
            i = (now-start)//step
            if i >= slots:
                break
            if i < 0 or (rows and i <= rows[-1]["slot"]):
                sleep(min(10, step))
                continue
            # Wake-ups may skip many slots. Never replay a missed burst.
            row = {"slot": i, "time": now, **probe()}
            rows.append(row)
            with (folder / "samples.jsonl").open("a", encoding="utf8") as f:
                f.write(json.dumps(row) + "\n")
            if i == slots-1:
                break
            if i < 5 or (i * step) % 300 == 0:
                save(i+1)
            sleep(max(0, start+(i+1)*step-clock()))
        state = "done"
        save(slots)
    except KeyboardInterrupt:
        state = "stopped"
        save(max(len(rows), min(slots, (int(clock())-start)//step+1)))
    return state


def main():
    p = argparse.ArgumentParser(description="Local checks on your own IPv4 endpoint / 自有主机测线")
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--days", type=int, choices=range(1, 8))
    mode.add_argument("--once", action="store_true", help="One sample (default) / 默认只测一次")
    p.add_argument("--interval", type=int, choices=[1, 5], default=1, help="Minutes / 分钟")
    p.add_argument("--beijing", action="store_true", help="Use UTC+8 instead of local time / 北京时间")
    args = p.parse_args()
    try:
        host, port = endpoint(input("Your authorized IPv4@port / 自有主机 IPv4@开放端口 > "))
        router = input("Your router IPv4, optional / 网关 IPv4，可留空 > ").strip()
        control = input("Authorized control IPv4, optional / 获准参照 IPv4，可留空 > ").strip()
        refs = [address(v) for v in (router, control) if v]
        if len(set([host, *refs])) != 1 + len(refs):
            raise ValueError
    except (ValueError, EOFError):
        p.error("Use distinct IPv4 addresses and one valid port. / 请检查地址和端口，对照点不要重复。")
    zone = BEIJING if args.beijing else None
    step = args.interval * 60
    slots = args.days * 86400 // step if args.days else 1
    folder = Path("my-report-week-" + dt.datetime.now().strftime("%Y%m%d-%H%M%S-%f"))
    folder.mkdir(mode=0o700)
    print("Local / 本机", (folder / "week.html").resolve(), flush=True)
    print("Keep the terminal open. Ctrl+C to stop. / 请保留终端。Ctrl+C 停止。", flush=True)
    print(run(folder, lambda: sample(host, port, router, control), slots, step, zone))


if __name__ == "__main__":
    main()
