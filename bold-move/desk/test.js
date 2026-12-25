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

print(bad ? bad + " of " + done + " rule tests failed" : "OK: " + done + " rule tests passed");
if (bad) throw new Error("rule tests failed");
