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
   single   in stock, but no backup from another maker (only when one maker is in trouble)
   unknown  could not be checked                    covered enough stock      out  not involved */
function judge(c) {
  const find = p => c.stock[flat(p)], maker = c.crisis.scope.kind === "maker";
  const rows = c.lines.map(l => {
    const info = l.part ? find(l.part) : null, v = involved(l, c.crisis, info);
    const r = { ...l, info, need: l.qty * c.units, own: c.own[l.id] || 0, pick: c.pick[l.id] || null, notes2: [] };
    if (v === "no") {
      r.state = "out";
      return r;
    }
    if (v === "maybe") { r.state = "unknown"; r.why = maker ? "The list does not say who makes it." : "The list does not say whether it is ceramic."; return r; }
    if (r.own >= r.need) { r.state = "covered"; r.why = "Covered by your own stock."; return r; }
    if (!l.part) { r.state = "unknown"; r.why = "The list has no part number for it."; return r; }
    if (!info || info.problem) { r.state = "unknown"; r.why = info ? info.problem : "Not checked yet."; return r; }
    const asks = /\b(X7R|C0G|NP0)\b/i.exec(l.notes), has = /\b(X5R|X6S|X7R|X7S|C0G|NP0)\b/i.exec(info.about || "");
    if (asks && has && /X7R/i.test(asks[1]) && /X5R|X6S/i.test(has[1])) r.notes2.push("The list asks for " + asks[1].toUpperCase() + ", but this part is " + has[1].toUpperCase() + ". Ask an engineer which is right.");
    const have = info.stock + r.own;
    r.units = Math.floor(have / l.qty);
    if (have < r.need) { r.state = "short"; r.why = plural(info.stock, "piece", "pieces") + " in stock. Enough for " + num(r.units) + " of " + num(c.units) + " units."; }
    else if (have < r.need * c.margin) { r.state = "thin"; r.why = plural(info.stock, "piece", "pieces") + " in stock. Enough for " + num(c.units) + " units, but only " + (have / r.need).toFixed(1) + " times what you need."; }
    else { r.state = "covered"; r.why = plural(info.stock, "piece", "pieces") + " in stock, " + num(have / r.need) + " times what you need."; }
    if (maker) {
      const alts = named(l).map(p => ({ part: p, info: find(p) }));
      const other = alts.find(a => a.info && a.info.maker && !sameMaker(a.info.maker, c.crisis.scope.maker));
      const own = alts.find(a => a.info && a.info.maker && sameMaker(a.info.maker, c.crisis.scope.maker));
      if (other) { r.backup = other.info; r.notes2.push("The list names a backup from another maker: " + other.info.maker + " " + other.part + "."); }
      else if (own) r.notes2.push("The backup in the list, " + own.part + ", is made by the same company.");
      else if (alts.length) { r.maybe = true; r.notes2.push("The list names " + alts[0].part + " as a backup, but its maker and stock could not be confirmed."); }
      if (r.state === "covered" && !other) { r.state = "single"; r.why = plural(info.stock, "piece", "pieces") + " in stock, but " + (r.maybe ? "the backup is not confirmed." : "there is no backup from another maker."); }
    }
    return r;
  });
  const is = (...s) => rows.filter(r => s.includes(r.state));
  const risk = [...is("short").sort((a, b) => a.units - b.units), ...is("thin").sort((a, b) => a.units - b.units), ...is("single")], flagged = [...risk, ...is("unknown")], scope = rows.filter(r => r.state !== "out");
  const units = is("short").length ? Math.min(...is("short").map(r => r.units)) : c.units;
  return { rows, flagged, risk, short: is("short"), thin: is("thin"), single: is("single"), unknown: is("unknown"), covered: is("covered"), out: is("out"), scope,
    units, pieces: rows.reduce((n, r) => n + r.qty, 0), riskPieces: risk.reduce((n, r) => n + r.qty, 0) };
}

/* ---- what the letter says ---- */
function answerOf(c, j) {
  const [one, many] = c.crisis.thing, order = num(c.units) + " units";
  const picked = j.risk.filter(r => r.pick), them = j.risk.length === 1 ? "the part at risk" : "the " + j.risk.length + " parts at risk";
  const backup = !j.risk.length ? "" : picked.length === j.risk.length
    ? (j.risk.length === 1 ? " We have found a possible backup for the part at risk, and our engineers are checking it." : " We have found a possible backup for each of the " + j.risk.length + " parts at risk, and our engineers are checking them.")
    : picked.length ? " We have a possible backup for " + picked.length + " of the " + j.risk.length + " parts at risk, and are looking for the rest."
    : " We do not have a backup for " + them + " yet.";
  const open = j.unknown.length ? " We could not check " + plural(j.unknown.length, "part", "parts") + " yet." : "";
  if (!j.scope.length) return { level: "yes", short: "No, not affected", text: "Your product is not affected. None of its parts is a " + one + "." };
  const none = j.short.filter(r => !r.units).length;
  if (none) return { level: "no", short: "Not yet", text: "Not yet. " + (none === 1 ? "One of the " : none + " of the ") + many + (none === 1 ? " is" : " are") + " sold out at the distributor we checked." + backup + open };
  if (j.short.length) return { level: "no", short: "Not the full order yet", text: "Not the full order yet. Today we can confirm " + many + " for " + num(j.units) + " of your " + order + "." + backup + open };
  if (j.unknown.length) return { level: "open", short: "Not confirmed yet", text: "We cannot confirm the full order yet, because " + (j.unknown.length === 1 ? "one part still needs" : num(j.unknown.length) + " parts still need") + " checking." + (j.scope.length > j.unknown.length ? " The other " + many + " are available for all " + order + " today." : "") + backup };
  if (j.risk.length) return { level: "care", short: "Yes, with a risk", text: "Yes, as of today. There are enough " + many + " in stock for all " + order + ", but " + (j.risk.length === 1 ? "one of them is" : j.risk.length + " of them are") + " at risk." + backup };
  return { level: "yes", short: "Yes, as of today", text: "Yes, as of today. There are enough " + many + " in stock for all " + order + "." };
}

