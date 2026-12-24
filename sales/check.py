#!/usr/bin/env python3
"""Open every source page and confirm that each quote in data.js is really there."""
import concurrent.futures, re, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "radar"))
from radar import get, norm, text

src = (Path(__file__).parent / "data.js").read_text()
BASE = "https://luminovo.com/customers/case-studies/"
stories = re.split(r'\{id:"', src.split("industries:")[0])[1:]
jobs = [(s.split('"')[0], [p for q in re.findall(r' q:"((?:[^"\\]|\\.)*)"', s) for p in q.replace('\\"', '"').split(' … ')]) for s in stories]


def check(job):
    sid, quotes = job
    try:
        page = norm(text(get(BASE + sid)))
    except Exception as e:
        return [f"{sid}: page did not open ({e})"], len(quotes)
    return [f"{sid}: not on the page: {q}" for q in quotes if norm(q) not in page] + ([] if quotes else [f"{sid}: no quote"]), len(quotes)


with concurrent.futures.ThreadPoolExecutor(6) as pool:
    res = list(pool.map(check, jobs))
bad = [b for r, _ in res for b in r]
print("\n".join(bad) or f"OK: {sum(n for _, n in res)} quotes found on {len(jobs)} pages")
sys.exit(bool(bad))
