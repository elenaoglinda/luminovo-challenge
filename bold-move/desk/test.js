/* Rule tests. Run them with: python3 check.py */
let bad = 0, done = 0;
const ok = (name, got, want) => { done++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; print("FAIL " + name + "\n  got  " + JSON.stringify(got) + "\n  want " + JSON.stringify(want)); } };
const caps = CRISES[0], nexperia = CRISES[1];
const live = (part, maker, stock, about) => ({ part, maker, stock, about: about || "2.2uF ±10% 100V Ceramic Capacitor X7R 1206", url: "u", checked: "2026-12-24T12:00:00+00:00" });
const run = (text, crisis, stock, extra) => {
  const list = readList(text), s = {}; stock.forEach(x => s[flat(x.part)] = x);
  const c = { lines: list.lines, crisis, units: 1000, margin: 5, stock: s, own: {}, pick: {}, checked: "24 December 2026", product: "pump", sender: "A", customer: "B", date: "24 December 2026", next: "", ...extra };
  const j = judge(c); return { c, j, a: answerOf(c, j), L: letter(c, j), states: j.rows.map(r => r.state) };
};
const H = "Reference,Qty,Manufacturer,PartNumber,Remarks\n", C1 = H + "C1 C2,2,Samsung,CL31B225KCHSNNE,\nR1,1,Yageo,RC0603FR-0710KL,\n";

// reading lists
ok("semicolons, German headers", readList("Bezeichner;Menge;Hersteller;Herstellernummer\nC1;2;Murata;GRM188R71H104KA93D").lines.map(l => [l.part, l.qty, l.maker]), [["GRM188R71H104KA93D", 2, "Murata"]]);
ok("pasted from Excel", readList("Designator\tMPN\tQuantity\nC1\tCL10A105KA8NNNC\t3").lines[0].qty, 3);
ok("title rows above the header", readList("Pump v2;;\n;;\nMPN;Menge;Hersteller\nCL10A105KA8NNNC;3;Samsung").lines.length, 1);
ok("comma inside quotes", readList('Ref,Qty,MPN\n"C1,C2",2,"BSS84AK,215"').lines.map(l => [l.ref, l.part]), [["C1,C2", "BSS84AK,215"]]);
ok("missing quantity is counted", [readList("Ref,MPN\nC1 C2 C3,CL10A105KA8NNNC").lines[0].qty, readList("Ref,MPN\nC1 C2 C3,CL10A105KA8NNNC").warn.length], [3, 1]);
ok("not fitted is left out", readList("Ref,Qty,MPN,DNP\nC1,1,A1234,x\nC2,1,B1234,").lines.map(l => l.part), ["B1234"]);
ok("same part twice is added up", readList(H + "C1,1,S,CL10A105KA8NNNC,\nC2,4,S,CL10A105KA8NNNC,").lines.map(l => l.qty), [5]);
ok("no part number column", !!readList("Ref,Qty,Value\nC1,1,100nF").error, true);
ok("empty", !!readList("  \n ").error, true);
ok("header only", !!readList("Ref,Qty,MPN\n").error, true);

// what counts as a ceramic capacitor
const kind = (part, ref, size, about) => involved({ part, ref, size: size || "", about: about || "", value: "", notes: "", maker: "" }, caps);
ok("ceramic makers", ["CL31B225KCHSNNE", "GRM188R71H104KA93D", "C3216X7R2A225K160AB", "CC0603KRX7R9BB104", "C0805C104K5RACTU", "06035C104KAT2A", "EMK316BBJ476ML-T", "885012107018", "1206B225K101CT", "TCC1206X7R225K101HT"].map(p => kind(p, "C1")), Array(10).fill("yes"));
ok("resistor is not", kind("RC0603FR-0710KL", "R1"), "no");
ok("electrolytic is not", kind("AEK1010470M100R", "C39", "Capacitor_SMD:CP_Elec_10x10"), "no");
ok("film is not", kind("B32529C224J", "C42"), "no");
ok("unclear capacitor is not called safe", kind("XYZ-123", "C5"), "maybe");

