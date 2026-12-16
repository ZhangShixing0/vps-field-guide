"""Synthetic registry and routing responses only. No requests leave the test runner."""
from contextlib import redirect_stdout
from http.client import IncompleteRead
import io
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
from urllib.request import Request

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import ip_evidence as ip


class ExitRecords(unittest.TestCase):
    def setUp(self):
        self.addr = ip.public_address("1.1.1.1")
        self.directory = {"services": [
            [["1.0.0.0/8"], ["https://rdap.arin.net/registry/"]],
            [["1.1.1.0/24"], ["http://example.invalid/", "https://rdap.apnic.net/"]]
        ]}
        self.record = {"startAddress": "1.1.1.0", "endAddress": "1.1.1.255",
                       "name": "TEST-NET", "remarks": "confidential"}
        self.bgp = {"status": "ok", "data": {"prefix": "1.1.1.0/24", "asns": ["123", 456]}}

    def lookup(self, url):
        if url.startswith("https://data.iana.org/"):
            return self.directory
        if url.startswith("https://stat.ripe.net/"):
            return self.bgp
        self.assertEqual(url, "https://rdap.apnic.net/ip/1.1.1.1")
        return self.record

    def results(self):
        return [value for _, value in ip.check(self.addr, self.lookup)]

    def test_rejects_local_special_and_non_address_inputs(self):
        for value in ("127.0.0.1", "192.168.0.1", "224.1.1.1", "::1", "::ffff:1.1.1.1",
                      "2001:db8::1", "1.1.1.1:443", "example.invalid", "fe80::1%lo"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                ip.public_address(value)

    def test_no_contact_before_consent_and_validation(self):
        for inputs in ([""], ["yes"], ["YES", "localhost"]):
            with patch("builtins.input", side_effect=inputs), patch.object(ip, "check") as check:
                with redirect_stdout(io.StringIO()):
                    ip.main()
                check.assert_not_called()

    def test_longest_prefix_and_only_public_fields(self):
        self.assertEqual(self.results(), ["TEST-NET", "AS123, AS456"])
        self.record["name"] = "unexpected\nlink"
        self.assertIn("Unknown", self.results()[0])

    def test_discard_unrelated_ranges_and_invalid_origins(self):
        self.record["endAddress"] = "1.1.1.0"
        self.bgp["data"]["prefix"] = "1.1.2.0/24"
        self.assertTrue(all("Unknown" in r for r in self.results()))
        self.bgp["data"] = {"prefix": "1.1.1.0/24", "asns": ["-1"]}
        self.assertIn("Unknown", self.results()[1])

    def test_ipv6_bootstrap_and_route(self):
        addr = ip.public_address("2606:4700:4700::1111")
        def answer(url):
            if url.endswith("ipv6.json"):
                return {"services": [[["2606::/16"], ["https://rdap.arin.net/registry/"]]]}
            if "rdap.arin.net/" in url:
                return {"startAddress": str(addr), "endAddress": str(addr), "handle": "TEST6"}
            return {"status": "ok", "data": {"prefix": "2606:4700::/32", "asns": [123]}}
        self.assertEqual([v for _, v in ip.check(addr, answer)], ["TEST6", "AS123"])

    def test_failures_are_independent(self):
        for error in (TimeoutError(), IncompleteRead(b"")):
            def read(url):
                if "iana.org/" in url:
                    raise error
                return self.lookup(url)
            results = [v for _, v in ip.check(self.addr, read)]
            self.assertIn("Unknown", results[0])
            self.assertEqual(results[1], "AS123, AS456")
        self.bgp = None
        self.assertEqual(self.results()[0], "TEST-NET")
        self.assertIn("Unknown", self.results()[1])

    def test_redirects_and_bootstrap_fail_closed(self):
        for url in ("http://rdap.arin.net/", "https://rdap.arin.net.example.invalid/",
                    "https://other@rdap.arin.net/", "https://127.0.0.1/", "https://rdap.arin.net:444/"):
            with self.assertRaises(ValueError):
                ip.allow(url, ip.HOSTS)
        with self.assertRaises(ValueError):
            ip.RegistryRedirect().redirect_request(Request("https://stat.ripe.net/"), None,
                                                   302, "", {}, "https://rdap.arin.net/")
        self.directory["services"][1][1] = ["https://example.invalid/"]
        self.assertIn("Unknown", self.results()[0])
