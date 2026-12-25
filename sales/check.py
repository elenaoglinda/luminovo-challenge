#!/usr/bin/env python3
"""Open every source page and confirm that the quotes in data.js and MISSING-STORY.md are really there.
Also count the public case studies again, because MISSING-STORY.md says what none of them shows."""
import concurrent.futures, re, shutil, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "radar"))
from radar import get, norm, text

src = (Path(__file__).parent / "data.js").read_text()


def rules():
    """Give the tool 14 objections and see if it hears the right one. Needs Node.js or a Mac."""
    code = "\n".join((Path(__file__).parent / f).read_text() for f in ("data.js", "engine.js", "test.js"))
    mac = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
    if Path(mac).exists():
        cmd = [mac, "-e", code]
    elif shutil.which("node"):
        cmd = ["node", "-e", code]
    else:
        print("SKIPPED: rule tests need Node.js or a Mac")
        return []
    out = subprocess.run(cmd, capture_output=True, text=True)
    said = (out.stdout + out.stderr).strip()
    if out.returncode or not said.startswith("OK"):
        return [said]
    print(said)
    return []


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


note = (Path(__file__).parent / "MISSING-STORY.md").read_text()
claims = re.findall(r'^- "(.+?)" \(\[.+?\]\((https?://\S+?)\)\)', note, re.M)


def flat(s):
    return re.sub(r"\W+", "", norm(s)).lower()


def claim(c):
    try:
        return [] if flat(c[0]) in flat(text(get(c[1]))) else [f"MISSING-STORY.md: not on {c[1]}: {c[0]}"]
    except Exception as e:
        return [f"MISSING-STORY.md: did not open: {c[1]} ({e})"]


def story(sid):
    """The company type on the page, and whether the story itself speaks of finance."""
    try:
        page = re.sub(r"\s+", " ", text(get(BASE + sid)))
    except Exception as e:
        return sid, None, str(e)
    kind = re.search(r"(EMS/OEM|EMS/ODM|E²MS|OEM|EMS|Automotive supplier) [^·]{2,70} · [A-Z][A-Za-z ]+ · \w{3} 20\d\d", page)
    body = page[kind.start():].split("More customer stories")[0] if kind else ""
    return sid, kind and kind[1], bool(re.search(r"\bCFO\b|\bfinance\b|\bcontrolling\b", body, re.I))


ids = sorted(set(re.findall(r"/customers/case-studies/([a-z0-9-]+)", get(BASE.rstrip("/")))))
with concurrent.futures.ThreadPoolExecutor(8) as pool:
    first, second, third = pool.map(check, jobs), pool.map(claim, claims), pool.map(story, ids)
    res, told, all_ = list(first), [b for r in second for b in r], list(third)
bad = rules() + [b for r, _ in res for b in r] + told
bad += [f"{s}: could not read the story ({f})" for s, k, f in all_ if not k]
makers = [s for s, k, _ in all_ if k in ("OEM", "Automotive supplier")]
speaks = [s for s, k, f in all_ if k and f]
if f"all {len(ids)} public stories" not in note or len(makers) != 5:
    bad.append(f"MISSING-STORY.md is out of date: {len(ids)} stories, {len(makers)} from manufacturers")
if speaks:
    bad.append("MISSING-STORY.md is out of date: finance appears in " + ", ".join(speaks))
print("\n".join(bad) or f"OK: {sum(n for _, n in res)} quotes found on {len(jobs)} pages\nOK: {len(claims)} claims about the missing story, {len(ids)} stories read, {len(makers)} from manufacturers, none mentions finance")
sys.exit(bool(bad))
