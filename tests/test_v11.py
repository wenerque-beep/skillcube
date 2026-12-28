import json
import unittest
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
KITS = ROOT / "kits"
POOL_REL = Path("data/capsule-pool.json")


def _hidden(parts):
    return any(part.startswith(".") for part in parts)


def _source_files(root):
    files = {}
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(root)
        if _hidden(rel.parts):
            continue
        files[rel.as_posix()] = path.read_bytes()
    return files


def _zip_files(zip_path, source_name):
    with zipfile.ZipFile(zip_path, "r") as archive:
        entries = []
        for info in archive.infolist():
            if info.is_dir():
                continue
            name = info.filename.replace("\\", "/")
            parts = PurePosixPath(name).parts
            if name.startswith("/") or ".." in parts:
                raise AssertionError(f"unsafe zip path: {name!r}")
            if not parts or _hidden(parts):
                continue
            entries.append((info, parts))

        strip_root = bool(entries) and all(
            len(parts) > 1 and parts[0] == source_name
            for _, parts in entries
        )
        files = {}
        for info, parts in entries:
            rel = PurePosixPath(*(parts[1:] if strip_root else parts)).as_posix()
            if rel in files:
                raise AssertionError(f"duplicate zip entry: {rel!r}")
            files[rel] = archive.read(info)
        return files


class V11DistributionTest(unittest.TestCase):
    def _find_kit_dir(self, stem):
        self.assertTrue(KITS.is_dir(), f"missing kits directory: {KITS}")
        direct = KITS / stem
        if direct.is_dir() and not _hidden(direct.relative_to(KITS).parts):
            return direct

        hits = [
            path
            for path in KITS.rglob("*")
            if path.is_dir()
            and path.name == stem
            and not _hidden(path.relative_to(KITS).parts)
        ]
        if len(hits) != 1:
            self.fail(f"expected one kits source for {stem!r}, found {len(hits)}")
        return hits[0]

    def test_two_dist_zips_match_kits_sources(self):
        self.assertTrue(DIST.is_dir(), f"missing dist directory: {DIST}")
        zips = sorted(
            path
            for path in DIST.rglob("*.zip")
            if path.is_file()
            and not _hidden(path.relative_to(DIST).parts)
        )
        self.assertEqual(
            len(zips),
            2,
            "expected exactly two visible zip files under dist",
        )

        sources = set()
        for zip_path in zips:
            with self.subTest(zip=zip_path.relative_to(ROOT).as_posix()):
                kit_dir = self._find_kit_dir(zip_path.stem)
                self.assertNotIn(kit_dir, sources)
                sources.add(kit_dir)

                source_files = _source_files(kit_dir)
                self.assertTrue(source_files, f"empty kits source: {kit_dir}")
                zipped_files = _zip_files(zip_path, kit_dir.name)

                self.assertEqual(
                    set(zipped_files),
                    set(source_files),
                    "zip entry set differs from kits source",
                )
                for rel, expected in source_files.items():
                    self.assertEqual(
                        zipped_files[rel],
                        expected,
                        f"byte mismatch: {rel}",
                    )

    def test_capsule_pool_arrays(self):
        paths = [ROOT / "public" / POOL_REL, DIST / POOL_REL]
        for path in paths:
            with self.subTest(pool=path.relative_to(ROOT).as_posix()):
                self.assertTrue(path.is_file(), f"missing pool: {path}")
                data = json.loads(path.read_text(encoding="utf-8"))
                self.assertIsInstance(data, list)
                self.assertGreaterEqual(len(data), 12)

                seen_ids = set()
                for index, item in enumerate(data):
                    self.assertIsInstance(item, dict, f"item {index}")
                    self.assertEqual(set(item), {"id", "title", "url", "use", "tag"})

                    item_id = item["id"]
                    self.assertIsInstance(item_id, str)
                    self.assertTrue(item_id.strip())
                    self.assertNotIn(item_id, seen_ids, f"duplicate id: {item_id!r}")
                    seen_ids.add(item_id)

                    for field in ("use", "tag"):
                        for lang in ("en", "zh"):
                            self.assertTrue(item[field][lang].strip())
                    title = item["title"]
                    self.assertIsInstance(title, dict)
                    self.assertEqual(set(title), {"en", "zh"})
                    for lang in ("en", "zh"):
                        self.assertIsInstance(title[lang], str)
                        self.assertTrue(title[lang].strip())

                    self.assertIsInstance(item["url"], str)
                    self.assertTrue(item["url"].strip())

    def test_dist_redirects(self):
        path = DIST / "_redirects"
        self.assertTrue(path.is_file(), f"missing redirects: {path}")
        self.assertEqual(
            path.read_text(encoding="utf-8").strip(),
            "/* /index.html 200",
        )


if __name__ == "__main__":
    unittest.main()
