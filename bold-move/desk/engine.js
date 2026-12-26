/* Rules only: no network, no page. The same input always gives the same answer.
   The one principle: what was not checked is never called safe. */
const HEAD = {
  part: ["partnumber", "mpn", "manufacturerpartnumber", "manufacturerpart", "manufacturerpartno", "manufacturerpn", "mfrpartnumber", "mfgpartnumber", "mfrpart", "mfgpart", "mfrpartno", "mfgpartno", "mfrpn", "mfgpn", "partno", "herstellernummer", "herstellerteilenummer", "herstellerartikelnummer", "herstellerteilenr", "herstellernr", "herstellerartikelnr"],
  maker: ["manufacturer", "mfr", "mfg", "maker", "manufacturername", "mfrname", "mfgname", "brand", "hersteller", "herstellername"],
  qty: ["qty", "quantity", "quantityperpcb", "qtyperboard", "qtyperpcb", "quantityperboard", "count", "pcs", "menge", "anzahl", "stückzahl", "stück"],
  ref: ["reference", "references", "refdes", "designator", "designators", "referencedesignator", "referencedesignators", "ref", "refs", "referenz", "referenzen", "bezeichner"],
  value: ["value", "val", "comment", "wert"],
  size: ["footprint", "package", "case", "packagecase", "gehäuse", "bauform"],
  about: ["description", "desc", "beschreibung", "bezeichnung"],
  notes: ["remarks", "remark", "notes", "note", "alternative", "alternatives", "bemerkung", "bemerkungen"],
  skip: ["dnp", "dnf", "donotpopulate", "donotfit", "nichtbestücken"],
};
const key = s => String(s).toLowerCase().replace(/[^a-z0-9äöüß]/g, "");
const flat = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const num = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const plural = (n, one, many) => num(n) + " " + (n === 1 ? one : many);

/* ---- read a parts list: CSV, or a table copied from Excel ---- */
function cells(text) {
  const first = text.split(/\r?\n/).slice(0, 5).join("\n");
  const sep = ["\t", ";", ","].map(s => [first.split(s).length, s]).sort((a, b) => b[0] - a[0])[0][1];
  const rows = [[""]]; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], row = rows[rows.length - 1];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else quoted = false; } else row[row.length - 1] += c; }
    else if (c === '"' && row[row.length - 1].trim() === "") { quoted = true; row[row.length - 1] = ""; }
    else if (c === sep) row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows.map(r => r.map(x => x.trim())).filter(r => r.some(x => x));
}

function readList(text) {
  const rows = cells(String(text).replace(/^\uFEFF/, ""));
  if (!rows.length) return { error: "The list is empty. Paste the table with its header row, or choose a CSV file." };
  let head = -1, col = {};
  for (let i = 0; i < Math.min(rows.length, 20) && head < 0; i++) {
    const found = {};
    rows[i].forEach((h, j) => { for (const f in HEAD) if (found[f] === undefined && HEAD[f].includes(key(h))) { found[f] = j; break; } });
    if (found.part !== undefined && (found.qty !== undefined || found.ref !== undefined || found.maker !== undefined)) { head = i; col = found; }
  }
  if (head < 0) return { error: "No column with the makers’ part numbers was found. Name it “Part number” or “MPN” and keep the header row. The first row reads: " + rows[0].slice(0, 8).join(", ") + "." };
  const lines = [], byPart = {}, warn = [];
  let left = 0, guessed = 0;
  rows.slice(head + 1).forEach(r => {
    const get = f => col[f] === undefined ? "" : r[col[f]] || "";
    const l = { part: get("part"), maker: get("maker"), ref: get("ref"), value: get("value"), size: get("size"), about: get("about"), notes: get("notes") };
    if (/^(any|n\/?a|-|none|tbd|\?)$/i.test(l.part)) l.part = "";
    if (/^(any|n\/?a|-|none|tbd|\?)$/i.test(l.maker)) l.maker = "";
    if (/^(x|1|y|yes|ja|true|dnp|dnf)$/i.test(get("skip"))) { left++; return; }
    const refs = l.ref.split(/[\s,;]+/).filter(Boolean), q = parseFloat(get("qty").replace(",", "."));
    if (!(l.part || l.maker || l.ref || l.value)) return;
    // holes, test points and logos are not parts
    if (!l.part && !l.maker && (/^(TP|H|MH|FID|FD|LOGO|NT|MP|G|JP|SB)\d*$/i.test(refs[0] || "") || !(l.ref || l.about))) return;
    if (q === 0) { left++; return; }
    l.qty = q > 0 ? q : refs.length || 1;
    if (!(q > 0)) guessed++;
    const same = l.part && byPart[flat(l.part)];
    if (same) { same.qty += l.qty; same.ref = [same.ref, l.ref].filter(Boolean).join(","); same.notes = [same.notes, l.notes].filter(Boolean).join(", "); return; }
    l.id = l.part ? flat(l.part) : "line" + lines.length;
    if (l.part) byPart[flat(l.part)] = l;
    lines.push(l);
  });
  if (!lines.length) return { error: "The header row was found, but there are no parts below it." };
  if (left) warn.push(plural(left, "line is", "lines are") + " marked as not fitted and left out.");
  if (guessed) warn.push("The quantity was missing for " + plural(guessed, "line", "lines") + ". It was counted from the positions on the board.");
  return { lines, warn };
}