// sorting
ok("short", run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 110)]).states, ["short", "out"]);
ok("short: units", run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 110)]).j.units, 55);
ok("exactly enough is low, not short", run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 2000)]).states[0], "thin");
ok("exactly at the margin is enough", run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 10000)]).states[0], "covered");
ok("sold out", run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 0)]).a.text.includes("sold out at the distributor we checked"), true);
ok("own stock covers it", run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 110)], { own: { CL31B225KCHSNNE: 2000 } }).states[0], "covered");
ok("not found is not called safe", run(C1, caps, [{ part: "CL31B225KCHSNNE", problem: "Not found" }]).a.level, "open");
ok("no part number is not called safe", run("Ref,Qty,MPN,Description\nC1,1,,ceramic\nR1,1,X12345,", caps, []).states, ["unknown", "out"]);
ok("nothing involved", run(H + "R1,1,Yageo,RC0603FR-0710KL,", caps, []).a.level, "yes");
ok("X5R where the list asks for X7R", run(H + 'C1,1,S,CL10A225KP8NNNC,"min. 10V, X7R"', caps, [live("CL10A225KP8NNNC", "Samsung", 9e6, "2.2uF ±10% 10V Ceramic Capacitor X5R 0603")]).j.rows[0].notes2.length, 1);

// one maker in trouble
const N = H + "D1,1,Nexperia,PMEG10010ELRX,Alternative: Nexperia PMEG10030ELPX\nD8,1,Nexperia,PESD2CANFD24V-TR,Alternative: onsemi ESDONCAN1LT\nQ1,1,Nexperia,BSS84AK-215,\nD2,1,Vishay,VSS8D3M10,\n";
const n = run(N, nexperia, [live("PMEG10010ELRX", "Nexperia", 9e6), live("PMEG10030ELPX", "Nexperia", 9e6), live("PESD2CANFD24V-TR", "Nexperia", 9e6), live("ESDONCAN1LT", "onsemi", 9e6), live("BSS84AK-215", "Nexperia", 9e6)]);
ok("backup from the same company does not count", n.states, ["single", "covered", "single", "out"]);
ok("a named backup that was not found is not confirmed", run(N, nexperia, [live("PESD2CANFD24V-TR", "Nexperia", 9e6), { part: "ESDONCAN1LT", problem: "Not found" }]).j.rows[1].maybe, true);
ok("maker found by the stock page", run("Ref,Qty,MPN\nD1,1,PMEG10010ELRX", nexperia, [live("PMEG10010ELRX", "Nexperia", 9e6)]).states, ["single"]);
ok("maker unknown is not called safe", run("Ref,Qty,MPN\nD1,1,PMEG10010ELRX", nexperia, []).states, ["unknown"]);
ok("no maker mix-up", [sameMaker("TI", "Texas Instruments"), sameMaker("ON Semiconductor", "onsemi"), sameMaker("Vishay", "Nexperia"), sameMaker("NEXPERIA B.V.", "Nexperia"), sameMaker("Omron", "ON Semiconductor"), sameMaker("EPCOS / TDK", "TDK"), sameMaker("Würth", "Wurth Electronics")], [true, true, false, true, false, true, true]);

// the letter
const s = run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 110)]);
ok("draft until a person approves", plain(s.c, s.L).includes("DRAFT. Not approved yet."), true);
ok("the limits are always in the letter", s.L.limits.length >= 2, true);
ok("no backup is said openly", s.a.text.includes("do not have a backup"), true);
const p = run(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 110)], { pick: { CL31B225KCHSNNE: live("CC1206KKX7R0BB225", "Yageo", 500) } });
ok("a small backup is not oversold", p.L.table[0].doing.includes("250"), true);
ok("typed-in maker: no claim about the news", run(N, otherMaker("Vishay"), [live("VSS8D3M10", "Vishay", 9e6)]).L.facts, []);

