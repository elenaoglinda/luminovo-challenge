#!/usr/bin/env python3
"""Open every page linked in EVIDENCE.md and AUDIT.md and confirm that the quote in front of it is really there.
A page that blocks scripts is listed as not checked. It never counts as confirmed."""
import concurrent.futures, re, sys, urllib.error
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "radar"))
from radar import get, norm, text

pages, n, blocked = {}, 0, []
here = Path(__file__).parent
for line in ((here / "EVIDENCE.md").read_text() + "\n" + (here / "AUDIT.md").read_text()).splitlines():
    urls = re.findall(r"\]\((https?://\S+?)\)", line)
    if line.startswith('- "') and urls:
        quote = re.match(r'- "((?:[^"\\]|\\.)*)"', line)[1].replace('\\"', '"')
        pages.setdefault(urls[0], []).append(quote)
        n += 1


def flat(s):
    return re.sub(r"\W+", "", norm(s)).lower()


def check(url):
    try:
        page = flat(text(get(url)))
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 429):
            blocked.append(url)
            return []
        return [f"did not open: {url} ({e})"]
    except Exception as e:
        return [f"did not open: {url} ({e})"]
    return [f"not on {url}: {q}" for q in pages[url] if flat(q) not in page]


with concurrent.futures.ThreadPoolExecutor(6) as pool:
    bad = [b for r in pool.map(check, pages) for b in r]
skipped = sum(len(pages[u]) for u in blocked)
print("\n".join(bad) or f"OK: {n - skipped} quotes found on {len(pages) - len(blocked)} pages")
for u in blocked:
    print(f"NOT CHECKED: {len(pages[u])} quotes, because the site blocks scripts. Open it by hand: {u}")
sys.exit(bool(bad))
