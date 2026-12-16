"""Exercise the complete local proxy and TLS path without contacting an external service."""
from contextlib import contextmanager
import ipaddress
from pathlib import Path
import shutil
import socketserver
import ssl
import subprocess
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import field_monitor as fm


SITES = (("ipify", "one.echo.test", "/"), ("Cloudflare", "two.echo.test", "/cdn-cgi/trace"))


class Echo(socketserver.BaseRequestHandler):
    def headers(self, stream):
        data = b""
        while not data.endswith(b"\r\n\r\n") and len(data)<4096:
            chunk = stream.recv(1024)
            if not chunk:
                break
            data += chunk
        return data

    def handle(self):
        self.request.settimeout(4)
        first = self.headers(self.request).split(b"\r\n")[0]
        if not first.startswith((b"CONNECT one.echo.test:443 ", b"CONNECT two.echo.test:443 ")):
            return
        self.request.sendall(b"HTTP/1.1 200 OK\r\n\r\n")
        with self.server.context.wrap_socket(self.request, server_side=True) as tls:
            request = self.headers(tls)
            ip = self.server.exit.encode("ascii")
            body = (b"ip=" if request.startswith(b"GET /cdn-cgi/trace ") else b"") + ip
            tls.sendall(b"HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Length: " +
                        str(len(body)).encode() + b"\r\n\r\n" + body)


@contextmanager
def proxy(ctx, address):
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), Echo) as server:
        server.context = ctx
        server.exit = str(ipaddress.ip_address(address))
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield server.server_address[1]
        finally:
            server.shutdown()
            worker.join()


@unittest.skipUnless(shutil.which("openssl"),"Local test requires OpenSSL CLI")
class ProxyChecks(unittest.TestCase):
    def test_independent_ports_report_different_exits_and_fail_closed(self):
        with tempfile.TemporaryDirectory() as folder:
            cert = Path(folder)/"fixture.crt"
            key = Path(folder)/"fixture.key"
            conf = Path(folder)/"local.cnf"
            conf.write_text("[req]\ndistinguished_name=dn\n[dn]\n",encoding="ascii")
            subprocess.run(["openssl","req","-config",str(conf),"-x509","-newkey","rsa:2048","-nodes","-days","1",
                            "-subj","/CN=one.echo.test","-addext","subjectAltName=DNS:one.echo.test,DNS:two.echo.test",
                            "-out",str(cert),"-keyout",str(key)],check=True,capture_output=True)
            server = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            server.load_cert_chain(cert,key)
            context = ssl.create_default_context
            # Only this test process trusts the disposable fixture, with verification enabled.
            with patch.object(fm.check_exit,"SITES",SITES), patch.object(ssl,"create_default_context",
                    side_effect=lambda: context(cafile=str(cert))):
                with proxy(server,"192.0.2.5") as a, proxy(server,"192.0.2.6") as b:
                    node = dict(port=a,expected="192.0.2.5")
                    self.assertEqual(fm.node_check(node),"match")
                    self.assertEqual(fm.node_check(dict(node,port=b)),"mismatch")
                    self.assertEqual(fm.node_check(dict(node,port=b,expected="")),"seen")
                self.assertEqual(fm.node_check(node),"down")