// German: the same rules, other words
const de = (text, crisis, stock, extra) => run(text, crisis, stock, { lang: "de", caseNo: "CD-014", ...extra });
const g = de(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 110)]);
ok("German: not the full order", g.a.text, "Noch nicht die ganze Bestellung. Heute gibt es genug Keramikkondensatoren für 55 von 1.000 Einheiten. Für das gefährdete Teil haben wir noch keinen Ersatz.");
ok("German: sold out", de(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 0)]).a.text.startsWith("Noch nicht. Einer der Keramikkondensatoren ist beim geprüften Distributor ausverkauft."), true);
ok("German: other gender for a maker", de(H + "D1,1,Nexperia,BSS84AK-215,", nexperia, [live("BSS84AK-215", "Nexperia", 9e6)]).a.text, "Ja, Stand heute. Es gibt genug Teile von Nexperia für alle 1.000 Einheiten, aber eines davon ist gefährdet. Für das gefährdete Teil haben wir noch keinen Ersatz.");
ok("German: numbers", de(C1, caps, [live("CL31B225KCHSNNE", "Samsung", 4600)]).L.table[0].found, "Reicht heute, aber der Bestand ist knapp: 2,3-mal so viel, wie wir brauchen.");
ok("German: draft until a person approves", plain(g.c, g.L).includes("ENTWURF. Noch nicht freigegeben."), true);
ok("the case number is on the letter and in the CRM note", [plain(g.c, g.L).endsWith("Teile geprüft mit Luminovo. Fall CD-014"), handover(g.c, g.j).note.startsWith("Case: CD-014\n")], [true, true]);
ok("the CRM note stays English", /Result: Not the full order yet/.test(handover(g.c, g.j).note), true);
// every state in both languages: same verdict, same number of statements, and no English left in the German letter
const cases = [[C1, caps, [live("CL31B225KCHSNNE", "Samsung", 0)]], [C1, caps, [live("CL31B225KCHSNNE", "Samsung", 110)]], [C1, caps, [live("CL31B225KCHSNNE", "Samsung", 3000)]], [C1, caps, [live("CL31B225KCHSNNE", "Samsung", 9e6)]], [C1, caps, [{ part: "CL31B225KCHSNNE", problem: "Not found at LCSC. It may be sold out there, or never sold there." }]],
  ["Ref,Qty,MPN,Description\nC1,1,,ceramic\nC2,1,XYZ-123,capacitor\nR1,1,X12345,", caps, []], [H + "R1,1,Yageo,RC0603FR-0710KL,", caps, []], [N, nexperia, [live("PMEG10010ELRX", "Nexperia", 9e6), { part: "ESDONCAN1LT", problem: "Not found" }, live("PESD2CANFD24V-TR", "Nexperia", 9e6)]], ["Ref,Qty,MPN\nD1,1,PMEG10010ELRX", otherMaker("Vishay"), []]];
const ENGLISH = /\b(the|and|not|parts?|stock|units?|enough|our|we|you|your|is|are|for|of|with|yet|today|checked|undefined|null|NaN)\b/i;
ok("both languages reach the same verdict", cases.map(x => { const a = run(...x, { next: "D" }), b = de(...x, { next: "D" }); return a.a.level === b.a.level && a.L.table.length === b.L.table.length && a.L.fine.length === b.L.fine.length && a.L.limits.length === b.L.limits.length && a.L.facts.length === b.L.facts.length && !!a.L.next === !!b.L.next; }), cases.map(() => true));
ok("no English left in the German letter", cases.map(x => { const b = de(...x, { next: "D" }), t = plain(b.c, b.L).replace(/https?:\S+/g, "").replace(/\(?100V X7R 1206\)?/g, ""); return (ENGLISH.exec(t) || [""])[0]; }), cases.map(() => ""));
ok("every fact has a German version", CRISES.every(c => c.de && c.facts.every(f => f.de)), true);

