"""VPS Field Guide 4.0. Local, bounded route sampling. Python 3.9+."""
import argparse
import datetime as dt
import getpass
import ipaddress
import json
import math
import os
from pathlib import Path
import platform
import re
import socket
import statistics
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor


def schedule(now, slots, days):
    """Next occurrence of each wall-clock slot, repeated on local calendar days."""
    if not slots:
        return [now]
    result = []
    for slot in set(slots.split(",")):
        if not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", slot):
            raise ValueError("Use HH:MM,HH:MM / 使用本机 24 小时时间")
        h, m = map(int, slot.split(":"))
        first = now.replace(hour=h, minute=m, second=0, microsecond=0)
        if first < now - dt.timedelta(seconds=59):
            first += dt.timedelta(days=1)
        result.extend(first + dt.timedelta(days=i) for i in range(days))
    if len(result) > 84:
        raise ValueError("At most 84 windows / 最多 84 个时段")
    return sorted(result)


def summarize(values):
    ok = sorted(x for x in values if isinstance(x, (int, float)))
    missing = values.count("unknown")
    n = len(values) - missing
    return dict(n=n, ok=len(ok), unknown=missing,
                failure=round(100 * (n-len(ok))/n, 2) if n else None,
                median=round(statistics.median(ok), 2) if ok else None,
                p95=round(ok[math.ceil(.95*len(ok))-1], 2) if ok else None)


def parse_ping(data, code, windows):
    for line in data.splitlines():
        if windows and b"ttl=" not in line.lower():
            continue
        if not windows and not re.search(rb'icmp_seq[= ]', line):
            continue
        match = re.search(rb'([=<])\s*(\d+(?:[.,]\d+)?)\s*(?:ms|\xba\xc1\xc3\xeb|\xe6\xaf\xab\xe7\xa7\x92)', line.lower())
        if match:
            # Use the upper bound for sub-millisecond replies.
            return float(match[2].replace(b',', b'.'))
    lower = data.lower()
    if any(x in lower for x in (b'timed out', b'unreachable', b'100% packet loss',
                                b'100.0% packet loss', b'\xb3\xac\xca\xb1', b'\xb2\xbb\xbf\xc9\xb4\xef',
                                '超时'.encode(), '无法访问'.encode())):
        return None
    return "unknown"


def ping(ip):
    win = os.name == 'nt'
    if ':' in ip:
        return 'unknown'
    cmd = ['ping','-4','-n','1','-w','1800',ip] if win else [
        'ping','-n','-c','1','-W','1800' if platform.system()=='Darwin' else '2',ip]
    try:
        p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           timeout=5, env={**os.environ, 'LC_ALL':'C'})
        return parse_ping(p.stdout,p.returncode,win)
    except (OSError, subprocess.TimeoutExpired):
        return 'unknown'


def tcp(ip, port):
    start = time.monotonic()
    try:
        with socket.create_connection((ip,port),timeout=2):
            return (time.monotonic()-start)*1000
    except PermissionError:
        return 'unknown'
    except OSError:
        return None


def batch(targets, count):
    samples = {}
    for label,host,port in targets:
        try:
            ip = socket.getaddrinfo(host,port,type=socket.SOCK_STREAM)[0][4][0]
        except OSError:
            ip = None
        samples[label] = (ip,port,[],[])
    with ThreadPoolExecutor(max_workers=12) as pool:
        for i in range(count):
            start = time.monotonic()
            jobs = [(pool.submit(fn,*args),out)
                    for ip,port,icmp,conn in samples.values() if ip
                    for fn,args,out in [(ping,(ip,),icmp),(tcp,(ip,port),conn)]]
            for job,out in jobs:
                out.append(job.result())
            if i+1<count:
                time.sleep(max(0,1-(time.monotonic()-start)))
    return [dict(target=k,port=port,family=('v6' if ':' in ip else 'v4') if ip else 'dns-error',
                 ping=summarize(a or ['unknown']*count),tcp=summarize(b or ['unknown']*count))
            for k,(ip,port,a,b) in samples.items()]


def exit_check(port):
    import http.client
    import check_exit
    expected = ipaddress.ip_address(getpass.getpass('Expected exit IP / 预期出口（不回显）: ').strip())
    matches = []
    for site in check_exit.SITES:
        try:
            matches.append(check_exit.check_site(site,port)==expected)
        except (OSError,ValueError,http.client.HTTPException):
            matches.append(None)
    return 'mismatch' if False in matches else 'unknown' if None in matches else 'match'


def report(data):
    lines=['# VPS Field Guide 4.0 · 线路实测 / Route observations','',
           'HTTPS exit / 出口: '+data['exit'],'',
           'Completed / 已采样 %d · Missed / 错过 %d · Planned / 计划 %d' %
           (len(data['runs']),len(data['missed']),len(data['plan'])),'',
           '| Local time / 本机时间 | ID | Protocol / 协议 | OK / measured | Unknown / 未知 | No reply or failure % | Median ms | P95 ms |',
           '|---|---|---|---|---|---|---|---|']
    for run in data['runs']:
        for row in run['rows']:
            for key in ['ping','tcp']:
                s=row[key]
                fields=[run['at'],row['target']+' '+row['family']+(' '+str(row['port']) if key=='tcp' else ''),
                        key,str(s['ok'])+'/'+str(s['n']),s['unknown'],s['failure'],s['median'],s['p95']]
                lines.append('| '+' | '.join('—' if x is None else str(x) for x in fields)+' |')
    lines+=['','ICMP 未应答可能是限速或过滤。TCP 失败包含拒绝和超时。P95 只统计成功样本，低于 1 ms 的 Windows 回复按 1 ms 上界记录。',
            'ICMP silence can reflect filtering. TCP failures include refusal and timeout. P95 uses successes only. Sub-ms Windows replies use the 1 ms upper bound.',
            '这里只记录观测。SSH 恢复、UDP、DNS、WebRTC、切换和回切须另验。 / Verify recovery, UDP, DNS, WebRTC and failover separately.',
            '', 'Missed / 错过: '+', '.join(data['missed'])]
    return '\n'.join(lines)+'\n'


