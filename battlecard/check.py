#!/usr/bin/env python3
"""Open every page linked on the battlecard and confirm that the exact words behind each claim are still there.
A page that blocks scripts is listed as not checked. It never counts as confirmed."""
import concurrent.futures, html, re, sys, urllib.error
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "radar"))
from radar import get, norm, text  # noqa: E402

card = (Path(__file__).parent / "calcuquote.html").read_text()
links = re.findall(r'<a href="([^"]+)"( data-q="([^"]+)")?', card)
bad = ["no quote behind this link: " + u for u, q, _ in links if not q]
pages, blocked = {}, []
for url, _, quote in links:
    pages.setdefault(url, []).append(html.unescape(quote))


def check(url):
    try:
        page = norm(text(get(url)))
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 429):
            blocked.append(url)
            return []
        return ["did not open: %s (%s)" % (url, e)]
    except Exception as e:
        return ["did not open: %s (%s)" % (url, e)]
    return ["not on %s: %s" % (url, q) for q in pages[url] if norm(q) not in page]


with concurrent.futures.ThreadPoolExecutor(8) as pool:
    bad += [b for r in pool.map(check, pages) for b in r]
skipped = sum(len(pages[u]) for u in blocked)
print("\n".join(bad) or "OK: %d claims found on %d pages" % (len(links) - skipped, len(pages) - len(blocked)))
for u in blocked:
    print("NOT CHECKED: %d claims, because the site blocks scripts. Open it by hand: %s" % (len(pages[u]), u))
sys.exit(bool(bad))
