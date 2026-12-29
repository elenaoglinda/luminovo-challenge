// Rule tests for the sales tool: which objection it hears, and when it has to stop.
// Run by check.py. Each line: what the buyer says, the lead objection it should hear, the status.
const CASES = [
  ["ems", "US", "My two estimators know every part by heart. New software would slow us down for half a year.", "tenure", "ready"],
  ["sensors", "DACH", "We already have a risk tool. Our problem is cost, and we only see it when development is finished.", "latecost", "ready"],
  ["medical", "EU", "Show me a medical device maker that passed its audit with your software and got its money back within a year.", "audit", "person"],
  ["auto", "EU", "Our auditors never accept savings that a supplier reports. How do I know this is real money?", "booked", "person"],
  ["industrial", "DACH", "Unsere Finanzabteilung glaubt solche Einsparungen nicht.", "booked", "person"],
  ["medical", "EU", "Can your AI see our patient data?", "security", "stop"],
  ["ems", "DACH", "Wer kann unsere Stücklisten sehen?", null, "stop"],
  ["aero", "US", "We are under NDA with our customer.", "security", "stop"],
  ["energy", "US", "We buy everything through our contract manufacturer, so we don't need this.", "viaems", "ready"],
  ["consumer", "DACH", "Unser Auftragsfertiger kauft die Teile.", "viaems", "ready"],
  ["industrial", "DACH", "Wir haben gerade erst ein neues ERP eingeführt, noch ein Projekt schaffen wir dieses Jahr nicht.", "notime", "ready"],
  ["ems", "DACH", "Das ist mir zu teuer, unsere Excel-Tabellen reichen.", "roi", "ready"],
  ["ems", "US", "We already use a quoting tool.", "quotetool", "ready"],
  ["ems", "EU", "Your logo is ugly.", null, "stop"],
  // from the final review on 28 December: the tool missed or misread all of these
  ["ems", "DACH", "Your price is too high for a company our size.", "roi", "ready"],
  ["industrial", "DACH", "Wir haben SAP, das reicht uns.", "erp", "ready"],
  ["sensors", "DACH", "Ich glaube nicht, dass Sie uns 10 Prozent sparen.", "booked", "person"],
  ["auto", "DACH", "We don't have time for this before summer.", "notime", "ready"],
  ["medical", "US", "What happens to our jobs if AI does the quoting?", "jobs", "stop"],
  ["consumer", "US", "Our supplier in China gives us the best prices already.", "goodprice", "ready"],
  ["ems", "DACH", "Wir warten lieber noch ein Jahr.", "notime", "ready"],
  ["auto", "DACH", "Unsere Speicherchips sind ab 2028 nicht gesichert. Können Sie da helfen?", "risk", "ready"],
  ["ems", "US", "I tried ChatGPT for this and it invented part numbers.", "trust", "ready"],
  ["consumer", "US", "We build our own tool in-house.", "inhouse", "ready"],
  ["ems", "US", "We only have five quotes a month, this is overkill.", "toosmall", "ready"],
  ["industrial", "EU", "Unsere Lieferanten antworten nie auf Portale.", "join", "ready"],
  // from a third round on 29 December: two were misread, two were missed
  ["ems", "US", "Our quotes are already accurate.", null, "stop"],
  ["consumer", "EU", "Component prices will fall anyway next year.", null, "stop"],
  ["sensors", "DACH", "Wir entwickeln unsere Software selbst.", "inhouse", "ready"],
  ["ems", "UK", "We just switched to QuoteCQ last month.", "quotetool", "ready"],
  // no public story answers these two, so it has to say so
  ["aero", "US", "Can you handle obsolescence? Half our parts are end of life.", null, "stop"],
  ["ems", "US", "Send me some information by email.", null, "stop"],
];
const wrong = CASES.map(([industry, region, objection, lead, status]) => {
  const a = answer({ industry, region, contact: "", objection }), got = a.hits[0] ? a.hits[0].id : null;
  return (lead !== null && got !== lead) || a.status !== status ? `heard ${got}, ${a.status}, instead of ${lead}, ${status}: ${objection}` : null;
}).filter(Boolean);
const report = wrong.length ? "FAIL\n" + wrong.join("\n") : `OK: ${CASES.length} objections understood as intended`;
(typeof print === "function" ? print : console.log)(report);
