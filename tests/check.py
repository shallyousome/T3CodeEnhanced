"""Offline checks for a source checkout or an extracted release."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import frostline
import source_zip


class ReleaseChecks(unittest.TestCase):
    def test_source_inventory(self):
        for name in source_zip.FILES:
            self.assertTrue(source_zip.checked(name), name)
        for folder in ("src", "patches", "screenshots", "scripts", "tests"):
            actual = {p.relative_to(ROOT).as_posix() for p in (ROOT / folder).rglob("*")
                      if p.is_file() and "__pycache__" not in p.parts}
            self.assertEqual(actual, {x for x in source_zip.FILES if x.startswith(folder + "/")})

    def test_patch_scope(self):
        patch = ROOT / "patches/sidebar.patch"
        rows = subprocess.check_output(["git", "apply", "--numstat", str(patch)],
                                       cwd=ROOT, text=True).splitlines()
        paths = {r.split("\t")[-1] for r in rows}
        self.assertEqual(paths, set(frostline.LOCK["files"]))
        for path in paths:
            self.assertRegex(path, r"^apps/web/src/components/(sidebar/)?Sidebar[\w.]*\.tsx$")
        self.assertNotIn("GIT binary patch", patch.read_text(encoding="utf-8"))

    def test_isolation(self):
        text = "\n".join((ROOT / "src" / name).read_text(encoding="utf-8")
                         for name in frostline.MODULES)
        self.assertIn("frostline:layout:v1", text)
        self.assertNotRegex(text, r"\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon)\s*\(")
        self.assertNotIn("http://", text)
        self.assertIn("T3 Tools Inc.", (ROOT / "LICENSE").read_text(encoding="utf-8"))

    def test_docs(self):
        for name in (file for file in source_zip.FILES if file.endswith(".md")):
            body = (ROOT / name).read_text(encoding="utf-8")
            if name.startswith("README"):
                self.assertIn(frostline.LOCK["tag"], body)
                suffix = ".zh-CN" if ".zh-CN" in name else ""
                for shot in ("sidebar", "group"):
                    self.assertIn(f'src="screenshots/{shot}{suffix}.png"', body)
            anchors = {"#" + title.lower().replace(" ", "-")
                       for title in re.findall(r"^## (.+)$", body, re.M)}
            for path in re.findall(r'\]\(([^)]+)\)|src="([^"]+)"', body):
                link = "".join(path)
                if link.startswith("#"):
                    self.assertIn(link, anchors)
                elif "://" not in link:
                    self.assertIn(link, source_zip.FILES)


if __name__ == "__main__":
    unittest.main()
