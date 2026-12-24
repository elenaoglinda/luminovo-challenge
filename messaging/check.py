#!/usr/bin/env python3
"""Open every page linked in EVIDENCE.md and and AUDIT.md and confirm that the quote in front of it is really there."""
import concurrent.futures, re, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "radar"))
from radar import get, norm, text

pages, n = {}, 0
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
    except Exception as e:
        return [f"did not open: {url} ({e})"]
    return [f"not on {url}: {q}" for q in pages[url] if flat(q) not in page]


with concurrent.futures.ThreadPoolExecutor(6) as pool:
    bad = [b for r in pool.map(check, pages) for b in r]
print("\n".join(bad) or f"OK: {n} quotes found on {len(pages)} pages")
sys.exit(bool(bad))
