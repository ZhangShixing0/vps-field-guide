"""VPS Field Guide · local monitoring. Requires Python 3.9+ and no pip packages."""
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import argparse
import ipaddress
import json
import math
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys
import threading
import time
import webbrowser

import check_exit
import monitor_agent as agent

ROOT = Path(__file__).resolve().parent
UI = ROOT / "monitor"
WINDOWS = sys.platform == "win32"
STATS = ("cpu", "mem", "disk", "ram", "size", "uptime", "load", "rx", "tx")


def require(ok, field):
    if not ok:
        raise ValueError(field)


def text(value, length=32):
    require(isinstance(value, str) and len(value.strip()) <= length
            and not re.search(r"[\x00-\x1f\x7f<>]", value), "label")
    return value.strip()


def port(v):
    require(isinstance(v, (str, int)) and re.fullmatch("[0-9]{1,5}", str(v))
            and 1 <= int(v) <= 65535, "port")
    return int(v)


def endpoint(raw):
    host, sep, p = text(raw, 24).partition("@")
    try:
        ip = ipaddress.IPv4Address(host)
    except ValueError:
        raise ValueError("target") from None
    require(not (ip.is_unspecified or ip.is_multicast or ip.is_link_local or ip.is_reserved), "target")
    return f"{ip}@{port(p if sep else 443)}"


def validate(data):
    fields = {"target", "source", "alias", "label", "areas", "nodes", "period", "notify",
              "lang", "allowed", "remember", "warn"}
    require(isinstance(data, dict) and set(data) <= fields and data.get("allowed") is True, "allowed")
    out = dict(target=endpoint(data.get("target", "")), label=text(data.get("label", "")) or "VPS",
               alias=text(data.get("alias", ""), 64), areas=[], nodes=[],
               period=data.get("period", 60), warn=data.get("warn", 300),
               lang=data.get("lang", "zh"), notify=data.get("notify", False),
               remember=data.get("remember", False))
    require(out["period"] in (60, 300) and out["lang"] in ("zh", "en")
            and out["warn"] in (150, 300, 500, 800)
            and type(out["notify"]) is bool and type(out["remember"]) is bool, "options")
    require(not out["alias"] or re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_.-]{0,63}", out["alias"]), "alias")
    source = text(data.get("source", ""), 15)
    if source:
        try:
            addr = ipaddress.IPv4Address(source)
        except ValueError:
            raise ValueError("source") from None
        require(not (addr.is_unspecified or addr.is_multicast or addr.is_reserved), "source")
    out["source"] = source
    areas, nodes = data.get("areas", []), data.get("nodes", [])
    require(isinstance(areas, list) and len(areas) <= 2 and isinstance(nodes, list) and len(nodes) <= 2, "options")
    seen = set()
    for area in areas:
        require(isinstance(area, dict) and isinstance(area.get("targets"), list)
                and len(area["targets"]) == 3, "area")
        items = [endpoint(s) if s else "" for s in area["targets"]]
        if any(items):
            require(out["alias"], "alias")
            for item in filter(bool, items):
                require(item not in seen, "duplicate")
                seen.add(item)
            out["areas"].append(dict(name=text(area.get("name", ""), 14) or chr(65+len(out["areas"])),
                                     targets=items))
    for node in nodes + [{}] * (2-len(nodes)):
        require(isinstance(node, dict), "port")
        val = node.get("port")
        expected = text(node.get("expected", ""), 45)
        if expected:
            require(val, "port")
            try:
                expected = str(ipaddress.ip_address(expected))
            except ValueError:
                raise ValueError("expected") from None
        out["nodes"].append(dict(port=port(val) if val not in ("", None) else None, expected=expected))
    a, b = out["nodes"]
    require(not a["port"] or a["port"] != b["port"], "duplicate")
    return out


def verdict(values, expected):
    present = {str(x) for x in values if x is not None}
    if not present:
        return "down"
    if len(present) > 1:
        return "conflict"
    if None in values:
        return "partial"
    if not expected:
        return "seen"
    return "match" if expected in present else "mismatch"


def echo(site, proxy):
    try:
        return check_exit.check_site(site, proxy)
    except (OSError, ValueError, check_exit.http.client.HTTPException):
        return None


def node_check(node):
    if not node["port"]:
        return None
    with ThreadPoolExecutor(max_workers=2) as pool:
        answers = list(pool.map(lambda site: echo(site, node["port"]), check_exit.SITES))
    return verdict(answers, node["expected"])