const what = r => (r.info && r.info.about ? r.info.about.replace(/\s*(Ceramic Capacitor|Surface Mount)\s*/g, " ").replace(/ ±[\d.]+%/, "").replace(/( s)? RoHS\b/, "") : r.value || "").trim();
const makerOf = r => r.maker || (r.info && r.info.maker) || "";

function letter(c, j) {
  const [one, many] = c.crisis.thing, at = c.checked;
  const doing = r => r.pick ? "Possible backup: " + r.pick.maker + " " + r.pick.part + ", " + num(r.pick.stock) + " in stock" + (r.pick.stock < r.need ? ", enough for " + num(Math.floor(r.pick.stock / r.qty)) + " units" : "") + ". Our engineers are checking it."
    : r.state === "unknown" ? "We are asking our supplier to confirm it." : r.maybe ? "Our engineers are checking it." : "We are looking for a backup.";
  const found = r => r.state === "short" ? (!r.units ? "Sold out at the distributor we checked." : "Enough for " + num(r.units) + " of " + num(c.units) + " units.")
    : r.state === "thin" ? "Enough today, but stock is low: " + (( r.info.stock + r.own) / r.need).toFixed(1) + " times what we need."
    : r.state === "single" ? (r.maybe ? "In stock today, but the backup is not confirmed yet." : "In stock today, but only one company makes it for us.") : r.why;
  // lines without a part number are listed together, so the letter stays readable
  const single = j.flagged.filter(r => r.part), bare = j.flagged.filter(r => !r.part);
  const table = single.map(r => ({ part: r.part, about: [makerOf(r), what(r), r.qty + " per unit"].filter(Boolean).join(", "), found: found(r), doing: doing(r), state: r.state }));
  if (bare.length) table.push({ part: plural(bare.length, "line", "lines") + " without a part number", about: "Positions " + bare.map(r => r.ref).join(", ").split(/[\s,]+/).slice(0, 8).join(", ") + (bare.reduce((n, r) => n + r.qty, 0) > 8 ? " and others" : ""), found: "Cannot be checked without a part number.", doing: "We are asking our production team for the exact parts.", state: "unknown" });
  const fine = [];
  if (j.covered.length) fine.push(plural(j.covered.length, (j.flagged.length ? "other " : "") + one, (j.flagged.length ? "other " : "") + many) + (j.covered.length === 1 ? " has" : " have") + " enough stock, with a safety margin.");
  if (j.out.length && j.scope.length) fine.push("The other " + (j.out.length === 1 ? "part type is" : num(j.out.length) + " part types are") + " not part of this problem, so " + (j.out.length === 1 ? "its stock was" : "their stock was") + " not checked.");
  const limits = [];
  if (at && j.scope.length) limits.push("Stock was checked at one distributor, LCSC, on " + at + ". It changes every day, and nothing is reserved yet.");
  if (j.scope.length) limits.push(j.scope.some(r => r.own) ? "This includes the stock in our own warehouse." : "Stock in our own warehouse is not included.");
  if (c.crisis.scope.kind === "maker" && j.scope.length) limits.push("Stock does not show where a part was made. Proof of origin has to come from the supplier.");
  return { title: c.crisis.subject + ": can we still deliver the " + c.product + "?", answer: answerOf(c, j), table, fine, limits,
    facts: c.crisis.facts, next: c.next ? "We will write to you again by " + c.next + ", or earlier if anything changes." : "" };
}

function plain(c, L) {
  const out = [c.sender, c.date, "", "To: " + c.customer, "", L.title, "", L.answer.text, ""];
  if (L.table.length) out.push("Parts that need attention", ...L.table.map(t => "- " + t.part + " (" + t.about + "): " + t.found + " " + t.doing), "");
  if (L.fine.length) out.push("Parts that are fine", ...L.fine.map(t => "- " + t), "");
  if (L.limits.length) out.push("What this check does not cover", ...L.limits.map(t => "- " + t), "");
  if (L.facts.length) out.push("Background", ...L.facts.map(f => "- " + f.t + " " + f.url), "");
  if (L.next) out.push(L.next, "");
  out.push(c.approved ? "Approved by " + c.approved.name + ", " + c.approved.role + ", " + c.approved.date : "DRAFT. Not approved yet.");
  return out.join("\n");
}

/* ---- what sales can use after the letter: only what the check found ---- */
function handover(c, j) {
  const inScope = j.scope.filter(r => r.part), makers = [...new Set(inScope.map(makerOf).filter(Boolean))];
  const only = c.crisis.scope.kind === "ceramic" && inScope.length > 2 && makers.length === 1;
  const say = only ? "All " + inScope.length + " " + c.crisis.thing[1] + " in this product come from " + makers[0] + ". How many of your other products depend on the same maker?"
    : j.risk.length ? plural(j.risk.length, "part is", "parts are") + " at risk in this one product. Which of your other products use the same " + (j.risk.length === 1 ? "part" : "parts") + "?"
    : "This took one parts list. How long would it take you to answer the same question for all your products?";
  return { say, note: ["Source: Crisis Desk, " + c.crisis.name, "Company: " + c.sender, "Product: " + c.product + ", " + num(c.units) + " units", "Result: " + answerOf(c, j).short + ". " + j.risk.length + " at risk, " + j.unknown.length + " not confirmed, " + j.covered.length + " covered", "Checked: " + (c.checked || "not yet"), "Ask next: " + say].join("\n") };
}
