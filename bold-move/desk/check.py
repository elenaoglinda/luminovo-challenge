#!/usr/bin/env python3
"""Check the Crisis Desk: the rules, the crisis facts, the stock lookup and the server."""
import concurrent.futures, http.client, re, shutil, subprocess, sys, threading
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent.parent / "radar")]
import desk  # noqa: E402
from radar import get, norm, text  # noqa: E402


def rules():
    files = [HERE / f for f in ("crises.js", "engine.js", "findings.js", "test.js")]
    mac = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
    if Path(mac).exists():
        cmd = [mac, *map(str, files)]
    elif shutil.which("node"):
        cmd = ["node", "-e", "const print = console.log;\n" + "\n".join(f.read_text() for f in files)]
    else:
        return True, "SKIPPED: the rule tests need Node.js or a Mac"
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    return r.returncode == 0, (r.stdout or r.stderr).strip()


def facts():
    pairs = re.findall(r'q:\s*"([^"]+)",\s*by:\s*"[^"]*",\s*url:\s*"([^"]+)"', (HERE / "crises.js").read_text())
    pages, bad = {}, []
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        jobs = {u: pool.submit(lambda u=u: norm(text(get(u)))) for _, u in pairs}
        for u, j in jobs.items():
            try:
                pages[u] = j.result()
            except Exception as e:
                bad.append("page did not open: %s (%s)" % (u, e))
    bad += ["not on the page any more: " + q for q, u in pairs if u in pages and norm(q) not in pages[u]]
    return not bad, "\n".join(bad) or "OK: %d crisis facts found on their pages" % len(pairs)


def stock():
    r = desk.lookup("CL10A105KA8NNNC")
    miss = desk.lookup("NOTAPART999")
    b = desk.backups("2.2uF ±10% 100V Ceramic Capacitor X7R 1206", "Samsung Electro-Mechanics")["backups"]
    good = r.get("stock") is not None and "problem" in miss and b and all(
        desk.spec(x["about"])["volt"] >= 100 and desk.spec(x["about"])["kind"] == "X7R" and "samsung" not in x["maker"].lower() for x in b)
    return bool(good), "OK: stock is read live and backups match the ratings" if good else "FAIL: stock lookup, got %s, %s, %s" % (r, miss, b)


def car_parts():
    """A part for cars may only get a backup that is made for cars."""
    yes = ["GCM188R71H104KA57D", "GCJ31CR71H225KA12L", "GRT31CC81H225KE01L", "CGA3E2X7R1H104KT0Y0N", "AC0603KRX7R9BB104", "CL10B104KB8WPNC", "C0603C104K5RACAUTO", "06035C104K4T2A"]
    no = ["GRM188R71H104KA93D", "CC0603KRX7R9BB104", "CL31B225KCHSNNE", "CL31A476MPHNNNE", "C0805C104K5RACTU", "06035C104KAT2A", "C3216X7R2A225K160AB", "CGA0603X7R104K100JT", "ACS712ELCTR-05B"]
    bad = ["%s should be car grade" % p for p in yes if not desk.car_grade(p)] + ["%s should not be car grade" % p for p in no if desk.car_grade(p)]
    if not desk.car_grade("GRM188R71H104KA93D", "100nF, AEC-Q200"):
        bad.append("the words in the list are ignored")
    page = lambda maker, part, about="100nF": {"maker": maker, "part": part, "about": about}
    if desk.car_backup(page("HRE", "CGA0603X7R104K100JT")) or desk.car_backup(page("muRata", "GRT31CC81H225KE01L")) or not desk.car_backup(page("TDK", "CGA3E2X7R1H104KT0Y0N")):
        bad.append("the wrong makers count as car grade")
    r = desk.backups("100nF ±10% 50V Ceramic Capacitor X7R 0603", "muRata", "GCM188R71H104KA57D")
    if not (r["car"] and r["backups"] and all(desk.car_backup(x) for x in r["backups"])):
        bad.append("live search, got %s" % r)
    return not bad, "\n".join(bad) or "OK: car-grade parts only get car-grade backups"


def server():
    s = ThreadingHTTPServer(("127.0.0.1", 0), partial(desk.Desk, directory=str(HERE)))
    threading.Thread(target=s.serve_forever, daemon=True).start()

    def ask(method, path, body=None, **head):
        c = http.client.HTTPConnection("127.0.0.1", s.server_port, timeout=10)
        c.request(method, path, body, head)
        return c.getresponse().status
    got = [ask("GET", "/"), ask("GET", "/../../README.md"), ask("POST", "/api/stock", "{"), ask("POST", "/api/none", "{}"),
           ask("POST", "/api/stock", '{"parts":[]}', Origin="https://example.com"), ask("POST", "/api/stock", "x" * 100_001),
           ask("POST", "/api/stock", '{"parts":["<b>"]}')]
    s.shutdown()
    want = [200, 404, 400, 404, 403, 413, 200]
    return got == want, "OK: the server refuses bad requests" if got == want else "FAIL: server answers %s, expected %s" % (got, want)


if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        res = [j.result() for j in [pool.submit(f) for f in (rules, facts, stock, car_parts, server)]]
    print("\n".join(m for _, m in res))
    sys.exit(not all(k for k, _ in res))
