"""Guards the name signals that keep rayyankhan.dev ahead of a namesake on "Rayyan Khan" searches.

    python tests/test_name.py      (run after tools/build_pages.py)
"""
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build_pages as bp  # noqa: E402


def persons(page: str) -> list:
    html = (ROOT / page).read_text(encoding="utf-8")
    found = []
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        data = json.loads(block)
        for node in data.get("@graph", [data]):
            if node.get("@type") == "Person":
                found.append(node)
            main = node.get("mainEntity")
            if isinstance(main, dict) and main.get("@type") == "Person":
                found.append(main)
    return found


class NameSignals(unittest.TestCase):
    home = (ROOT / "index.html").read_text(encoding="utf-8")

    def test_home_title_leads_with_the_bare_name_and_keeps_the_full_one(self):
        title = re.search(r"<title>(.*?)</title>", self.home).group(1)
        self.assertTrue(title.startswith("Rayyan Khan"), title)
        self.assertIn(bp.NAME, title)

    def test_home_says_rayyan_khan_and_johar_town_in_visible_text(self):
        lede = re.search(r'<p class="lede">(.*?)</p>', self.home, re.S).group(1)
        self.assertIn("(Rayyan Khan)", lede)
        self.assertIn("Johar Town", lede)

    def test_every_person_schema_uses_the_one_sameas_list(self):
        for page in ("index.html", "about.html"):
            people = persons(page)
            self.assertTrue(people, f"no Person schema on {page}")
            for p in people:
                self.assertEqual(p["sameAs"], bp.SAME_AS, page)


if __name__ == "__main__":
    unittest.main()