/* ---- is this part involved in the crisis? yes, no or maybe ---- */
const CERAMIC = new RegExp("^(" + [
  "CL\\d{2}[ABCFXY]\\d", "G[RCJQ][MTJG]\\d", "GRJ\\d", "KRM\\d", "KCM\\d", "LLL\\d",                       // Samsung, Murata
  "C\\d{4}(X[5678]|C0G|CH|JB|NP0)", "CGA\\d", "C[CQS]\\d{4}[JKMFGBCDZ]",                                 // TDK, Yageo
  "[JLEGTUHQ][MW]K\\d{3}", "C\\d{4}C\\d{3}", "\\d{4}[\\dZYRC][ACDG]\\d{3}[A-Z]{2,3}T", "VJ\\d{4}",       // Taiyo Yuden, Kemet, AVX, Vishay
  "8850\\d{8}", "8851\\d{8}", "8853\\d{8}", "\\d{4}(B|CG|X|N|F)\\d{3}[JKMFG]", "TCC\\d{4}(X|C)",          // Würth, Walsin and Fenghua, CCTC
].join("|") + ")", "i");
const OTHER_CAP = /elec|tantal|tantalum|polymer|\bfilm\b|folie|elko|super\s?cap|\bCP_|\bpolarized|radial|MMK|B32\d{3}/i;
const CERAMIC_WORDS = /\b(X[5678][RST]|C0G|COG|NP0|NPO|MLCC)\b|ceramic|keramik|\bunpolarized|\bC_(0201|0402|0603|0805|1206|1210|1812|2220)/i;

/* "TI" and "Texas Instruments" are one maker; "ON" and "Omron" are not */
const ALIAS = { ti: "texasinstruments", st: "stmicro", stm: "stmicro", on: "onsemi", adi: "analogdevices", avx: "kyoceraavx", semco: "samsung" };
const brands = s => String(s || "").replace(/ü/gi, "u").split(/[/,;]| or /).map(x => { const k = key(x).replace(/(semiconductors?|electronics?|incorporated|inc|corporation|corp|gmbh|bv|ltd|co)$/g, ""); return ALIAS[k] || k; }).filter(Boolean);
const sameMaker = (a, b) => brands(a).some(x => brands(b).some(y => x === y || (Math.min(x.length, y.length) >= 4 && (x.startsWith(y) || y.startsWith(x)))));

function involved(l, crisis, info) {
  if (crisis.scope.kind === "maker") {
    const maker = l.maker || (info && info.maker) || "";
    return maker ? (sameMaker(maker, crisis.scope.maker) ? "yes" : "no") : "maybe";
  }
  const words = [l.value, l.size, l.about, l.notes].join(" "), refs = l.ref ? /^C\d/i.test(l.ref) : null;
  if (refs === false) return "no";
  if (CERAMIC.test(l.part)) return "yes";
  if (refs === null && !/capacitor|kondensator|MLCC/i.test(words)) return "no";
  if (OTHER_CAP.test(words + " " + l.part)) return "no";
  return CERAMIC_WORDS.test(words) ? "yes" : "maybe";
}

/* backups that the list itself names, for example "Alternative: onsemi ESDONCAN1LT" */
const named = l => { const m = /altern\w*:?\s*(.+)/i.exec(l.notes); return m ? (m[1].split(/,\s/)[0].match(/[A-Z0-9][A-Z0-9\-/.]{4,}/gi) || []).filter(x => /\d/.test(x)).slice(0, 2) : []; };

