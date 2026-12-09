import datetime as dt
import json
from pathlib import Path
import socket
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import field_probe as p


class Probe(unittest.TestCase):
    def test_local_clocks(self):
        now=dt.datetime(2026,1,1,15,0)
        slots=p.schedule(now,'11:00,16:00,20:30',2)
        self.assertEqual([s.hour for s in slots],[16,20,11,16,20,11])
        self.assertEqual(slots[-1].day,3)
        self.assertEqual(p.schedule(now,None,1),[now])
        for x in ['25:10','9:00','16:99','16:00,']:
            with self.assertRaises(ValueError):p.schedule(now,x,1)

    def test_parse(self):
        self.assertEqual(p.parse_ping(b'Reply: bytes=32 time<1ms TTL=128',0,True),1)
        self.assertEqual(p.parse_ping('来自主机的回复: 字节=32 时间=156毫秒 TTL=50'.encode('gbk'),0,True),156)
        self.assertAlmostEqual(p.parse_ping(b'64 bytes icmp_seq=1 ttl=61 time=19.2 ms',0,False),19.2)
        self.assertIsNone(p.parse_ping(b'Destination host unreachable.',0,True))
        self.assertEqual(p.parse_ping(b'permission denied',1,False),'unknown')
        self.assertIsNone(p.parse_ping(b'100% packet loss',1,False))

    def test_stats(self):
        self.assertEqual(p.summarize([1,3,None,None,'unknown']),dict(n=4,ok=2,unknown=1,failure=50,median=2,p95=3))
        self.assertIsNone(p.summarize(['unknown'])['failure'])
        self.assertIsNone(p.summarize([None])['p95'])
        self.assertEqual(p.summarize(list(range(1,21)))['p95'],19)

    def test_targets(self):
        self.assertEqual(p.target('example.org@8443',443),('example.org',8443))
        self.assertEqual(p.target('::1',443),('::1',443))
        for x in ['-f','a@0','user:pw@example.com','https://example.com','a;dir']:
            with self.assertRaises(ValueError):p.target(x,443)

    def test_local_open_and_closed(self):
        with socket.socket() as good,socket.socket() as bad:
            good.bind(('127.0.0.1',0));good.listen()
            bad.bind(('127.0.0.1',0))
            rows=p.batch([('A','127.0.0.1',good.getsockname()[1]),('B','127.0.0.1',bad.getsockname()[1])],1)
        self.assertEqual(rows[0]['tcp']['ok'],1)
        self.assertEqual(rows[1]['tcp']['failure'],100)
        self.assertNotIn('127.0.0.1',json.dumps(rows))

    def test_dns(self):
        with patch.object(socket,'getaddrinfo',side_effect=socket.gaierror()):
            row=p.batch([('A','example.invalid',443)],3)[0]
        self.assertEqual(row['family'],'dns-error')
        self.assertEqual(row['tcp']['unknown'],3)

    def test_exit(self):
        import check_exit,ipaddress
        a=ipaddress.ip_address('192.0.2.1')
        for values,expected in [([a,a],'match'),([a,OSError()],'unknown'),([OSError(),ipaddress.ip_address('192.0.2.2')],'mismatch')]:
            with patch.object(p.getpass,'getpass',return_value=str(a)),patch.object(check_exit,'check_site',side_effect=values):
                self.assertEqual(p.exit_check(1),expected)

    def test_missed_and_private(self):
        with tempfile.TemporaryDirectory() as tmp,patch.object(Path,'cwd',return_value=Path(tmp)),patch.object(p,'schedule',return_value=[dt.datetime.now()-dt.timedelta(hours=1)]),patch.object(sys,'argv',['probe','private.example','--at','16:00']),patch.object(p,'batch') as sample:
            p.main()
            sample.assert_not_called()
            folder=next(Path(tmp).iterdir())
            d=json.loads((folder/'measurements.json').read_text())
            self.assertEqual(d['missed'],d['plan'])
            self.assertNotIn('private.example',(folder/'report.md').read_text(encoding='utf8'))

class ServerSnapshot(unittest.TestCase):
    def test_listener_scope(self):
        import server_check as s
        text='tcp LISTEN 0 20 127.0.0.1:91 0.0.0.0:*\nudp UNCONN 0 0 [::]:53 [::]:*\ntcp LISTEN 0 5 *:443 *:*'
        self.assertEqual(s.listeners(text),{'tcp':[443],'udp':[53]})

    def test_missing_tools(self):
        import server_check as s
        with patch.object(s,'read',return_value=(None,'')):
            d=s.snapshot()
            self.assertEqual(d['ssh'],'unknown')
            self.assertIsNone(d['ports'])

if __name__=='__main__':unittest.main()