// the findings page for the buyer
const page = (text, crisis, stock, extra) => { const r = run(text, crisis, stock, extra); r.o = otherCrises(r.c, {}); r.F = findings(r.c, r.j, r.o); return r; };
const M = H + "C1 C2,2,Samsung,CL31B225KCHSNNE,\nC3,1,Samsung,CL10A105KA8NNNC,\nD1,1,Nexperia,BSS84AK-215,\nR1,1,Yageo,RC0603FR-0710KL,\n";
const MS = [live("CL31B225KCHSNNE", "Samsung", 1005), live("CL10A105KA8NNNC", "Samsung", 9e6), live("BSS84AK-215", "Nexperia", 9e6)];
const f1 = page(M, caps, MS);
ok("findings: title", f1.F.title, "We checked two ceramic capacitors in your pump. One deserves a closer look.");
ok("findings: need and stock, no claim about lost production", f1.F.table[0].found, "You need 2,000. The distributor lists 1,005. That is enough for 502 of 1,000 units.");
ok("findings: the other crisis is checked too", [f1.F.also.length, f1.F.also[0].items], [1, ["One is in stock but has no confirmed second maker: BSS84AK-215."]]);
ok("findings: counts only what no check covered", [f1.F.unchecked, f1.F.next.head], [1, "One part type is still unchecked"]);
ok("findings: the picture shows the risks of both checks", [f1.F.view.riskPieces, f1.F.view.rows.map(r => r.state)], [3, ["short", "covered", "single", "out"]]);
ok("findings: stock it could not find is not called safe", page(M, caps, MS.slice(0, 2)).F.also[0].items, ["One more line may be affected, but could not be checked."]);
ok("findings: says when nothing was checked", page(M, caps, []).F.title, "We could not check the ceramic capacitors in your pump yet.");
ok("findings: nothing at risk", page(H + "C3,1,Samsung,CL10A105KA8NNNC,", caps, [MS[1]]).F.title, "We checked one ceramic capacitor in your pump. There is enough stock today.");
ok("findings: always warns that production is not judged", cases.every(x => page(...x).F.limits.some(t => /does not show that your production will stop/.test(t))), true);
ok("findings: names the contact, or says one will follow", [page(M, caps, MS, { contact: "A. Rep, 123" }).F.next.call, f1.F.next.call], ["Your contact: A. Rep, 123.", "Your contact at Luminovo will suggest a date."]);
ok("findings: a long risk list is cut, and says so", (() => { const many = Array.from({ length: 6 }, (_, i) => "CL31B225KCHSNN" + i), r = page(H + many.map((m, i) => "C" + i + ",1,Samsung," + m + ",").join("\n"), caps, many.map(m => live(m, "Samsung", 5))); return [r.F.table.length, r.F.notes]; })(), [4, ["2 more are in the letter to your customer."]]);
ok("findings: same shape in German, no English left", cases.concat([[M, caps, MS]]).map(x => { const a = page(...x), b = page(...x, { lang: "de" }); const t = plainFindings(b.c, b.F).replace(/https?:\S+/g, "").replace(/\(?100V X7R 1206\)?/g, ""); return [a.F.table.length === b.F.table.length && a.F.also.length === b.F.also.length && a.F.notes.length === b.F.notes.length && a.F.limits.length === b.F.limits.length, (ENGLISH.exec(t) || [""])[0]]; }), cases.concat([1]).map(() => [true, ""]));
ok("the CRM note carries what the findings page adds", handover(f1.c, f1.j, f1.F).note.includes("Also checked, Nexperia parts: One is in stock but has no confirmed second maker: BSS84AK-215.\nNot checked: 1 part type"), true);
ok("the letter says who asked", [plain(f1.c, f1.L).includes("You asked if we can still deliver your 1,000 units."), plain(g.c, g.L).includes("Sie haben gefragt, ob wir Ihre Bestellung noch liefern können.")], [true, true]);