/* which part numbers need a stock check for this crisis */
function toCheck(lines, crisis) {
  const out = [];
  lines.forEach(l => {
    if (!l.part) return;
    const v = involved(l, crisis);
    if (v === "yes" || (v === "maybe" && crisis.scope.kind === "maker")) out.push(l.part);
    if (crisis.scope.kind === "maker" && v !== "no") out.push(...named(l));
  });
  return [...new Set(out)];
}

/* ---- sort every line ----
   short    not enough stock for the order          thin    enough today, but below the safety margin
   buy      enough, but only at the other sellers a person looked at, so it has to be bought now
   single   in stock, but no backup from another maker (only when one maker is in trouble)
   unknown  could not be checked                    covered enough stock      out  not involved */
const LOOK = 2; // one seller is not the market: a person looks at this many others before a shortage counts as checked
const sum = (rows, f) => rows.reduce((n, x) => n + f(x), 0);
/* c.more: what a person found at other sellers, per line: [{ seller, stock, weeks }]. weeks: how long a new delivery takes, 0 if unknown */
function judge(c) {
  const find = p => c.stock[flat(p)], maker = c.crisis.scope.kind === "maker";
  const rows = c.lines.map(l => {
    const info = l.part ? find(l.part) : null, v = involved(l, c.crisis, info);
    const r = { ...l, info, need: l.qty * c.units, own: c.own[l.id] || 0, pick: c.pick[l.id] || null, extra: (c.more && c.more[l.id]) || [], look: 0, notes2: [] };
    if (v === "no") {
      r.state = "out";
      return r;
    }
    if (v === "maybe") { r.state = "unknown"; r.why = maker ? "The list does not say who makes it." : "The list does not say whether it is ceramic."; return r; }
    if (r.own >= r.need) { r.state = "covered"; r.why = "Covered by your own stock."; return r; }
    if (!l.part) { r.state = "unknown"; r.why = "The list has no part number for it."; return r; }
    if (!info) { r.state = "unknown"; r.why = "Not checked yet."; return r; }
    const left = Math.max(0, LOOK - r.extra.length), absent = /^Not found at LCSC/.test(info.problem || "");
    r.from = r.extra.filter(x => x.stock > 0).map(x => x.seller); r.weeks = Math.max(0, ...r.extra.map(x => x.weeks || 0));
    r.first = info.problem ? 0 : info.stock; r.others = sum(r.extra, x => x.stock); r.stock = r.first + r.others; r.shops = r.extra.length + (info.problem && !absent ? 0 : 1);
    if (info.problem && !r.others) { r.state = "unknown"; r.why = info.problem; if (absent || /^The stock check failed/.test(info.problem)) r.look = left; return r; }
    const pieces = plural(r.stock, "piece", "pieces") + " in stock" + (!r.extra.length ? "" : r.shops > 1 ? " at the " + r.shops + " sellers checked" : " at " + r.extra[0].seller);
    const asks = /\b(X7R|C0G|NP0)\b/i.exec(l.notes), has = /\b(X5R|X6S|X7R|X7S|C0G|NP0)\b/i.exec(info.about || "");
    if (asks && has && /X7R/i.test(asks[1]) && /X5R|X6S/i.test(has[1])) r.notes2.push("The list asks for " + asks[1].toUpperCase() + ", but this part is " + has[1].toUpperCase() + ". Ask an engineer which is right.");
    const have = r.stock + r.own;
    r.units = Math.floor(have / l.qty);
    if (have < r.need) { r.state = "short"; r.look = left; r.why = pieces + ". Enough for " + num(r.units) + " of " + num(c.units) + " units."; }
    else if (have < r.need * c.margin) { r.state = "thin"; r.look = left; r.why = pieces + ". Enough for " + num(c.units) + " units, but only " + (have / r.need).toFixed(1) + " times what you need."; }
    else if (r.first + r.own < r.need) { r.state = "buy"; r.why = pieces + ", but " + (r.first ? "only " + num(r.first) + " of them at LCSC." : "none at LCSC.") + (r.weeks ? " A new delivery can take " + plural(r.weeks, "week", "weeks") + "." : ""); }
    else { r.state = "covered"; r.why = pieces + ", " + num(have / r.need) + " times what you need."; }
    if (maker) {
      const alts = named(l).map(p => ({ part: p, info: find(p) }));
      const other = alts.find(a => a.info && a.info.maker && !sameMaker(a.info.maker, c.crisis.scope.maker));
      const own = alts.find(a => a.info && a.info.maker && sameMaker(a.info.maker, c.crisis.scope.maker));
      if (other) { r.backup = other.info; r.notes2.push("The list names a backup from another maker: " + other.info.maker + " " + other.part + "."); }
      else if (own) r.notes2.push("The backup in the list, " + own.part + ", is made by the same company.");
      else if (alts.length) { r.maybe = true; r.notes2.push("The list names " + alts[0].part + " as a backup, but its maker and stock could not be confirmed."); }
      if ((r.state === "covered" || r.state === "buy") && !other) { r.state = "single"; r.why = pieces + ", but " + (r.maybe ? "the backup is not confirmed." : "there is no backup from another maker."); }
    }
    return r;
  });
  const is = (...s) => rows.filter(r => s.includes(r.state));
  const risk = [...is("short").sort((a, b) => a.units - b.units), ...is("thin").sort((a, b) => a.units - b.units), ...is("single")], buy = is("buy"), flagged = [...risk, ...buy, ...is("unknown")], scope = rows.filter(r => r.state !== "out");
  const units = is("short").length ? Math.min(...is("short").map(r => r.units)) : c.units;
  return { rows, flagged, risk, buy, short: is("short"), thin: is("thin"), single: is("single"), unknown: is("unknown"), covered: is("covered"), out: is("out"), scope,
    units, pieces: rows.reduce((n, r) => n + r.qty, 0), riskPieces: risk.reduce((n, r) => n + r.qty, 0) };
}

