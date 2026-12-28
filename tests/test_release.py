"""Offline release checks. Run after npm run build from the project root."""

import datetime as dt
from io import BytesIO
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from scripts import fetch_github_digest as digest


class ReleaseTest(unittest.TestCase):
    def test_archive_matches_sources(self):
        kit = "wechat-baijiahao-writer"
        path = Path("downloads", kit + ".zip")
        self.assertEqual((Path("public") / path).read_bytes(), (Path("dist") / path).read_bytes())
        with ZipFile(Path("dist") / path) as archive:
            self.assertIsNone(archive.testzip())
            expected = {kit + "/" + name for name in ("SKILL.md", "README_QUICKSTART.md", "template.html")}
            self.assertEqual(set(archive.namelist()), expected)
            for name in expected:
                self.assertEqual(archive.read(name), (Path("kits") / name).read_bytes())

    def test_refresh(self):
        seed = json.loads(Path("dist/data/daily-digest.json").read_text(encoding="utf-8"))
        today = dt.datetime.now(dt.timezone.utc).date()
        def fetch(request, timeout):
            self.assertEqual(request.get_header("Authorization"), "Bearer dummy")
            self.assertIn("pushed%3A", request.full_url)
            self.assertGreater(timeout, 0)
            item = dict(full_name="team/tool", topics=["ai-agents", "mcp"], language="Python",
                        stargazers_count=1800, pushed_at=today.isoformat() + "T01:00:00Z")
            payload = {"items": [item, dict(item, full_name="team/fork", fork=True),
                                 dict(item, full_name="team/old", pushed_at="2020-01-01T00:00:00Z")]}
            return BytesIO(json.dumps(payload).encode())

        with tempfile.TemporaryDirectory() as tmp, patch.object(digest, "OUTPUT", Path(tmp) / "data.json"), \
                patch.dict("os.environ", GITHUB_TOKEN="dummy"), patch.object(digest, "urlopen", fetch):
            digest.main()
            data = json.loads(digest.OUTPUT.read_text(encoding="utf-8"))
            self.assertEqual(set(seed), set(data))
            self.assertFalse(data["sample"])
            self.assertEqual(len(data["entries"]), 1)
            entry = data["entries"][0]
            self.assertEqual(set(entry), set(seed["entries"][0]))
            self.assertEqual(entry["url"], "https://github.com/team/tool")
            self.assertEqual(set(entry["summary"]), {"en", "zh"})
            pool_path = digest.OUTPUT.with_name("capsule-pool.json")
            pool = json.loads(pool_path.read_text(encoding="utf-8"))
            self.assertEqual(pool, digest.build_capsules(data["entries"]))
            self.assertIn(entry["url"], {item["url"] for item in pool})
            with patch.object(Path, "replace", side_effect=AssertionError("Unexpected rewrite")):
                digest.main()
            with patch.object(digest, "search", return_value=[]), self.assertRaises(RuntimeError):
                digest.main()
            self.assertEqual(json.loads(pool_path.read_text(encoding="utf-8")), pool)
            self.assertEqual(json.loads(digest.OUTPUT.read_text(encoding="utf-8")), data)


if __name__ == "__main__":
    unittest.main()
