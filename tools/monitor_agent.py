"""Read-only Linux sampler. Sent to python3 over SSH without writing a remote file."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import shutil
import socket
import time


def probe(target, source=""):
    if not target:
        return None
    host, port = target.split("@")
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as client:
            client.settimeout(3)
            if source:
                try:
                    client.bind((source, 0))
                except OSError:
                    # Do not switch paths or report a target failure if the LAN address changed.
                    return None
            start = time.monotonic()
            client.connect((host, int(port)))
            return round((time.monotonic() - start) * 1000, 1)
    except OSError:
        return -1


def counters(proc):
    cpu = [int(v) for v in (proc/"stat").read_text().splitlines()[0].split()[1:9]]
    rx = tx = 0
    for line in (proc/"net/dev").read_text().splitlines()[2:]:
        name, values = line.split(":", 1)
        if name.strip() != "lo":
            data = values.split()
            rx += int(data[0])
            tx += int(data[8])
    return sum(cpu), cpu[3] + cpu[4], rx, tx


def resources(proc):
    start = time.monotonic()
    total, idle, rx, tx = counters(proc)
    time.sleep(0.5)
    total2, idle2, rx2, tx2 = counters(proc)
    seconds = time.monotonic() - start
    mem = {line.split(":")[0]: int(line.split()[1])
           for line in (proc/"meminfo").read_text().splitlines() if ":" in line}
    disk = shutil.disk_usage("/")
    return dict(cpu=round(max(0, min(100, 100 * (1 - (idle2-idle)/max(1, total2-total)))), 1),
                mem=round(100*(1-mem["MemAvailable"]/mem["MemTotal"]), 1),
                disk=round(100*disk.used/disk.total, 1),
                ram=round(mem["MemTotal"]/1024), size=round(disk.total/2**30, 1),
                uptime=int(float((proc/"uptime").read_text().split()[0])),
                load=float((proc/"loadavg").read_text().split()[0]),
                rx=round(max(0, rx2-rx)/seconds/1024, 1),
                tx=round(max(0, tx2-tx)/seconds/1024, 1))


def measure(targets, proc=Path("/proc")):
    with ThreadPoolExecutor(max_workers=7) as pool:
        stats = pool.submit(resources, proc)
        lanes = list(pool.map(probe, targets))
        try:
            data = stats.result()
        except (OSError, ValueError, IndexError, KeyError, ZeroDivisionError):
            data = {}
    return dict(data, lanes=lanes)