/* ---- what the letter says, in English and German ----
   The rules are the same for both. Only the sentences live here. In German, "Einheiten" are finished products and "Stück" are parts. */
const german = n => num(n).replace(/,/g, "."), times = x => x.toFixed(1);
const joined = (names, and) => names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + " " + and + " " + names[names.length - 1];
const uniq = names => [...new Set(names)];
/* the day a person looked at other sellers, if it is not the day of the live check */
const otherDay = c => c.looked && !String(c.checked || "").startsWith(c.looked) ? c.looked : "";
/* the other sellers a person looked at, over all parts of this check */
const lookedAt = j => { const rows = j.scope.filter(r => r.extra.length); return { n: rows.length, names: uniq(rows.flatMap(r => r.extra.map(x => x.seller))) }; };
const TXT = {
  en: {
    n: num, thing: c => ({ one: c.thing[0], many: c.thing[1] }), subject: c => c.subject,
    title: (c, s) => s + ": can we still deliver the " + c.product + "?", re: () => "", asked: c => "You asked if we can still deliver your " + num(c.units) + (c.units === 1 ? " unit." : " units."),
    order: n => num(n) + " units",
    backup: (risk, picked) => { const them = risk === 1 ? "the part at risk" : "the " + risk + " parts at risk";
      return picked === risk ? (risk === 1 ? " We have found a possible backup for the part at risk, and our engineers are checking it." : " We have found a possible backup for each of the " + risk + " parts at risk, and our engineers are checking them.")
        : picked ? " We have a possible backup for " + picked + " of the " + risk + " parts at risk, and are looking for the rest."
        : " We do not have a backup for " + them + " yet."; },
    open: n => " We could not check " + plural(n, "part", "parts") + " yet.",
    free: t => "Your product is not affected. None of its parts is a " + t.one + ".",
    soldOut: (n, t, all) => "Not yet. " + (n === 1 ? "One of the " : n + " of the ") + t.many + (n === 1 ? " is" : " are") + " sold out at " + (all ? "every" : "the") + " distributor we checked.",
    buy: (n, t, order, shops, weeks) => "Yes, if we buy now. There are enough " + t.many + " in stock for all " + order + ". We have to buy " + (n === 1 ? "one type" : n + " types") + " from " + (shops === 1 ? "another distributor" : "other distributors") + "." + (weeks ? " If " + (n === 1 ? "it sells" : "they sell") + " out, a new delivery can take " + plural(weeks, "week", "weeks") + "." : ""),
    buyToo: (n, shops) => " We also have to buy " + (n === 1 ? "one type" : n + " types") + " from " + (shops === 1 ? "another distributor" : "other distributors") + " now.",
    buyAt: names => "In stock at " + joined(names, "and") + ".", buyNow: weeks => weeks ? "A new delivery can take " + plural(weeks, "week", "weeks") + "." : "We have to buy now.",
    partly: (t, units, order) => "Not the full order yet. Today we can confirm " + t.many + " for " + num(units) + " of your " + order + ".",
    unsure: (n, t, rest, order) => "We cannot confirm the full order yet, because " + (n === 1 ? "one part still needs" : num(n) + " parts still need") + " checking." + (rest ? " The other " + t.many + " are available for all " + order + " today." : ""),
    risky: (n, t, order) => "Yes, as of today. There are enough " + t.many + " in stock for all " + order + ", but " + (n === 1 ? "one of them is" : n + " of them are") + " at risk.",
    yes: (t, order) => "Yes, as of today. There are enough " + t.many + " in stock for all " + order + ".",
    pick: (b, units) => "Possible backup: " + b.maker + " " + b.part + ", " + num(b.stock) + " in stock" + (units === null ? "" : ", enough for " + num(units) + " units") + ". Our engineers are checking it.",
    asking: "We are asking our supplier to confirm it.", checking: "Our engineers are checking it.", looking: "We are looking for a backup.",
    none: all => "Sold out at " + (all ? "every" : "the") + " distributor we checked.", enough: (a, b) => "Enough for " + num(a) + " of " + num(b) + " units.",
    thin: x => "Enough today, but stock is low: " + times(x) + " times what we need.",
    singleMaybe: "In stock today, but the backup is not confirmed yet.", single: "In stock today, but only one company makes it for us.", why: w => w,
    per: n => n + " per unit",
    bare: n => plural(n, "line", "lines") + " without a part number", at: (p, more) => "Positions " + p + (more ? " and others" : ""), noNumber: "Cannot be checked without a part number.", askPlant: "We are asking our production team for the exact parts.",
    fine: (n, t, other) => plural(n, (other ? "other " : "") + t.one, (other ? "other " : "") + t.many) + (n === 1 ? " has" : " have") + " enough stock, with a safety margin.",
    out: n => "The other " + (n === 1 ? "part type is" : num(n) + " part types are") + " not part of this problem, so " + (n === 1 ? "its stock was" : "their stock was") + " not checked.",
    stock: at => "Stock was checked at one distributor, LCSC, on " + at + ". It changes every day, and nothing is reserved yet.",
    stockMore: (at, L, day) => (at ? "Stock was checked at LCSC on " + at + ". " : "") + "For " + plural(L.n, "part", "parts") + ", we also looked at " + joined(L.names, "and") + (day ? " on " + day : "") + ". Stock changes every day, and nothing is reserved yet.",
    ownYes: "This includes the stock in our own warehouse.", ownNo: "Stock in our own warehouse is not included.",
    origin: "Stock does not show where a part was made. Proof of origin has to come from the supplier.",
    next: d => "We will write to you again by " + d + ", or earlier if anything changes.",
    head: { attention: "Parts that need attention", confirm: "Parts we still have to confirm", fine: "Parts that are fine", limits: "What this check does not cover", facts: "Background" },
    to: "To", draft: "Draft, not approved", ok: "Approved", notYet: "Not approved yet", by: a => "Approved by " + a.name + ", " + a.role + ", " + a.date, made: "Parts checked with Luminovo", ref: "Case",
    picture: (c, all, risk, fine, buy) => "Every piece in one " + c.product + ", drawn roughly to scale: " + num(all) + " in total" + (risk ? ", " + num(risk) + " at risk in violet" : "") + (buy ? ", " + num(buy) + " to buy now with a violet edge" : "") + (fine ? ", " + num(fine) + " checked and available in black" : "") + ".",
  },
  de: {
    n: german, thing: c => c.de, subject: c => c.de.subject,
    title: (c, s) => s + ": Können wir noch liefern?", re: c => "Produkt: " + c.product + ", " + german(c.units) + (c.units === 1 ? " Einheit" : " Einheiten"), asked: () => "Sie haben gefragt, ob wir Ihre Bestellung noch liefern können.",
    order: n => german(n) + (n === 1 ? " Einheit" : " Einheiten"),
    backup: (risk, picked) => picked === risk ? (risk === 1 ? " Für das gefährdete Teil haben wir einen möglichen Ersatz gefunden. Unsere Technik prüft ihn." : " Für jedes der " + risk + " gefährdeten Teile haben wir einen möglichen Ersatz gefunden. Unsere Technik prüft ihn.")
      : picked ? " Für " + picked + " der " + risk + " gefährdeten Teile haben wir einen möglichen Ersatz. Für die übrigen suchen wir noch."
      : " Für " + (risk === 1 ? "das gefährdete Teil" : "die " + risk + " gefährdeten Teile") + " haben wir noch keinen Ersatz.",
    open: n => " " + (n === 1 ? "Ein Teil" : german(n) + " Teile") + " konnten wir noch nicht prüfen.",
    free: t => "Ihr Produkt ist nicht betroffen. Es enthält keine " + t.many + ".",
    soldOut: (n, t, all) => "Noch nicht. " + (n === 1 ? t.oneOf : n + " der") + " " + t.many + (n === 1 ? " ist" : " sind") + (all ? " bei allen geprüften Distributoren" : " beim geprüften Distributor") + " ausverkauft.",
    buy: (n, t, order, shops, weeks) => "Ja, wenn wir jetzt kaufen. Es gibt genug " + t.many + " für alle " + order + ". " + "Für " + (n === 1 ? "einen Typ" : german(n) + " Typen") + " brauchen wir " + (shops === 1 ? "einen anderen Distributor" : "andere Distributoren") + "." + (weeks ? (n === 1 ? " Ist er" : " Sind sie") + " ausverkauft, kann eine neue Lieferung " + german(weeks) + (weeks === 1 ? " Woche" : " Wochen") + " dauern." : ""),
    buyToo: (n, shops) => " Außerdem müssen wir " + (n === 1 ? "einen Typ" : german(n) + " Typen") + " jetzt bei " + (shops === 1 ? "einem anderen Distributor" : "anderen Distributoren") + " kaufen.",
    buyAt: names => "Auf Lager bei " + joined(names, "und") + ".", buyNow: weeks => weeks ? "Eine neue Lieferung kann " + german(weeks) + (weeks === 1 ? " Woche" : " Wochen") + " dauern." : "Wir müssen jetzt kaufen.",
    partly: (t, units, order) => "Noch nicht die ganze Bestellung. Heute gibt es genug " + t.many + " für " + german(units) + " von " + order + ".",
    unsure: (n, t, rest, order) => "Die ganze Bestellung können wir noch nicht bestätigen, weil wir " + (n === 1 ? "ein Teil" : german(n) + " Teile") + " noch prüfen müssen." + (rest ? " Die übrigen " + t.many + " gibt es heute für alle " + order + "." : ""),
    risky: (n, t, order) => "Ja, Stand heute. Es gibt genug " + t.many + " für alle " + order + ", aber " + (n === 1 ? t.oneThere + " davon ist" : n + " davon sind") + " gefährdet.",
    yes: (t, order) => "Ja, Stand heute. Es gibt genug " + t.many + " für alle " + order + ".",
    pick: (b, units) => "Möglicher Ersatz: " + b.maker + " " + b.part + ", " + german(b.stock) + " Stück auf Lager" + (units === null ? "" : ", genug für " + german(units) + " Einheiten") + ". Unsere Technik prüft ihn.",
    asking: "Wir fragen bei unserem Lieferanten nach.", checking: "Unsere Technik prüft das.", looking: "Wir suchen einen Ersatz.",
    none: all => (all ? "Bei allen geprüften Distributoren" : "Beim geprüften Distributor") + " ausverkauft.", enough: (a, b) => "Reicht für " + german(a) + " von " + german(b) + " Einheiten.",
    thin: x => "Reicht heute, aber der Bestand ist knapp: " + times(x).replace(".", ",") + "-mal so viel, wie wir brauchen.",
    singleMaybe: "Heute auf Lager, aber der Ersatz ist noch nicht bestätigt.", single: "Heute auf Lager, aber nur ein Hersteller fertigt es für uns.",
    why: w => /who makes it/.test(w) ? "Der Hersteller steht nicht in der Stückliste." : /is ceramic/.test(w) ? "Die Stückliste sagt nicht, ob es ein Keramikkondensator ist." : /^Not found at LCSC/.test(w) ? "Beim Distributor LCSC nicht gefunden." : "Der Bestand konnte noch nicht geprüft werden.",
    per: n => german(n) + " pro Einheit",
    bare: n => (n === 1 ? "1 Zeile" : german(n) + " Zeilen") + " ohne Teilenummer", at: (p, more) => "Positionen " + p + (more ? " und weitere" : ""), noNumber: "Ohne Teilenummer nicht prüfbar.", askPlant: "Wir fragen unsere Fertigung nach den genauen Teilen.",
    fine: (n, t, other) => "Genug Bestand, mit Sicherheitsreserve: " + german(n) + " " + (other ? (n === 1 ? t.more : "weitere") + " " : "") + (n === 1 ? t.one : t.many) + ".",
    out: n => (n === 1 ? "Der übrige Teiletyp ist" : "Die übrigen " + german(n) + " Teiletypen sind") + " nicht betroffen. " + (n === 1 ? "Seinen" : "Ihren") + " Bestand haben wir deshalb nicht geprüft.",
    stock: at => "Den Bestand haben wir am " + at + " bei einem Distributor geprüft, LCSC. Er ändert sich täglich, und es ist noch nichts reserviert.",
    stockMore: (at, L, day) => (at ? "Den Bestand haben wir am " + at + " bei LCSC geprüft. " : "") + "Für " + (L.n === 1 ? "ein Teil" : german(L.n) + " Teile") + " haben wir" + (day ? " am " + day : "") + " auch bei " + joined(L.names, "und") + " nachgesehen. Der Bestand ändert sich täglich, und es ist noch nichts reserviert.",
    ownYes: "Der Bestand in unserem eigenen Lager ist mitgezählt.", ownNo: "Der Bestand in unserem eigenen Lager ist nicht mitgezählt.",
    origin: "Der Bestand zeigt nicht, wo ein Teil hergestellt wurde. Den Ursprung muss der Lieferant nachweisen.",
    next: d => "Wir melden uns spätestens am " + d + " wieder, bei Änderungen früher.",
    head: { attention: "Teile, um die wir uns kümmern", confirm: "Teile, die wir noch bestätigen müssen", fine: "Teile ohne Problem", limits: "Was diese Prüfung nicht abdeckt", facts: "Hintergrund" },
    to: "An", draft: "Entwurf, nicht freigegeben", ok: "Freigegeben", notYet: "Noch nicht freigegeben", by: a => "Freigegeben von " + a.name + ", " + a.role + ", " + a.date, made: "Teile geprüft mit Luminovo", ref: "Fall",
    picture: (c, all, risk, fine, buy) => "Alle " + german(all) + " Bauteile einer Einheit, ungefähr maßstabsgetreu" + (risk || fine || buy ? ", davon " : "") + joined([risk ? german(risk) + " gefährdet (violett)" : "", buy ? german(buy) + " jetzt zu kaufen (violetter Rand)" : "", fine ? german(fine) + " geprüft und verfügbar (schwarz)" : ""].filter(Boolean), "und") + ".",
  },
};
const words = c => TXT[c.lang] || TXT.en;

