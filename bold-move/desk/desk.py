#!/usr/bin/env python3
"""The Crisis Desk. Start it, then open http://127.0.0.1:8791

Serves the page and looks up stock. Only part numbers leave this computer:
no company name, no quantities, no letter text. Nothing is stored.
"""
import concurrent.futures, datetime as dt, html, json, re, sys, time
import urllib.parse, urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / "radar"))
from radar import tls  # noqa: E402

INDEX = "https://jlcsearch.tscircuit.com/"  # finds the distributor's item number; its stock figures are old, so we never use them
SHOP = "https://www.lcsc.com/product-detail/C%s.html"  # the live page: the only place stock is read from
MAX_PARTS, KEEP = 60, 600
OK_PART = re.compile(r"^[A-Za-z0-9][A-Za-z0-9 ,./()+#_-]{2,48}$")
# A backup may be better than the original, never worse
SAME_OR_BETTER = {"X5R": {"X5R", "X7R"}, "X7R": {"X7R"}, "X6S": {"X6S", "X7S", "X7R"}, "X7S": {"X7S", "X7R"}, "C0G": {"C0G"}}
# Car-grade capacitors (tested to AEC-Q200). The stock pages often don't say it, so the part number has to.
# Too many hits here is safe: it only means fewer backups.
CAR = re.compile(r"^(G(C[3DEGJMQ]|G[DM]|RT|XT)[0-9M]|CGA\d[A-Z]\d|AC\d{4}[A-Z]|CL\d\d[A-Z].{6}[A-Z]P|C\d{4}[A-Z].*AUTO|\d{4}.C\d{3}[A-Z]4)", re.I)
# Only these may be offered for a car-grade part. The maker counts too: HRE also sells parts that start with CGA.
# Murata's GRT is left out, because Murata itself does not allow it for safety functions.
CAR_BACKUP = {"murata": r"GC[DEGJM]", "tdk": r"CGA\d", "yageo": r"AC\d{4}"}
cache = {}


def get(url):
    hit = cache.get(url)
    if hit and time.time() - hit[0] < KEEP:
        return hit[1]
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; crisis-desk/1.0)"})
    with urllib.request.urlopen(req, timeout=12, context=tls()) as r:
        body = r.read().decode("utf-8", "replace")
    cache[url] = (time.time(), body)
    return body


def index(path, **q):
    return json.loads(get(INDEX + path + "?" + urllib.parse.urlencode(q)))


