#!/usr/bin/env python3
"""Luminovo market radar. Python 3.9+, no packages, no API keys.

  collect        fetch every source, write runs/<UTC time>/items.json
  finish RUN     check decisions.json against items.json, write report.md

Between the two steps an agent (or a person) writes decisions.json.
See .claude/skills/radar/SKILL.md.
"""
import concurrent.futures, datetime as dt, hashlib, html, json, os, re, ssl, sys
import urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
RUNS = HERE / "runs"
VERDICTS = ("act", "watch", "ignore")
UTC = dt.timezone.utc


def tls():
    # Some Python installs ship without certificates. Fall back to the system
    # bundle; never switch verification off.
    ctx = ssl.create_default_context()
    if not ctx.get_ca_certs() and os.path.exists("/etc/ssl/cert.pem"):
        ctx.load_verify_locations("/etc/ssl/cert.pem")
    return ctx


TLS = tls()


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; market-radar/1.0)"})
    with urllib.request.urlopen(req, timeout=25, context=TLS) as r:
        return r.read().decode("utf-8", "replace")


def text(s):
    s = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", s or "")
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def item(src, title, url, date, summary=""):
    key = re.sub(r"\W+", "", title.lower()) or url
    return {"id": hashlib.sha256(key.encode()).hexdigest()[:10], "source": src["id"], "topic": src["topic"],
            "title": title, "url": url, "date": date, "summary": summary[:400]}


def parse(src, body):
    out = []
    if src["kind"] == "fedreg":
        for d in json.loads(body)["results"]:
            out.append(item(src, d["title"], d["html_url"], d["publication_date"], text(d.get("abstract"))))
    elif src["kind"] == "rss":
        for n in ET.fromstring(body.lstrip("\ufeff \r\n")).iter("item"):
            raw = n.findtext("pubDate")
            try:
                date = parsedate_to_datetime(raw).date().isoformat()
            except (TypeError, ValueError):
                date = None
            out.append(item(src, text(n.findtext("title")), (n.findtext("link") or "").strip(), date,
                            text(n.findtext("description"))))
    else:  # links: a listing page without a feed; no dates, so new = not seen before
        for href, label in re.findall(r'(?is)<a\b[^>]*href="([^"#]+)"[^>]*>(.*?)</a>', body):
            url, title = urllib.parse.urljoin(src["url"], html.unescape(href)), text(label)
            path = urllib.parse.urlparse(url).path
            if src["match"] in path and not re.search(r"/(tag|author|page|category|topic)/", path) and len(title) > 25:
                out.append(item(src, title[:200], url, None))
    return out


def collect():
    cfg = json.loads((HERE / "sources.json").read_text())
    now = dt.datetime.now(UTC)
    seen, known = {}, set()
    for f in sorted(RUNS.glob("*/items.json")):
        old = json.loads(f.read_text())
        known |= {s["source"] for s in old["sources"] if not s["error"]}
        for i in old["items"] + old["baseline"]:
            seen.setdefault(i["id"], f.parent.name)

    def one(src):
        t = dt.datetime.now(UTC)
        try:
            found, err = parse(src, get(src["url"])), None
        except Exception as e:  # one dead source must not stop the run, but it must show in the log
            found, err = [], f"{type(e).__name__}: {e}"
        return src, found, err, round((dt.datetime.now(UTC) - t).total_seconds(), 1)

    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        results = list(pool.map(one, cfg["sources"]))
    items, baseline, log, ids = [], [], [], set()
    for src, found, err, secs in results:
        cut = (now - dt.timedelta(days=src.get("max_age_days", cfg["max_age_days"]))).date().isoformat()
        n = dict(old=0, seen=0, duplicate=0, baseline=0, capped=0, new=0)
        for i in sorted(found, key=lambda i: i["date"] or "", reverse=True):
            if i["date"] and i["date"] < cut: n["old"] += 1
            elif i["id"] in seen: n["seen"] += 1
            elif i["id"] in ids: n["duplicate"] += 1
            elif src["kind"] == "links" and src["id"] not in known:
                # First look at an undated archive: remember it, but it is not news.
                n["baseline"] += 1; ids.add(i["id"]); baseline.append(i)
            elif n["new"] >= src.get("max_items", cfg["max_items"]): n["capped"] += 1
            else:
                n["new"] += 1; ids.add(i["id"]); items.append(i)
        log.append({"source": src["id"], "fetched": len(found), **n, "seconds": secs, "error": err})
    run = RUNS / now.strftime("%Y-%m-%dT%H%MZ")
    run.mkdir(parents=True, exist_ok=False)  # a run is never overwritten
    (run / "items.json").write_text(json.dumps({"collected_at": now.isoformat(timespec="seconds"), "sources": log,
                                                "items": items, "baseline": baseline}, indent=1, ensure_ascii=False) + "\n")
    for l in log:
        print(f"{l['source']:18} fetched {l['fetched']:3}  new {l['new']:3}  baseline {l['baseline']:3}  capped {l['capped']:3}  {l['error'] or ''}")
    print(f"\n{len(items)} new items -> {run}")