function answerOf(c, j) {
  const T = words(c), t = T.thing(c.crisis), order = T.order(c.units);
  const backup = j.risk.length ? T.backup(j.risk.length, j.risk.filter(r => r.pick).length) : "";
  const open = j.unknown.length ? T.open(j.unknown.length) : "", shops = uniq(j.buy.flatMap(r => r.from)).length, too = j.buy.length ? T.buyToo(j.buy.length, shops) : "";
  if (!j.scope.length) return { level: "yes", short: "No, not affected", text: T.free(t) };
  const none = j.short.filter(r => !r.units);
  if (none.length) return { level: "no", short: "Not yet", text: T.soldOut(none.length, t, none.every(r => r.shops > 1)) + backup + too + open };
  if (j.short.length) return { level: "no", short: "Not the full order yet", text: T.partly(t, j.units, order) + backup + too + open };
  if (j.unknown.length) return { level: "open", short: "Not confirmed yet", text: T.unsure(j.unknown.length, t, j.scope.length > j.unknown.length, order) + backup + too };
  if (j.risk.length) return { level: "care", short: "Yes, with a risk", text: T.risky(j.risk.length, t, order) + backup + too };
  if (j.buy.length) return { level: "buy", short: "Yes, if you buy now", text: T.buy(j.buy.length, t, order, shops, Math.max(...j.buy.map(r => r.weeks))) };
  return { level: "yes", short: "Yes, as of today", text: T.yes(t, order) };
}

