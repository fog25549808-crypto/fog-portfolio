"""Dependency-free checks for the published static site (Python 3.8+)."""
import argparse
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent.parent


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.runtime = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {"script", "img", "iframe", "source"} and attrs.get("src"):
            self.runtime.append(attrs["src"])
        if tag == "link" and attrs.get("rel") in {"stylesheet", "icon", "manifest"}:
            self.runtime.append(attrs["href"])


def check(base_url=None):
    manifest = json.loads((ROOT / "arcade/UPSTREAM.json").read_text(encoding="utf-8"))
    for entry in manifest["files"]:
        path = ROOT / entry["file"]
        assert hashlib.sha256(path.read_bytes()).hexdigest() == entry["sha256"], str(path)
    files = {"index.html", "README.md"}
    for directory in ("assets", "arcade", "archive"):
        files.update(p.relative_to(ROOT).as_posix() for p in (ROOT / directory).rglob("*") if p.is_file())
    for rel in sorted(files):
        path = ROOT / rel
        if path.suffix == ".html":
            parser = References()
            parser.feed(path.read_text(encoding="utf-8"))
            for ref in parser.runtime:
                parts = urlsplit(ref)
                if parts.scheme == "data":
                    continue
                assert not parts.scheme and not parts.netloc, (rel, "external runtime resource", ref)
                if not parts.path:
                    continue
                resolved = (path.parent / unquote(parts.path)).resolve()
                assert ROOT in resolved.parents, (rel, ref, "outside site")
                assert resolved.is_file(), (rel, "missing resource", ref)
        if base_url:
            with urlopen(urljoin(base_url.rstrip("/") + "/", rel), timeout=30) as response:
                assert response.status == 200, (rel, response.status)
                assert response.read() == path.read_bytes(), (rel, "remote bytes differ")
    for slug in ("2048", "packabunchas", "black-hole-square", "shuttledeck", "space-garden"):
        assert (ROOT / "arcade" / slug / "index.html").is_file()
        assert (ROOT / "arcade" / slug / ("LICENSE.txt" if slug == "2048" else "LICENSE")).is_file()
    print(json.dumps({"runtime_files": len(files), "upstream_hashes": len(manifest["files"]),
                      "remote_checked": bool(base_url), "status": "passed"}, ensure_ascii=False))


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--url", help="Optional HTTP origin; compare every published resource byte-for-byte.")
    check(args.parse_args().url)