def norm(s):
    return re.sub(r"\W+", " ", s.translate(str.maketrans("", "", "'’‘"))).lower().strip()


def finish(run):
    run = Path(run) if Path(run).exists() else RUNS / run
    data = json.loads((run / "items.json").read_text())
    dec = json.loads((run / "decisions.json").read_text())
    items, bad, used = {i["id"]: i for i in data["items"]}, [], set()
    for d in dec["decisions"]:
        who = d.get("id", "?")
        if who not in items: bad.append(f"{who}: not an item in this run")
        if who in used: bad.append(f"{who}: decided twice")
        used.add(who)
        if d.get("verdict") not in VERDICTS: bad.append(f"{who}: verdict must be one of {VERDICTS}")
        if not d.get("why"): bad.append(f"{who}: no reason")
        if d.get("verdict") == "act":
            for k in ("action", "owner", "buyer", "pipeline_effect", "evidence_url", "quote"):
                if not d.get(k): bad.append(f"{who}: act needs '{k}'")
            if d.get("quote") and d.get("evidence_url"):
                try:
                    if norm(d["quote"]) not in norm(text(get(d["evidence_url"]))):
                        bad.append(f"{who}: quote not found at {d['evidence_url']}")
                except Exception as e:
                    bad.append(f"{who}: could not open evidence ({type(e).__name__}: {e})")
    bad += [f"{i}: no decision ({items[i]['title'][:60]})" for i in items if i not in used]
    if bad:
        sys.exit("NOT FINISHED\n" + "\n".join(bad))
    by = {v: [d for d in dec["decisions"] if d["verdict"] == v] for v in VERDICTS}
    failed = [s for s in data["sources"] if s["error"]]
    o = [f"# Radar run {run.name}", "", f"Collected {data['collected_at']}. Judged by {dec['judge']}.", "",
         f"**{len(by['act'])} act, {len(by['watch'])} watch, {len(by['ignore'])} ignore** from {len(items)} new items.", ""]
    if failed:
        o += ["Sources that failed: " + "; ".join(f"{s['source']} ({s['error']})" for s in failed), ""]
    o += ["## Act", ""]
    for d in by["act"]:
        i = items[d["id"]]
        o += [f"### {i['title']}", "", f"{d['why']}", "", f"- **Do:** {d['action']}", f"- **Owner:** {d['owner']}",
              f"- **Buyer:** {d['buyer']}", f"- **Possible effect on leads or pipeline:** {d['pipeline_effect']}",
              f"- **Evidence:** \"{d['quote']}\" ([source]({d['evidence_url']}))", ""]
    if not by["act"]: o += ["Nothing today.", ""]
    for v in ("watch", "ignore"):
        o += [f"## {v.title()}", ""] + [f"- [{items[d['id']]['title']}]({items[d['id']]['url']}): {d['why']}" for d in by[v]] + [""]
    (run / "report.md").write_text("\n".join(o))
    print(f"OK {run / 'report.md'}: " + ", ".join(f"{len(by[v])} {v}" for v in VERDICTS))


if __name__ == "__main__":
    if sys.argv[1:] == ["collect"]: collect()
    elif len(sys.argv) == 3 and sys.argv[1] == "finish": finish(sys.argv[2])
    else: sys.exit(__doc__)
