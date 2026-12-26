#!/usr/bin/env python3
"""Open every source page and confirm that the quotes in data.js and MISSING-STORY.md are really there.
Also count the public case studies again, because MISSING-STORY.md and INTERVIEW-GUIDES.md say what none of them shows."""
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


guide = (Path(__file__).parent / "INTERVIEW-GUIDES.md").read_text()
# INTERVIEW-GUIDES.md tells these stories in its own words. These are the words on the page behind each one.
GUIDE = {
 "ids-imaging-developments-systems": ["We have to be able to deliver"],
 "swoboda": ["short-term bottlenecks become easier to avoid"],
 "leuze": ["benchmark of 44 items", "10% savings potential"],
 "fluidra": ["cross-referenced against EMS-reported costs"],
 "alps-alpine": ["so that we can win the business"],
 "nordes-ems": ["could cost us real money or even a customer", "helps us win a project"],
 "sigmatron-international": ["We thought we understood our true burdened labor rates", "a core team of four"],
 "datalink-revenue-growth": ["Three years into using Luminovo", "40% to 63%"],
 "intus-elektronik": ["we lose significantly fewer projects"],
 "lacon": ["helped us win more proposals"],
 "tq-group": ["audit readiness is available at any time without preparation"],
 "grossenbacher-systeme-ag": ["the transparency and audit readiness we’re building now"],
 "nova-engineering": ["one of their biggest customers on the customer portal"],
}


def flat(s):
    return re.sub(r"\W+", "", norm(s)).lower()


def claim(c):
    try:
        return [] if flat(c[0]) in flat(text(get(c[1]))) else [f"MISSING-STORY.md: not on {c[1]}: {c[0]}"]
    except Exception as e:
        return [f"MISSING-STORY.md: did not open: {c[1]} ({e})"]


def told_in_guide(item):
    sid, words = item
    try:
        page = flat(text(get(BASE + sid)))
    except Exception as e:
        return [f"INTERVIEW-GUIDES.md: did not open: {sid} ({e})"]
    return [f"INTERVIEW-GUIDES.md: not on {sid}: {w}" for w in words if flat(w) not in page]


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
    first, second, third, fourth = pool.map(check, jobs), pool.map(claim, claims), pool.map(story, ids), pool.map(told_in_guide, GUIDE.items())
    res, told, all_ = list(first), [b for r in second for b in r], list(third)
    told += [b for r in fourth for b in r]
bad = rules() + [b for r, _ in res for b in r] + told
bad += [f"{s}: could not read the story ({f})" for s, k, f in all_ if not k]
makers = [s for s, k, _ in all_ if k in ("OEM", "Automotive supplier")]
speaks = [s for s, k, f in all_ if k and f]
if f"all {len(ids)} public stories" not in note or len(makers) != 5:
    bad.append(f"MISSING-STORY.md is out of date: {len(ids)} stories, {len(makers)} from manufacturers")
if f"all {len(ids)} public stories" not in guide:
    bad.append(f"INTERVIEW-GUIDES.md is out of date: there are {len(ids)} stories now. Read the new ones first")
linked = set(re.findall(r"/customers/case-studies/([a-z0-9-]+)", guide))
if linked != set(GUIDE):
    bad.append("INTERVIEW-GUIDES.md: stories without a check: " + ", ".join(sorted(linked ^ set(GUIDE))))
if speaks:
    bad.append("MISSING-STORY.md is out of date: finance appears in " + ", ".join(speaks))
print("\n".join(bad) or f"OK: {sum(n for _, n in res)} quotes found on {len(jobs)} pages\nOK: {len(claims)} claims about the missing story, {len(ids)} stories read, {len(makers)} from manufacturers, none mentions finance\nOK: {len(GUIDE)} stories behind the interview guides")
sys.exit(bool(bad))
