"""No external network traffic. Exercise only loopback or synthetic samples."""
import datetime as dt
import json
from pathlib import Path
import socket
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import week_watch as watch


class FirstWeek(unittest.TestCase):
    def test_boundaries_and_clock(self):
        def stamp(h):
            return int(dt.datetime(2026, 1, 5, h, tzinfo=watch.BEIJING).timestamp())
        self.assertEqual([watch.period(stamp(h), watch.BEIJING)[1] for h in (13,14,16,17,18,19,22,23)],
                         [watch.BANDS[i] for i in (2,0,0,2,2,1,1,2)])
        g = watch.groups(stamp(14), 10080, 60, watch.BEIJING, [])
        self.assertEqual([g[b]["planned"] for b in watch.BANDS], [1260,1680,7140])
        self.assertTrue(all(not d["tcp"]["n"] for d in g.values()))

    def test_different_denominators(self):
        data = watch.stats([
            dict(ping=None, tcp=1200, router=1, control=40),
            dict(ping=None, tcp=None, router=None, control=30),
            dict(ping=None, tcp=150, router="unknown", control=33),
            dict(ping="unknown", tcp="unknown"),
        ])
        self.assertEqual((data["paired"], data["alone"], data["slow"]), (2,1,1))
        self.assertEqual(data["tcp"]["n"], 3)
        self.assertEqual(data["tcp"]["ok"], 2)
        self.assertEqual(data["tcp"]["median"], 675)
        self.assertEqual(data["tcp"]["p95"], 1200)

    def test_sleep_does_not_replay_and_stop_is_final(self):
        now = [1234567890]
        def suspend(delay):
            now[0] += delay + 120
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            state = watch.run(root, lambda: dict(ping=None, tcp=40), 4, 60, watch.BEIJING,
                              lambda: now[0], suspend)
            self.assertEqual(state, "done")
            log = (root / "samples.jsonl").read_text().splitlines()
            self.assertEqual([json.loads(line)["slot"] for line in log], [0,3])
            text = (root / "week.html").read_text(encoding="utf8")
            self.assertIn("2/4", text)
            self.assertNotIn('http-equiv="refresh"', text)
            self.assertNotIn("http://", text)

    def test_explicit_stop(self):
        with tempfile.TemporaryDirectory() as tmp:
            def stop():
                raise KeyboardInterrupt
            root = Path(tmp)
            self.assertEqual(watch.run(root, stop, 60, 60, None), "stopped")
            self.assertIn("Stopped", (root / "week.html").read_text(encoding="utf8"))

    def test_loopback_only_and_no_address_in_output(self):
        with socket.socket() as s, tempfile.TemporaryDirectory() as tmp, patch.object(watch, "ping", return_value=1):
            s.bind(("127.0.0.1", 0))
            s.listen()
            root = Path(tmp)
            self.assertEqual(watch.run(root, lambda: watch.sample(*s.getsockname()), 1, 60, None), "done")
            for path in root.iterdir():
                self.assertNotIn("127.0.0.1", path.read_text(encoding="utf8"))
            self.assertIsInstance(json.loads((root / "samples.jsonl").read_text())["tcp"], float)

    def test_input(self):
        for invalid in ("host@443", "10.0.0.1", "10.0.0.1@0", "10.0.0.1@65536", "224.0.0.1@80", "::1@80"):
            with self.assertRaises(ValueError):
                watch.endpoint(invalid)
        self.assertEqual(watch.endpoint("192.0.2.1@443"), ("192.0.2.1",443))