def render_html(record, live=False):
    # Source checkouts and extracted toolkits use the same self-contained template.
    template = Path(__file__).with_name("report-template.txt")
    if not template.is_file():
        template = Path(__file__).with_name("windows") / "report.html"
    if not template.is_file():
        return None  # Preserve standalone use of the original scripts.
    text = template.read_text(encoding="utf8")
    payload = json.dumps(record, ensure_ascii=False, allow_nan=False)
    payload = payload.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    refresh = '<meta http-equiv="refresh" content="60">' if live else ""
    return text.replace("<!--refresh-->", refresh).replace("__FIELD_DATA__", payload)


def save(folder,data):
    outputs = [('measurements.json',json.dumps(data,indent=2)),('report.md',report(data))]
    visual = render_html(dict(kind="line", updated=dt.datetime.now().astimezone().isoformat(), data=data))
    if visual:
        outputs.append(("report.html", visual))
    for name,text in outputs:
        temp=folder/(name+'.tmp')
        temp.write_text(text,encoding='utf8')
        temp.replace(folder/name)


def target(value,default):
    host,sep,port=value.partition('@')
    try:
        port=int(port) if sep else default
        if not 1<=port<=65535: raise ValueError
        if ':' in host: ipaddress.IPv6Address(host)
        elif not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9.-]{0,252}',host): raise ValueError
    except ValueError:
        raise ValueError('Use HOST or HOST@PORT / 只填主机名或地址，可加 @端口，无密码') from None
    return host,port


def main():
    p=argparse.ArgumentParser(description='Local route tests / 本机测线。仅测获准目标。')
    p.add_argument('hosts',nargs='*',help='1–6 authorized HOST or HOST@PORT')
    p.add_argument('--scope',choices=['buy','host'])
    p.add_argument('--port',type=int,default=443)
    p.add_argument('--count',type=int,default=30,choices=range(1,121),metavar='1..120')
    p.add_argument('--at',help='Local times / 本机时间 11:00,16:00,20:30')
    p.add_argument('--days',type=int,default=1,choices=range(1,8))
    p.add_argument('--verify-exit',type=int,metavar='LOCAL_PROXY_PORT',help='Optional interactive HTTPS check via local HTTP proxy / 需同目录 check_exit.py')
    args=p.parse_args()
    hosts=args.hosts or input('Authorized HOST[@PORT], space separated / 输入获准测试地址，多个用空格分开: ').split()
    if not 1<=len(hosts)<=6:p.error('1–6 targets / 目标')
    if args.scope=="host" and len(hosts)!=1:p.error("One server per file / 实机只填一个地址")
    if not args.at and args.days!=1:p.error('--days needs --at')
    if args.verify_exit is not None and not 1<=args.verify_exit<=65535:p.error('Invalid proxy port')
    try:
        targets=[(chr(65+i),*target(x,args.port)) for i,x in enumerate(hosts)]
        times=schedule(dt.datetime.now(),args.at,args.days)
    except ValueError as e:p.error(str(e))
    for label,host,port in targets:print(label,host,port)
    print('Keep this mapping privately / 请私下保存编号对应关系。Ctrl+C stops / 可停止。')
    folder=Path.cwd()/('my-report-'+dt.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
    folder.mkdir(mode=0o700)
    data=dict(schema='vfg-2',scope=args.scope,plan=[x.astimezone().isoformat(timespec='seconds') for x in times],
              count=args.count,runs=[],missed=[],exit='untested')
    save(folder,data)
    print(folder,flush=True)
    if args.verify_exit is not None:
        try:data['exit']=exit_check(args.verify_exit)
        except (ValueError,EOFError,ImportError):p.error('Check expected IP and check_exit.py / 检查地址和工具文件')
        save(folder,data)
    try:
        for when,slot in zip(times,data['plan']):
            print('Next / 下一轮',slot,flush=True)
            while (delay:=(when-dt.datetime.now()).total_seconds())>0:
                time.sleep(min(30,delay))
            if args.at and (dt.datetime.now()-when).total_seconds()>300:
                data['missed'].append(slot)
                save(folder,data)
                continue
            at=dt.datetime.now().astimezone().isoformat(timespec='seconds')
            rows=batch(targets,args.count)
            data['runs'].append(dict(slot=slot,at=at,rows=rows))
            save(folder,data)
            print('Saved / 已保存 report.md + measurements.json',flush=True)
    except KeyboardInterrupt:
        print('Stopped. Completed windows saved / 已停止，已完成时段仍保留。')


if __name__=='__main__':
    main()
