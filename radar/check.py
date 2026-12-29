#!/usr/bin/env python3
"""Open every source in FOLLOW-UPS.md and confirm that the quote is really there."""
import concurrent.futures, re, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from radar import get, norm, text  # noqa: E402

claims = re.findall(r'^- "(.+?)" \(\[.+?\]\((https?://\S+?)\)\)', (Path(__file__).parent / "FOLLOW-UPS.md").read_text(), re.M)
with concurrent.futures.ThreadPoolExecutor(6) as pool:
    jobs = {u: pool.submit(lambda u=u: norm(text(get(u)))) for u in {u for _, u in claims}}
bad = []
for q, u in claims:
    try:
        if norm(q) not in jobs[u].result():
            bad.append("not on the page: %s (%s)" % (q, u))
    except Exception as e:
        bad.append("page did not open: %s (%s)" % (u, e))
print("\n".join(bad) or "OK: %d quotes behind the follow-ups found on %d pages" % (len(claims), len(jobs)))
sys.exit(bool(bad))