def live(item):
    """Read stock, maker and description from the distributor's own page."""
    url = SHOP % item
    page = get(url)
    stock = re.search(r'"inventoryLevel":(\d+)', page)
    info = re.search(r'"sku":"C%s","mpn":"([^"]+)","brand":\{"@type":"Brand","name":"([^"]*)"\},"description":"([^"]*)"' % item, page)
    if not (stock and info):
        raise ValueError("the stock page could not be read")
    part, maker, about = (html.unescape(x) for x in info.groups())
    return {"part": part, "maker": maker, "about": about, "stock": int(stock[1]), "url": url,
            "checked": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")}


def same(a, b):
    return re.sub(r"[^A-Z0-9]", "", a.upper()) == re.sub(r"[^A-Z0-9]", "", b.upper())


def lookup(part):
    try:
        hits = index("components/list.json", search=part, full="true").get("components") or []
        hit = next((h for h in hits if same(h["mfr"], part)), None)
        if not hit:
            return {"part": part, "problem": "Not found at LCSC. It may be sold out there, or never sold there."}
        found = live(hit["lcsc"])
        if not same(found["part"], part):
            return {"part": part, "problem": "The stock page shows a different part."}
        return {**found, "part": part}
    except Exception as e:
        return {"part": part, "problem": "The stock check failed: %s" % type(e).__name__}


def spec(about):
    """'2.2uF ±10% 100V Ceramic Capacitor X7R 1206' -> its values, or None if any is missing"""
    cap = re.search(r"([\d.]+)\s*([pnuµ])F", about)
    volt = re.search(r"([\d.]+)\s*(k?)V\b", about)
    kind = re.search(r"\b(X5R|X6S|X7R|X7S|C0G|NP0)\b", about)
    size = re.search(r"\b(0201|0402|0603|0805|1206|1210|1812|2220)\b", about)
    tol = re.search(r"±([\d.]+)%", about)
    if not (cap and volt and kind and size):
        return None
    return {"farad": float(cap[1]) * {"p": 1e-12, "n": 1e-9, "u": 1e-6, "µ": 1e-6}[cap[2]],
            "volt": float(volt[1]) * (1000 if volt[2] else 1), "kind": kind[1].replace("NP0", "C0G"),
            "size": size[1], "tol": float(tol[1]) if tol else None}


def car_grade(part, words=""):
    return bool(CAR.match(part.strip()) or re.search(r"AEC.?Q ?200|automotive|\bKfz\b", words, re.I))


def car_backup(x):
    """Is this live stock page about a part that is known to be car grade?"""
    known = CAR_BACKUP.get(brand(x["maker"]))
    return bool(re.search(r"AEC.?Q200", x["about"], re.I) or known and re.match(known, x["part"], re.I))


def backups(about, maker, part="", words=""):
    """Capacitors from other makers with the same value and size, and the same or a better rating."""
    found = search(about, maker, car_grade(part, about + " " + words))
    return {**found, "car": car_grade(part, about + " " + words)}


def search(about, maker, car):
    want = spec(about)
    if not want:
        return {"backups": [], "problem": "The ratings could not be read, so no backup was searched."}
    try:
        rows = index("capacitors/list.json", package=want["size"], capacitance="%.12g" % want["farad"])["capacitors"]
    except Exception as e:
        return {"backups": [], "problem": "The backup search failed: %s" % type(e).__name__}
    good = [r for r in rows if r.get("capacitor_type") == "ceramic" and r["package"] == want["size"]
            and abs(r["capacitance_farads"] - want["farad"]) <= want["farad"] * 1e-6
            and (r.get("voltage_rating") or 0) >= want["volt"]
            and (r.get("temperature_coefficient") or "").replace("NP0", "C0G") in SAME_OR_BETTER[want["kind"]]
            and (want["tol"] is None or (r.get("tolerance_fraction") or 1) * 100 <= want["tol"] + 1e-6)]
    good.sort(key=lambda r: (car and not CAR.match(r["mfr"]), -(r["stock"] or 0)))
    out, makers = [], {brand(maker)}
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for x in pool.map(lambda r: quiet(r["lcsc"]), good[:16 if car else 8]):
            # one per maker, checked again on the live page
            if x and (not car or car_backup(x)) and brand(x["maker"]) not in makers and x["stock"] > 0:
                makers.add(brand(x["maker"]))
                out.append(x)
    return {"backups": sorted(out, key=lambda x: -x["stock"])[:3]}


def quiet(item):
    try:
        return live(item)
    except Exception:
        return None


def brand(name):
    return re.sub(r"[^a-z]", "", name.lower())[:6]


class Desk(SimpleHTTPRequestHandler):
    def do_POST(self):
        try:
            # only this page may ask: other sites open in the same browser may not use the desk
            if self.headers.get("Origin") not in (None, "http://" + self.headers.get("Host", "")):
                return self.reply(403, {"problem": "Not allowed"})
            size = int(self.headers.get("Content-Length") or 0)
            if size > 100_000:
                return self.reply(413, {"problem": "Too much data"})
            ask = json.loads(self.rfile.read(size))
            if self.path == "/api/stock":
                parts = list(dict.fromkeys(str(p).strip() for p in ask["parts"]))[:MAX_PARTS]
                with concurrent.futures.ThreadPoolExecutor(6) as pool:
                    return self.reply(200, {"parts": list(pool.map(
                        lambda p: lookup(p) if OK_PART.match(p) else {"part": p, "problem": "This does not look like a part number."}, parts))})
            if self.path == "/api/backups":
                return self.reply(200, backups(str(ask["about"])[:200], str(ask["maker"])[:80], str(ask.get("part", ""))[:60], str(ask.get("words", ""))[:300]))
            return self.reply(404, {"problem": "Unknown request"})
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"problem": "The request could not be read"})

    def reply(self, code, data):
        body = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


def save():
    """Keep one check of the example lists, so the page also works without this program."""
    import csv
    files = {"battery": "battery-controller.csv", "solar": "solar-charge-controller.csv"}
    lists = {k: (HERE / "examples" / f).read_text() for k, f in files.items()}
    parts = []
    for t in lists.values():
        for r in csv.DictReader(t.splitlines()):
            parts.append(r["PartNumber"].strip())
            alt = re.search(r"Altern\w*:?\s*(.+)", r["Remarks"] or "")
            parts += re.findall(r"[A-Z0-9][A-Z0-9/.-]{4,}", alt[1]) if alt else []
    parts = [p for p in dict.fromkeys(parts) if OK_PART.match(p) and re.search(r"\d", p) and " " not in p]
    key = lambda p: re.sub(r"[^A-Z0-9]", "", p.upper())
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        stock = {key(r["part"]): r for r in pool.map(lookup, parts)}
    found = {k: backups(r["about"], r["maker"], r["part"])["backups"] for k, r in stock.items() if "Ceramic Capacitor" in r.get("about", "")}
    (HERE / "saved.js").write_text("/* Written by: python3 desk.py save */\nconst SAVED = " + json.dumps({"lists": lists, "stock": stock, "backups": found}, ensure_ascii=False, indent=1) + ";\n")
    print("Saved %d parts, %d not found, backups for %d capacitors" % (len(stock), sum("problem" in r for r in stock.values()), len(found)))


if __name__ == "__main__":
    if sys.argv[1:] == ["save"]:
        sys.exit(save())
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
    print("The Crisis Desk is open at http://127.0.0.1:%d (stop with Ctrl+C)" % port, flush=True)
    try:
        ThreadingHTTPServer(("127.0.0.1", port), partial(Desk, directory=str(HERE))).serve_forever()
    except KeyboardInterrupt:
        pass
