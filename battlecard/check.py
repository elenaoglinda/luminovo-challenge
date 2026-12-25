#!/usr/bin/env python3
"""Open every page linked on the battlecard and confirm that the exact words behind each claim are still there."""
import concurrent.futures, html, re, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "radar"))
from radar import get, norm, text  # noqa: E402

card = (Path(__file__).parent / "calcuquote.html").read_text()
links = re.findall(r'<a href="([^"]+)"( data-q="([^"]+)")?', card)
bad = ["no quote behind this link: " + u for u, q, _ in links if not q]
pages = {}
for url, _, quote in links:
    pages.setdefault(url, []).append(html.unescape(quote))


def check(url):
    try:
        page = norm(text(get(url)))
    except Exception as e:
        return ["did not open: %s (%s)" % (url, e)]
    return ["not on %s: %s" % (url, q) for q in pages[url] if norm(q) not in page]


with concurrent.futures.ThreadPoolExecutor(8) as pool:
    bad += [b for r in pool.map(check, pages) for b in r]
print("\n".join(bad) or "OK: %d claims found on %d pages" % (len(links), len(pages)))
sys.exit(bool(bad))