const what = r => (r.info && r.info.about ? r.info.about.replace(/\s*(Ceramic Capacitor|Surface Mount)\s*/g, " ").replace(/ ±[\d.]+%/, "").replace(/( s)? RoHS\b/, "") : r.value || "").trim();
const makerOf = r => r.maker || (r.info && r.info.maker) || "";

function letter(c, j) {
  const T = words(c), t = T.thing(c.crisis), at = c.checked;
  const swap = r => T.pick(r.pick, r.pick.stock < r.need ? Math.floor(r.pick.stock / r.qty) : null);
  const doing = r => r.state === "buy" ? T.buyNow(r.weeks) + (r.pick ? " " + swap(r) : "") : r.pick ? swap(r) : r.state === "unknown" ? T.asking : r.maybe ? T.checking : T.looking;
  const found = r => r.state === "short" ? (!r.units ? T.none(r.shops > 1) : T.enough(r.units, c.units))
    : r.state === "buy" ? T.buyAt(r.from) : r.state === "thin" ? T.thin((r.stock + r.own) / r.need)
    : r.state === "single" ? (r.maybe ? T.singleMaybe : T.single) : T.why(r.why);
  // lines without a part number are listed together, so the letter stays readable
  const single = j.flagged.filter(r => r.part), bare = j.flagged.filter(r => !r.part);
  const table = single.map(r => ({ part: r.part, about: [makerOf(r), what(r), T.per(r.qty)].filter(Boolean).join(", "), found: found(r), doing: doing(r), state: r.state }));
  if (bare.length) table.push({ part: T.bare(bare.length), about: T.at(bare.map(r => r.ref).join(", ").split(/[\s,]+/).slice(0, 8).join(", "), bare.reduce((n, r) => n + r.qty, 0) > 8), found: T.noNumber, doing: T.askPlant, state: "unknown" });
  const fine = [];
  if (j.covered.length) fine.push(T.fine(j.covered.length, t, j.flagged.length > 0));
  if (j.out.length && j.scope.length) fine.push(T.out(j.out.length));
  const limits = [];
  const looked = lookedAt(j);
  if (looked.n) limits.push(T.stockMore(at, looked, otherDay(c))); else if (at && j.scope.length) limits.push(T.stock(at));
  if (j.scope.length) limits.push(j.scope.some(r => r.own) ? T.ownYes : T.ownNo);
  if (c.crisis.scope.kind === "maker" && j.scope.length) limits.push(T.origin);
  return { title: T.title(c, T.subject(c.crisis)), re: T.re(c), asked: T.asked(c), answer: answerOf(c, j), table, fine, limits,
    facts: c.crisis.facts.map(f => ({ ...f, t: c.lang === "de" ? f.de : f.t })), next: c.next ? T.next(c.next) : "", made: T.made + (c.caseNo ? ". " + T.ref + " " + c.caseNo : "") };
}

