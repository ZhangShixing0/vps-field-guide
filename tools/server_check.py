"""Read-only Ubuntu snapshot. Print allowlisted JSON to stdout, no addresses or keys."""
import datetime
import ipaddress
import json
import os
from pathlib import Path
import subprocess


def read(*args):
    try:
        p = subprocess.run(args, capture_output=True, text=True, timeout=8,
                           env={"PATH": "/usr/sbin:/usr/bin:/sbin:/bin", "LC_ALL": "C"})
        return p.returncode, p.stdout
    except (OSError, UnicodeError, subprocess.TimeoutExpired):
        return None, ""


def listeners(output):
    ports = {"tcp": set(), "udp": set()}
    for line in output.splitlines():
        fields = line.split()
        if len(fields) < 5 or fields[0] not in ports:
            continue
        host, _, port = fields[4].rpartition(":")
        host = host.strip("[]").split("%")[0]
        if host != "*" and ipaddress.ip_address(host).is_loopback:
            continue
        ports[fields[0]].add(int(port))
    return {k: sorted(v) for k,v in ports.items()}


def snapshot():
    root = hasattr(os, "geteuid") and os.geteuid() == 0
    code, _ = read("/usr/sbin/sshd", "-t") if root else (None, "")
    syntax = "unknown" if code is None else ("ok" if code == 0 else "error")
    rc, text = read("/usr/sbin/sshd", "-T") if syntax == "ok" else (None, "")
    defaults = {}
    for name in ("pubkeyauthentication", "passwordauthentication", "kbdinteractiveauthentication"):
        lines = [s for s in text.splitlines() if s.startswith(name+" ")]
        value = lines[0].split()[-1] if rc == 0 and lines else ""
        defaults[name] = value if value in ("yes","no") else "unknown"
    rc, text = read("ss", "-H", "-lntu")
    try:
        ports = listeners(text) if rc == 0 else None
    except ValueError:
        ports = None
    return dict(schema="vfg-server-2", at=datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
                ssh=syntax, defaults=defaults, ports=ports, rebootMarker=Path("/run/reboot-required").exists())


if __name__ == "__main__":
    print(json.dumps(snapshot(), indent=2))