// other sellers: one shop is not the market
const at = (seller, stock, weeks) => ({ seller, stock, weeks: weeks || 0 }), CAP = "CL31B225KCHSNNE";
const with2 = (first, extra, o) => run(C1, caps, [first], { more: { [CAP]: extra }, looked: "27 December 2026", ...o });
const three = [at("Future Electronics", 758000, 52), at("Farnell", 52505, 23), at("Arrow", 15697, 52)];
const b0 = with2(live(CAP, "Samsung", 0), three);
ok("sellers: sold out at the first, enough at others means buy now", [b0.states[0], b0.a.level, b0.j.risk.length, b0.j.rows[0].look], ["buy", "buy", 0, 0]);
ok("sellers: the answer", b0.a.text, "Yes, if we buy now. There are enough ceramic capacitors in stock for all 1,000 units. We have to buy one type from other distributors. If it sells out, a new delivery can take 52 weeks.");
ok("sellers: the row in the letter", [b0.L.table[0].found, b0.L.table[0].doing], ["In stock at Future Electronics, Farnell and Arrow.", "A new delivery can take 52 weeks."]);
ok("sellers: the letter says who was asked and when", b0.L.limits[0], "Stock was checked at LCSC on 24 December 2026. For 1 part, we also looked at Future Electronics, Farnell and Arrow on 27 December 2026. Stock changes every day, and nothing is reserved yet.");
ok("sellers: the same day is not said twice", with2(live(CAP, "Samsung", 0), three, { looked: "24 December 2026" }).L.limits[0].split("December").length, 2);
ok("sellers: a shortage needs two more looks", [[], [at("Arrow", 0)], [at("Arrow", 0), at("TME", 0)]].map(x => with2(live(CAP, "Samsung", 110), x).j.rows[0].look), [2, 1, 0]);
ok("sellers: low stock needs them too, enough stock does not", [2000, 10000].map(n => run(C1, caps, [live(CAP, "Samsung", n)]).j.rows[0].look), [2, 0]);
ok("sellers: zero everywhere is said plainly", with2(live(CAP, "Samsung", 0), [at("Arrow", 0), at("TME", 0)]).a.text.startsWith("Not yet. One of the ceramic capacitors is sold out at every distributor we checked."), true);
ok("sellers: stock is added up", [with2(live(CAP, "Samsung", 110), [at("Arrow", 890), at("TME", 0)]).j.units, with2(live(CAP, "Samsung", 110), [at("Arrow", 1890)]).states[0]], [500, "thin"]);
ok("sellers: the first shop alone is enough, so nothing to rush", with2(live(CAP, "Samsung", 2000), [at("Arrow", 9e6, 52)]).states[0], "covered");
ok("sellers: own stock closes the gap", with2(live(CAP, "Samsung", 0), three, { own: { [CAP]: 2000 } }).states[0], "covered");
const gone = { part: CAP, problem: "Not found at LCSC. It may be sold out there, or never sold there." }, broken = { part: CAP, problem: "The stock check failed: timeout" };
ok("sellers: not found at LCSC, found elsewhere", [with2(gone, []).states[0], with2(gone, []).j.rows[0].look, with2(gone, three).states[0], with2(gone, [at("Arrow", 0), at("TME", 0)]).states[0]], ["unknown", 2, "buy", "unknown"]);
ok("sellers: a failed lookup is not counted as a look", with2(broken, [at("Arrow", 500)]).j.rows[0].why, "500 pieces in stock at Arrow. Enough for 250 of 1,000 units.");
ok("sellers: more stock never replaces a second maker", run(H + "D1,1,Nexperia,BSS84AK-215,", nexperia, [live("BSS84AK-215", "Nexperia", 0)], { more: { [flat("BSS84AK-215")]: three } }).states[0], "single");
ok("sellers: German", de(C1, caps, [live(CAP, "Samsung", 0)], { more: { [CAP]: three }, looked: "27. Dezember 2026" }).a.text, "Ja, wenn wir jetzt kaufen. Es gibt genug Keramikkondensatoren für alle 1.000 Einheiten. Für einen Typ brauchen wir andere Distributoren. Ist er ausverkauft, kann eine neue Lieferung 52 Wochen dauern.");
ok("sellers: the CRM note says it", handover(b0.c, b0.j).note.includes("Result: Yes, if you buy now. 0 at risk, 1 to buy now, 0 not confirmed, 0 covered"), true);
const f2 = page(M, caps, [live(CAP, "Samsung", 0), ...MS.slice(1)], { more: { [CAP]: three }, looked: "27 December 2026" });
ok("sellers: findings page", [f2.F.title, f2.F.table[0].found], ["We checked two ceramic capacitors in your pump. One has to be bought now.", "You need 2,000. The first distributor has none. Future Electronics, Farnell and Arrow have 826,202. If they sell out, a new delivery can take 52 weeks."]);
ok("sellers: findings page names what was looked at", f2.F.limits.slice(0, 2), ["The stock is from the distributor LCSC, on 24 December 2026. For one part, a person also looked at Future Electronics, Farnell and Arrow on 27 December 2026.", "Your own stock and your supplier contracts are not included."]);
const pairs = [[0, three], [110, [at("Arrow", 890), at("TME", 0)]], [110, [at("Arrow", 2500, 1)]], [0, [at("Arrow", 0), at("TME", 0)]], [0, [at("Arrow", 9e6)]]];
ok("sellers: same shape in German, no English left", pairs.map(([n, x]) => { const go = o => page(M, caps, [live(CAP, "Samsung", n), ...MS.slice(1)], { more: { [CAP]: x }, looked: "D", ...o }), a = go({}), b = go({ lang: "de" });
  const t = (plain(b.c, b.L) + plainFindings(b.c, b.F) + words(b.c).picture(b.c, 9, 1, 2, 3)).replace(/https?:\S+/g, "").replace(/Future Electronics|\(?100V X7R 1206\)?/g, "");
  return [a.a.level === b.a.level && a.L.table.length === b.L.table.length && a.L.limits.length === b.L.limits.length && a.F.limits.length === b.F.limits.length && a.F.table.length === b.F.table.length, (ENGLISH.exec(t) || [""])[0]]; }), pairs.map(() => [true, ""]));

print(bad ? bad + " of " + done + " rule tests failed" : "OK: " + done + " rule tests passed");
if (bad) throw new Error("rule tests failed");