function plain(c, L) {
  const T = words(c), H = T.head, out = [c.sender, c.date, "", T.to + ": " + c.customer, ...(L.re ? [L.re] : []), "", L.title, "", L.asked, L.answer.text, ""];
  if (L.table.length) out.push(H.attention, ...L.table.map(t => "- " + t.part + " (" + t.about + "): " + t.found + " " + t.doing), "");
  if (L.fine.length) out.push(H.fine, ...L.fine.map(t => "- " + t), "");
  if (L.limits.length) out.push(H.limits, ...L.limits.map(t => "- " + t), "");
  if (L.facts.length) out.push(H.facts, ...L.facts.map(f => "- " + f.t + " " + f.url), "");
  if (L.next) out.push(L.next, "");
  out.push(c.approved ? T.by(c.approved) : c.lang === "de" ? "ENTWURF. Noch nicht freigegeben." : "DRAFT. Not approved yet.");
  if (c.caseNo) out.push(L.made);
  return out.join("\n");
}

/* ---- what sales can use after the letter: only what the check found. Always in English, for the CRM.
   F: the findings page in English, if there is one ---- */
function handover(c, j, F) {
  const inScope = j.scope.filter(r => r.part), makers = [...new Set(inScope.map(makerOf).filter(Boolean))];
  const only = c.crisis.scope.kind === "ceramic" && inScope.length > 2 && makers.length === 1;
  const say = only ? "All " + inScope.length + " " + c.crisis.thing[1] + " in this product come from " + makers[0] + ". How many of your other products depend on the same maker?"
    : j.risk.length ? plural(j.risk.length, "part is", "parts are") + " at risk in this one product. Which of your other products use the same " + (j.risk.length === 1 ? "part" : "parts") + "?"
    : j.buy.length ? "You have to buy " + plural(j.buy.length, "part", "parts") + " now for this one product. Which of your other products use the same " + (j.buy.length === 1 ? "part" : "parts") + "?"
    : "This took one parts list. How long would it take you to answer the same question for all your products?";
  return { say, note: [...(c.caseNo ? ["Case: " + c.caseNo] : []), "Source: Crisis Desk, " + c.crisis.name, "Company: " + c.sender, "Product: " + c.product + ", " + num(c.units) + " units", "Result: " + answerOf(c, j).short + ". " + j.risk.length + " at risk, " + (j.buy.length ? j.buy.length + " to buy now, " : "") + j.unknown.length + " not confirmed, " + j.covered.length + " covered", "Checked: " + (c.checked || "not yet"), ...(F ? [...F.also.map(a => "Also checked, " + a.what + ": " + a.items.join(" ")), "Not checked: " + plural(F.unchecked, "part type", "part types")] : []), "Ask next: " + say].join("\n") };
}
