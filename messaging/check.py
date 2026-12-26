#!/usr/bin/env python3
"""Open every page linked in EVIDENCE.md and AUDIT.md and confirm that the quote in front of it is really there.
A page that blocks scripts is listed as not checked. It never counts as confirmed.
Also confirm that the website errors listed in AUDIT.md are still there, so a fixed one can be taken off the list."""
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


# In the table of website errors, each link is followed by the wrong text in backticks.
audit = (here / "AUDIT.md").read_text()
table = audit.split("## Errors to fix right away")[1].split("\n## ")[0]
errors = [(url, wrong) for row in table.splitlines() if row.startswith("| ")
          for url, after in re.findall(r"\]\((https?://\S+?)\)([^\[]*)", row) for wrong in re.findall(r"`([^`]+)`", after)]


def still_wrong(item):
    url, wrong = item
    try:
        return [] if wrong in re.sub(r"\s+", " ", text(get(url))) else [f"fixed on the website, take it off the list: {wrong} on {url}"]
    except Exception as e:
        return [f"did not open: {url} ({e})"]


with concurrent.futures.ThreadPoolExecutor(6) as pool:
    bad = [b for r in pool.map(check, pages) for b in r] + [b for r in pool.map(still_wrong, errors) for b in r]
skipped = sum(len(pages[u]) for u in blocked)
print("\n".join(bad) or f"OK: {n - skipped} quotes found on {len(pages) - len(blocked)} pages\nOK: {len(errors)} website errors are still there")
for u in blocked:
    print(f"NOT CHECKED: {len(pages[u])} quotes, because the site blocks scripts. Open it by hand: {u}")
sys.exit(bool(bad))
