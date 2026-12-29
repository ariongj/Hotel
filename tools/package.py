#!/usr/bin/env python3
"""Export the hotel website from index.html with Python 3 and no dependencies.

python3 tools/package.py                         # Portable HTML and uncompressed ZIP
python3 tools/package.py --output-dir previews   # Same pair in another directory
python3 tools/package.py --offline demo.html     # One file with embedded photographs
"""

import argparse
import base64
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile, ZipInfo, ZIP_STORED


ROOT = Path(__file__).resolve().parents[1]
LIVE = "https://ariongj.github.io/Hotel/"
NAME = "Global-Hotel.html"
MIME = {
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".js": "text/javascript",
}


def data_uri(path):
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{MIME[path.suffix]};base64,{encoded}"


def local_path(url, parent=ROOT):
    ref = urlsplit(url)
    if ref.scheme or ref.netloc or not ref.path:
        raise ValueError(f"Expected a local file, got {url!r}")
    path = (parent / ref.path).resolve()
    path.relative_to(ROOT)
    return path


def asset_source(offline):
    if not offline:
        return f"const asset = path => '{LIVE}' + path"
    files = {
        path.relative_to(ROOT).as_posix(): data_uri(path)
        for folder in ("images", "textures")
        for path in sorted((ROOT / folder).rglob("*"))
        if path.suffix in (".jpg", ".webp")
    }
    return "const hotelFiles = " + json.dumps(files) + "\nconst asset = path => hotelFiles[path]"


def inline_css(path):
    def resource(match):
        url = match[1]
        if url.startswith(("#", "data:")):
            return match[0]
        return "url(" + data_uri(local_path(url, path.parent)) + ")"

    css = path.read_text(encoding="utf-8")
    css = re.sub(r"""url\(\s*['"]?([^'"\s)]+)['"]?\s*\)""", resource, css)
    return f"<style>\n{css}\n</style>"


def inline_script(path, offline):
    js = path.read_text(encoding="utf-8")
    if path.name == "data.js":
        marker = "const asset = path => path"
        if js.count(marker) != 1:
            raise ValueError(f"Expected one asset helper in {path}")
        js = js.replace(marker, asset_source(offline))
    elif path.name == "viewer.js":
        # Keep the renderer lazy. A data URL works in file:// without a local server.
        marker = "import('./engine.js')"
        if js.count(marker) != 1:
            raise ValueError(f"Expected one bundled engine import in {path}")
        engine = data_uri(path.with_name("engine.js"))
        js = js.replace(marker, f"import('{engine}')")
    elif path.name == "main.js":
        # A copied tour link must point to the public site, never to a local file.
        js = js.replace("photographic||location.protocol==='file:'", "photographic")
        marker = f"new URL(location.protocol==='file:'?'{LIVE}':location.href)"
        js = js.replace(marker, f"new URL('{LIVE}')")
    # The HTML parser ends a script even when its closing tag is inside a string.
    js = re.sub(r"</script", lambda _: r"<\/script", js, flags=re.I)
    return f"<script>\n{js}\n</script>"


def build(offline=False):
    def inline(match):
        tag = match[0]
        attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
        if tag.startswith("<script"):
            return inline_script(local_path(attrs["src"]), offline)
        rel = attrs.get("rel")
        if rel in ("preload", "modulepreload", "preconnect", "dns-prefetch"):
            return ""
        if rel == "stylesheet":
            return inline_css(local_path(attrs["href"]))
        if rel == "icon":
            return tag.replace(attrs["href"], data_uri(local_path(attrs["href"])))
        return tag

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    # Replace only resource tags, preserving the document metadata, JSON-LD,
    # inline SVG filter and relative in-page anchors.
    html = re.sub(r'<link\b[^>]*>|<script\b[^>]*\bsrc="[^"]+"[^>]*>\s*</script>', inline, html)
    notices = [ROOT / "src/THREE-LICENSE.txt", *sorted((ROOT / "fonts").glob("OFL-*.txt"))]
    licenses = "\n\n".join(path.read_text(encoding="utf-8") for path in notices)
    html = html.replace("</body>", "<!-- Third-party licenses\n" + licenses + "\n-->\n</body>")
    return ("\n".join(line.rstrip() for line in html.splitlines())+"\n").encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description="Build the Global Hotel portable preview.")
    dest = parser.add_mutually_exclusive_group()
    dest.add_argument("--output-dir", type=Path, default=ROOT, help="directory for HTML and ZIP")
    dest.add_argument("--offline", type=Path, metavar="FILE", help="write only a standalone offline HTML")
    args = parser.parse_args()
    output = args.offline or (args.output_dir / NAME)
    if output.resolve() == ROOT / "index.html":
        parser.error("Choose a destination other than the website's source index.html")
    content = build(offline=args.offline is not None)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(content)
    print(f"Wrote {output} ({len(content):,} bytes)")
    if args.offline is None:
        archive = output.with_suffix(".zip")
        # A fixed timestamp and a single stored member keep the archive reproducible.
        with ZipFile(archive, "w") as bundle:
            bundle.writestr(ZipInfo(NAME), content, compress_type=ZIP_STORED)
        print(f"Wrote {archive}")


if __name__ == "__main__":
    main()