def validated_remote(raw, targets):
    """Never forward login banners, command output or unexpected fields to the UI."""
    data = json.loads(raw)
    require(isinstance(data, dict) and isinstance(data.get("lanes"), list)
            and len(data["lanes"]) == len(targets), "remote")
    def number(v, limit):
        require(type(v) in (int, float) and math.isfinite(v) and 0 <= v <= limit, "remote")
        return v
    lanes = [None if not target else -1 if v == -1 else number(v, 60000)
             for target, v in zip(targets, data["lanes"])]
    stats = {}
    if all(k in data for k in STATS):
        stats = {k: number(data[k], 100 if k in ("cpu", "disk", "mem") else 10**13) for k in STATS}
    return dict(stats, lanes=lanes)


def remote_check(cfg, ssh_config=None):
    if not cfg["alias"]:
        return None
    targets = [s for a in cfg["areas"] for s in a["targets"]]
    try:
        script = (ROOT/"monitor_agent.py").read_text(encoding="utf8")
        script += "\nprint(json.dumps(measure(" + repr(targets) + ")))\n"
        options = ["BatchMode=yes", "StrictHostKeyChecking=yes", "ConnectTimeout=6",
                   "ClearAllForwardings=yes", "ForwardAgent=no", "ForwardX11=no",
                   "PermitLocalCommand=no", "ControlPath=none", "UpdateHostKeys=no",
                   "RemoteCommand=none", "ConnectionAttempts=1"]
        args = ["ssh", "-T"]
        if ssh_config is not None:
            args.extend(["-F", str(ssh_config)])
        args.extend(s for o in options for s in ("-o", o))
        args.extend([cfg["alias"], "python3 -I -S -"])
        result = subprocess.run(args, input=script.encode(), stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                timeout=15, creationflags=subprocess.CREATE_NO_WINDOW if WINDOWS else 0)
        if result.returncode == 0 and len(result.stdout) <= 4096:
            return validated_remote(result.stdout, targets)
    except (ValueError, OSError, subprocess.SubprocessError, RecursionError, OverflowError):
        pass
    return None


def collect(cfg, ssh_config=None):
    with ThreadPoolExecutor(max_workers=4) as pool:
        remote = pool.submit(remote_check, cfg, ssh_config)
        local = pool.submit(agent.probe, cfg["target"], cfg["source"])
        nodes = list(pool.map(node_check, cfg["nodes"]))
        return dict(local=local.result(), remote=remote.result(), nodes=nodes)


