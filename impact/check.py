#!/usr/bin/env python3
"""Check the impact model: the maths, the public sources, and that the launch plan uses the same numbers."""
import concurrent.futures, html, re, shutil, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "radar"))
from radar import get, norm, text  # noqa: E402
MODEL = (HERE / "model.js").read_text()
# the sentence the launch plan has to show, worked out by the model
EXPECT = """
const both = [0, 1].map(i => run(pick(Object.fromEntries(Object.entries(INPUTS).map(([k, x]) => [k, x.v])), i)).parts.desk);
const sig = x => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return (Math.round(x / p) * p).toString().replace(/\\B(?=(\\d{3})+$)/g, ","); };
print(both.map(d => Math.round(d.lists)).join(" to ") + " parts lists, " + both.map(d => Math.round(d.leads)).join(" to ") + " qualified leads, " + both.map(d => "€" + sig(d.pipeline)).join(" to ") + " in pipeline");"""


def rules():
    files = [HERE / "model.js", HERE / "test.js"]
    mac = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
    if Path(mac).exists():
        cmd = [mac, *map(str, files)]
    elif shutil.which("node"):
        cmd = ["node", "-e", "const print = console.log;\n" + "\n".join(f.read_text() for f in files)]
    else:
        return True, "SKIPPED: the rule tests need Node.js or a Mac"
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    return r.returncode == 0, (r.stdout or r.stderr).strip()


def sources():
    pairs = re.findall(r'url:\s*"([^"]+)",\s*q:\s*"([^"]+)"', MODEL)
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        jobs = {u: pool.submit(lambda u=u: norm(text(get(u)))) for u in {u for u, _ in pairs}}
    bad = []
    for u, q in pairs:
        try:
            if norm(q) not in jobs[u].result():
                bad.append("not on the page any more: %s (%s)" % (q, u))
        except Exception as e:
            bad.append("page did not open: %s (%s)" % (u, e))
    return not bad, "\n".join(bad) or "OK: %d public figures found on their pages" % len(pairs)


def plan():
    """The launch plan has to use the model's numbers, and its legal links have to hold."""
    f = HERE.parent / "bold-move" / "launch-plan.html"
    page = f.read_text()
    shown = {k: v for v, k in re.findall(r'<data value="([^"]+)" class="(\w+)"', page)}
    model = dict(re.findall(r"\b(\w+): \{ v: \[([\d.]+), ", MODEL))
    bad = []
    mac = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
    ask = MODEL + "\nconst D = decide(Object.fromEntries(Object.entries(INPUTS).map(([k, x]) => [k, x.v])));print(D.gate + ' ' + D.lists);" + EXPECT
    cmd = [mac, "-e", ask] if Path(mac).exists() else ["node", "-e", "const print = console.log;" + ask] if shutil.which("node") else None
    if cmd:
        first, expect = subprocess.run(cmd, capture_output=True, text=True, timeout=30).stdout.strip().split("\n")
        model["gate30"], model["lists90"] = first.split()
        if '<span class="expect">%s</span>' % expect not in page:
            bad.append("the launch plan should expect: " + expect)
    bad += ["the launch plan says %s = %s, the model says %s" % (k, v, model.get(k)) for k, v in shown.items() if k in model and model[k] != v or k not in model and cmd]
    letter = (f.parent / "v2" / "invitation.html").read_text()
    if "We check %s parts lists until 9 April" % model["places"] not in letter or "prüfen %s Stücklisten bis zum 9. April" % model["places"] not in letter or "to 9 April" not in page:
        bad.append("the posted letter and the launch plan promise different places or dates")
    rows = [int(x.replace(",", "")) for x in re.findall(r"<td>€([\d,]+)</td>", page)]
    if sum(rows[:-1]) != rows[-1] or str(rows[-1]) != model["cash"]:
        bad.append("the budget does not add up: %s" % rows)
    for u, q in re.findall(r'<a href="(http[^"]+)" data-q="([^"]+)"', page):
        try:
            if norm(q) not in norm(text(get(u))):
                bad.append("not on the page any more: %s (%s)" % (q, u))
        except Exception as e:
            bad.append("page did not open: %s (%s)" % (u, e))
    return not bad, "\n".join(bad) or "OK: the launch plan uses the model's numbers, and its budget adds up"


if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        res = [j.result() for j in [pool.submit(f) for f in (rules, sources, plan)]]
    print("\n".join(html.unescape(m) for _, m in res))
    sys.exit(not all(k for k, _ in res))
