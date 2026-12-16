"""Offline behavioral checks. All sockets in this suite stay on loopback."""
import http.client
import json
from pathlib import Path
import socket
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import field_monitor as fm
import monitor_agent as agent


def config(**kw):
    return fm.validate(dict({"target": "127.0.0.1@443", "allowed": True}, **kw))


class Monitoring(unittest.TestCase):
    def test_unapproved_and_unsafe_settings_do_not_start_a_run(self):
        for bad in ({"allowed": False}, {"period": 0}, {"period": True},
                    {"alias": "-oProxyCommand=foo"}, {"alias": "x; echo"},
                    {"target": "a:b:c:d@443"}, {"target": "0.0.0.0@80"},
                    {"areas": [{"name": "X", "targets": ["192.0.2.3@443", "", ""]}]},
                    {"nodes": [{"port": "8000"}, {"port": "8000"}]},
                    {"nodes": [{"port": "", "expected": "192.0.2.1"}]},
                    {"password": "never"}):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                config(**bad)

    def test_only_launcher_can_select_a_trusted_ssh_config(self):
        with self.assertRaises(ValueError):
            config(ssh_config="ignored")
        with patch.object(fm.subprocess, "run") as run:
            cfg = config(alias="verified")
            fm.remote_check(cfg)
            self.assertNotIn("-F", run.call_args.args[0])
            fm.remote_check(cfg, Path("test folder") / "config")
            args = run.call_args.args[0]
            self.assertEqual(args[2:4], ["-F", str(Path("test folder") / "config")])
            self.assertIn("StrictHostKeyChecking=yes", args)
            self.assertIn("BatchMode=yes", args)
            self.assertEqual(args[-2], "verified")

    def test_real_tcp_success_and_refusal_are_distinct_from_empty_carriers(self):
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            s.listen()
            target = "127.0.0.1@" + str(s.getsockname()[1])
            row = fm.collect(config(target=target))
            self.assertGreaterEqual(row["local"], 0)
            self.assertEqual(row["nodes"], [None, None])
            self.assertIsNone(row["remote"])
            self.assertNotIn("127.0.0.1", json.dumps(row))
            self.assertIsNone(agent.probe(""))
            self.assertGreaterEqual(agent.probe(target), 0)
        self.assertEqual(agent.probe(target), -1)

    def test_binding_only_affects_local_probe_and_cannot_silently_fall_back(self):
        for bad in ("0.0.0.0", "::", "localhost", "224.0.0.1", "a@1"):
            with self.assertRaises(ValueError):
                config(source=bad)
        with patch.object(agent.socket, "socket") as make:
            client = make.return_value.__enter__.return_value
            client.bind.side_effect = OSError("not a local address")
            result = fm.collect(config(source="192.0.2.20"))
            client.bind.assert_called_once_with(("192.0.2.20", 0))
            client.connect.assert_not_called()
            self.assertIsNone(result["local"])
            self.assertEqual(make.call_count, 1)

    def test_mismatched_echoes_and_fallbacks_never_show_verified(self):
        a, b = "192.0.2.1", "192.0.2.2"
        self.assertEqual(fm.verdict([a, a], a), "match")
        self.assertEqual(fm.verdict([a, a], b), "mismatch")
        self.assertEqual(fm.verdict([a, b], a), "conflict")
        self.assertEqual(fm.verdict([a, a], ""), "seen")
        self.assertEqual(fm.verdict([a, None], a), "partial")
        self.assertEqual(fm.verdict([None, None], a), "down")

    def test_streak_gaps_recovery_and_alert_suppression(self):
        book = fm.Book(config())
        for t in [0, 60, 900, 960]:
            book.add(t, {"local": -1, "remote": None, "nodes": [None, None]})
        self.assertEqual(book.events, [])
        for t in [1020, 1080]:
            book.add(t, {"local": -1, "remote": None, "nodes": [None, None]})
        self.assertEqual(len(book.events), 1)
        self.assertIn("local", book.active)
        book.add(1140, {"local": 41, "remote": None, "nodes": [None, None]})
        self.assertFalse(book.active)
        self.assertEqual([e["state"] for e in book.events], ["alarm", "clear"])

    def test_no_route_loss_is_inferred_from_a_lost_ssh_session(self):
        book = fm.Book(config(alias="myhost", areas=[
            {"name": "A", "targets": ["192.0.2.4@443", "", ""]}]))
        for n in range(3):
            book.add(n*60, {"local": 20, "remote": None, "nodes": [None, None]})
        self.assertEqual(set(book.active), {"remote"})

    def test_redacts_addresses_and_never_reuses_previous_settings(self):
        with tempfile.TemporaryDirectory() as d:
            state = fm.Monitor(Path(d))
            c = config(label="Studio", remember=True, alias="alias1",
                       nodes=[{"port": "8900", "expected": "192.0.2.13"}])
            state.configure(c)
            self.assertTrue(fm.Monitor(Path(d)).saved())
            self.assertFalse(fm.Monitor(Path(d)).snapshot()["running"])
            for secret in ["192.0.2", "127.0.0", "8900", "alias1"]:
                self.assertNotIn(secret, json.dumps(state.snapshot()))
            state.configure(config())
            self.assertFalse(state.saved())

    def test_two_nodes_have_independent_events_and_no_repeated_alerts(self):
        book = fm.Book(config(nodes=[{"port": "8401", "expected": "192.0.2.5"}, {"port": "8402"}]))
        for t in (0, 60, 120, 180):
            book.add(t, dict(local=20, remote=None, nodes=["mismatch", "partial"]))
            if t == 0:
                self.assertEqual(book.active, {"node0": "mismatch"})
        self.assertEqual(len(book.events), 2)
        book.add(240, dict(local=20, remote=None, nodes=["match", "seen"]))
        self.assertFalse(book.active)
        self.assertEqual(sum(e["state"] == "clear" for e in book.events), 2)

    def test_resource_and_carrier_alarms_do_not_leak_server_data(self):
        targets = ["192.0.2.9@443", "192.0.2.3@443", ""]
        c = config(alias="myhost",areas=[{"name": "A", "targets": targets}])
        book = fm.Book(c)
        source = dict(cpu=12, mem=90, disk=40, ram=1024, size=25, uptime=121,
                      load=0.2, rx=10, tx=20, hostname="private.example", lanes=[53, 330, None])
        safe = fm.validated_remote(json.dumps(source), targets)
        for n in range(4):
            book.add(60*n, dict(local=200, remote=safe, nodes=[None, None]))
        result = book.summary(500)
        self.assertEqual(result["active"], {"line1":"slow", "mem":"high"})
        self.assertTrue(result["stale"])
        self.assertNotIn("private.example", json.dumps(result))
        self.assertNotIn("192.0.2", json.dumps(result))
        for key, bad in (("cpu", float("nan")), ("lanes", [12]), ("lanes", ["X", 0, None])):
            with self.subTest(key=key), self.assertRaises(ValueError):
                fm.validated_remote(json.dumps(dict(source, **{key:bad})), targets)

    def test_linux_metrics_and_carrier_order_with_an_isolated_proc_tree(self):
        with tempfile.TemporaryDirectory() as d, socket.socket() as s:
            root = Path(d)
            (root/"net").mkdir()
            (root/"stat").write_text("cpu 10 20 30 600 0 0 0 0 0 0")
            (root/"net"/"dev").write_text("header\nheader\neth0: 77 0 0 0 0 0 0 0 66")
            (root/"meminfo").write_text("MemTotal: 1024000 kB\nMemAvailable: 256000 kB")
            (root/"loadavg").write_text("0.15 0.2 0.6")
            (root/"uptime").write_text("4500.26 100000.12")
            s.bind(("127.0.0.1", 0))
            s.listen()
            target = "127.0.0.1@" + str(s.getsockname()[1])
            row = agent.measure(["", target, ""], root)
            self.assertEqual(row["ram"],1000)
            self.assertEqual(row["mem"],75.0)
            self.assertEqual(row["uptime"],4500)
            self.assertEqual(row["load"],0.15)
            self.assertIsNone(row["lanes"][0])
            self.assertGreaterEqual(row["lanes"][1],0)
            self.assertIsNone(row["lanes"][2])

    def test_sleeping_does_not_count_as_failed_connections(self):
        from datetime import datetime
        book = fm.Book(config())
        day = datetime(2026, 1, 15)
        for hour,minute,ms in [(14,0,10),(16,59,-1),(17,0,20),(19,2,50),(23,1,-1)]:
            at = int(day.replace(hour=hour,minute=minute).timestamp())
            book.add(at,dict(local=ms,remote=None,nodes=[None,None]))
        self.assertEqual(book.summary(at)["days"],{"2026-01-15":[[1,2],[1,1]]})
        book.add(at+8*86400,dict(local=22,remote=None,nodes=[None,None]))
        self.assertEqual(book.summary(at+8*86400)["total"],1)

    def test_an_untrusted_site_cannot_control_or_read_the_server(self):
        with tempfile.TemporaryDirectory() as d:
            web = fm.serve(fm.Monitor(Path(d)))
            thread = threading.Thread(target=web.serve_forever, daemon=True)
            thread.start()
            try:
                conn = http.client.HTTPConnection(*web.server_address, timeout=4)
                def status(path, **headers):
                    conn.request("POST", path, b"{}", headers)
                    response = conn.getresponse()
                    response.read()
                    return response.status
                self.assertEqual(status("/state"), 403)
                auth = {"X-Session": web.secret, "Content-Type": "application/json", "Origin": web.origin}
                self.assertEqual(status("/state", **auth), 200)
                self.assertEqual(status("/start", **dict(auth, Origin="https://example.org")), 403)
                self.assertEqual(status("/state", **dict(auth, Host="example.org")), 403)
                self.assertEqual(status("/start", **auth), 400)
                self.assertEqual(status("/../private", **auth), 404)
                conn.close()
            finally:
                web.shutdown()
                web.server_close()