class Book:
    """Retain at most seven days in RAM. Outages never create invented samples."""
    def __init__(self, cfg):
        self.cfg = cfg
        self.rows = deque(maxlen=7*86400//cfg["period"])
        self.remote = None
        self.active = {}
        self.streaks = {}
        self.events = []

    def check(self, key, issue, at):
        if issue is None:
            self.streaks.pop(key, None)
            return
        previous, n = self.streaks.get(key, ("", 0))
        n = n+1 if previous == issue else 1
        self.streaks[key] = (issue, n)
        if issue and n >= (1 if issue == "mismatch" else 3) and self.active.get(key) != issue:
            self.active[key] = issue
            state = "alarm"
        elif not issue and key in self.active:
            issue = self.active.pop(key)
            state = "clear"
        else:
            return
        self.events.append(dict(at=at, key=key, issue=issue, state=state))
        self.events = self.events[-80:]

    def add(self, at, sample):
        if self.rows and at - self.rows[-1]["at"] > self.cfg["period"] * 1.6:
            self.streaks.clear()
        while self.rows and self.rows[0]["at"] <= at - 7*86400:
            self.rows.popleft()
        remote = self.remote = sample["remote"]
        lanes = remote["lanes"] if remote else [None] * (3*len(self.cfg["areas"]))
        row = dict(at=at, local=sample["local"], lanes=lanes, nodes=sample["nodes"])
        self.rows.append(row)
        for key, ms in [("local", row["local"])] + [("line"+str(i), v) for i, v in enumerate(lanes)]:
            problem = None if ms is None else "down" if ms < 0 else "slow" if ms >= self.cfg["warn"] else ""
            self.check(key, problem, at)
        if self.cfg["alias"]:
            self.check("remote", "" if remote and "cpu" in remote else "missing", at)
            for k in ("cpu", "mem", "disk"):
                self.check(k, None if not remote or k not in remote else "high" if remote[k] >= 90 else "", at)
        for i, status in enumerate(row["nodes"]):
            self.check("node"+str(i), "" if status in ("match", "seen") else status, at)

    def summary(self, now):
        rows = list(self.rows)
        last = rows[-1]["at"] if rows else None
        periods = {}
        for r in rows:
            if now-r["at"] >= 7*86400:
                continue
            dt = datetime.fromtimestamp(r["at"])
            day = periods.setdefault(dt.date().isoformat(), [[0, 0], [0, 0]])
            slot = 0 if 14 <= dt.hour < 17 else 1 if 19 <= dt.hour < 23 else None
            if slot is not None and r["local"] is not None:
                day[slot][0] += int(r["local"] >= 0)
                day[slot][1] += 1
        return dict(last=last, stale=last is not None and now-last > self.cfg["period"]*2+15,
                    remote=self.remote, rows=rows[-65:], days=periods, active=self.active.copy(),
                    events=self.events[-30:], total=len(rows))


def desktop_notice(lang, kind):
    """Fixed, generic notification text only. No endpoint, user string or credential in arguments."""
    if not WINDOWS:
        return False
    strings = {
        "test": ("测试提醒已送达。", "This is a test notification."),
        "alarm": ("线路或资源异常，请查看本机监控。", "Check your local monitor for an alert."),
        "clear": ("有监控项已恢复。", "A monitored check has recovered."),
    }
    body = strings[kind][int(lang == "en")]
    try:
        import base64
        script = """
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$n = New-Object System.Windows.Forms.NotifyIcon
$n.Icon = [System.Drawing.SystemIcons]::Information
$n.Visible = $true
try {
  $n.ShowBalloonTip(5000, 'Field Monitor', '""" + body + """', [System.Windows.Forms.ToolTipIcon]::Info)
  Start-Sleep -Seconds 6
} finally { $n.Dispose() }
"""
        exe = Path(os.environ["SystemRoot"])/"System32/WindowsPowerShell/v1.0/powershell.exe"
        subprocess.Popen([str(exe), "-NoProfile", "-NonInteractive", "-EncodedCommand",
                          base64.b64encode(script.encode("utf-16le")).decode("ascii")],
                         creationflags=subprocess.CREATE_NO_WINDOW, stdin=subprocess.DEVNULL,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True
    except OSError:
        return False


class Monitor:
    def __init__(self, folder, ssh_config=None):
        self.ssh_config = ssh_config
        self.path = folder/"settings.json"
        self.lock = threading.RLock()
        self.book = None
        self.running = self.busy = False
        self.failed = False
        self.next_at = self.notice_at = 0
        self.wake = threading.Event()
        self.done = False

    def saved(self):
        try:
            return validate(dict(json.loads(self.path.read_text(encoding="utf8")), allowed=True))
        except (ValueError, TypeError, OSError):
            return None

    def configure(self, cfg):
        with self.lock:
            if cfg["remember"]:
                self.path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
                tmp = self.path.with_suffix("." + secrets.token_hex(8))
                with os.fdopen(os.open(tmp, os.O_CREAT | os.O_WRONLY | os.O_EXCL, 0o600), "w") as f:
                    json.dump(cfg, f)
                tmp.replace(self.path)
            else:
                self.path.unlink(missing_ok=True)
            self.book = Book(cfg)
            self.running = True
            self.failed = False
            self.next_at = 0
            self.wake.set()

    def step(self):
        with self.lock:
            if not self.running or self.busy or self.next_at > time.time():
                return
            self.busy = True
            book = self.book
        start = int(time.time())
        try:
            readings = collect(book.cfg, self.ssh_config)
            with self.lock:
                if not self.running or book is not self.book:
                    return
                book.add(start, readings)
                self.failed = False
                changes = [e for e in book.events if e["at"] == start]
                if changes and book.cfg["notify"]:
                    desktop_notice(book.cfg["lang"], "alarm" if any(e["state"]=="alarm" for e in changes) else "clear")
        except Exception:
            with self.lock:
                if book is self.book:
                    self.failed = True
                    book.streaks.clear()
        finally:
            with self.lock:
                if book is self.book:
                    self.next_at = max(start + book.cfg["period"], time.time()+1)
                self.busy = False

    def run(self):
        while not self.done:
            self.wake.clear()
            self.step()
            self.wake.wait(1)

    def snapshot(self):
        with self.lock:
            result = dict(running=self.running, busy=self.busy, failed=self.failed,
                          windows=WINDOWS, saved=self.path.is_file())
            if self.book:
                cfg = self.book.cfg
                result.update(self.book.summary(time.time()))
                result.update(label=cfg["label"], areas=[a["name"] for a in cfg["areas"]],
                              configured=[bool(x) for a in cfg["areas"] for x in a["targets"]],
                              ports=[bool(n["port"]) for n in cfg["nodes"]],
                              bound=bool(cfg["source"]), hasSSH=bool(cfg["alias"]), period=cfg["period"], warn=cfg["warn"],
                              notify=cfg["notify"])
            return result

    def act(self, action, body):
        with self.lock:
            if action == "/settings":
                return self.book.cfg if self.book else self.saved() or {}
            if action == "/start":
                self.configure(validate(body))
            elif action == "/pause":
                self.running = False
            elif action == "/resume" and self.book:
                if not self.running:
                    self.book.streaks.clear()
                    self.running = True
                    self.wake.set()
            elif action == "/forget":
                self.path.unlink(missing_ok=True)
                self.running = False
                self.book = None
                self.failed = False
            elif action == "/test":
                require(time.time() - self.notice_at >= 10, "cooldown")
                self.notice_at = time.time()
                return dict(sent=desktop_notice(body.get("lang"), "test"))
            elif action != "/state":
                raise KeyError(action)
            return self.snapshot()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def setup(self):
        super().setup()
        self.connection.settimeout(5)

    def reply(self, status, data=None, mime="application/json"):
        raw = data if isinstance(data, bytes) else json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Security-Policy", "default-src 'none'; connect-src 'self'; script-src 'self'; "
                         "style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; "
                         "form-action 'none'; base-uri 'none'")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def trusted_host(self):
        return self.headers.get_all("Host") == [self.server.origin[7:]]

    def do_GET(self):
        if not self.trusted_host():
            return self.reply(403)
        allowed = {"/": ("index.html", "text/html"), "/panel.css": ("panel.css", "text/css"),
                   "/panel.js": ("panel.js", "text/javascript")}
        if self.path not in allowed:
            return self.reply(404)
        name, mime = allowed[self.path]
        self.reply(200, (UI/name).read_bytes(), mime)

    def do_POST(self):
        token = self.headers.get("X-Session", "").encode("utf8")
        if not (self.trusted_host() and self.headers.get("Origin") == self.server.origin
                and secrets.compare_digest(token, self.server.secret.encode())
                and self.headers.get_content_type() == "application/json"):
            return self.reply(403)
        try:
            n = int(self.headers.get("Content-Length", "0"))
            require(0 < n <= 8192, "size")
            data = json.loads(self.rfile.read(n))
            require(isinstance(data, dict), "input")
            result = self.server.monitor.act(self.path, data)
        except KeyError:
            return self.reply(404)
        except (ValueError, TypeError, RecursionError, OverflowError) as err:
            allowed = ("allowed", "source", "label", "port", "target", "options", "alias", "area", "duplicate",
                       "expected", "cooldown")
            return self.reply(400, {"error": str(err) if str(err) in allowed else "input"})
        except OSError:
            return self.reply(500, {"error":"save"})
        self.reply(200, result)


def serve(monitor):
    web = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    web.monitor = monitor
    web.origin = "http://127.0.0.1:" + str(web.server_port)
    web.secret = secrets.token_urlsafe(32)
    return web


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--stdio", action="store_true", help=argparse.SUPPRESS)
    parser.add_argument("--ssh-config", type=Path, help="Trusted local OpenSSH config file (-F)")
    args = parser.parse_args()
    if args.ssh_config is not None:
        if not args.ssh_config.is_file():
            parser.error("SSH 配置文件不存在 / SSH config file not found")
        args.ssh_config = args.ssh_config.resolve()
    folder = Path(os.environ["LOCALAPPDATA"]) if WINDOWS else Path.home()/".local"/"share"
    if sys.stdout and hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")
    monitor = Monitor(folder/"VPSFieldGuide"/"FieldMonitor", args.ssh_config)
    with serve(monitor) as web:
        threading.Thread(target=monitor.run, daemon=True).start()
        threading.Thread(target=web.serve_forever, daemon=True).start()
        url = web.origin + "/#" + web.secret
        try:
            if args.stdio:
                # Local integration runners consume this capability through a private pipe.
                if sys.stdout.isatty():
                    raise SystemExit("Use the normal launcher.")
                print(url, flush=True)
                sys.stdin.readline()
                return
            print("Field Monitor 4.1  |  本机监控 · Local only")
            print("保留这个窗口。按回车重新打开，输入 Q 退出。")
            print("Keep this window open. Enter to reopen, Q to quit.")
            while True:
                if not webbrowser.open(url):
                    print("请设置系统默认浏览器。Set your default browser first.")
                if input().strip().lower() == "q":
                    break
        except (KeyboardInterrupt, EOFError):
            pass
        finally:
            monitor.done = True
            monitor.act("/pause", {})
            monitor.wake.set()
            web.shutdown()


if __name__ == "__main__":
    main()
