/* The impact model: every assumption, where it comes from, and the maths. No page code in here.
   Each number has two values: [careful, ambitious].
   from: a key of SOURCES (public source), "ours" (our own assumption) or "ask" (only Luminovo knows it, replace it first). */
const SOURCES = {
  mail: { by: "DirectMail.io, quoting the ANA response rate report", url: "https://directmail.io/direct-mail-response-rate", q: "house lists average 5–9% and prospect lists 2.0–4.4%" },
  funnel: { by: "Belkins, survey of B2B sales teams, 2026", url: "https://belkins.io/blog/sales-pipeline-statistics", q: "the median MQL-to-sales-qualified lead (SQL) and SQL-to-opportunity conversion rates are both 11–20%" },
  wins: { by: "Belkins, survey of B2B sales teams, 2026", url: "https://belkins.io/blog/sales-pipeline-statistics", q: "the median opportunity-to-closed-won rate is 21–30%" },
  saas: { by: "First Page Sage, B2B SaaS row, 2026", url: "https://firstpagesage.com/seo-blog/sales-funnel-conversion-rate-benchmarks-report/", q: "B2B SaaS 39% 38% 42% 37%" },
  demo: { by: "SaaS Hero, 2026", url: "https://www.saashero.net/uncategorized/b2b-saas-demo-conversion-benchmarks/", q: "a visitor-to-demo request rate of 1–3% sits in the typical median range" },
  card: { by: "Kompyte, a battlecard vendor", url: "https://www.kompyte.com/blog/sales-battlecards-roi", q: "averaged an up to 30% increase in win rate" },
  leave: { by: "Visionary, study of B2B software companies, 2026", url: "https://visionary-marketing.co.uk/blog/saas-churn-benchmarks-2026", q: "Mid-market ($12,000-$50,000) 3.4% 33%" },
  leave2: { by: "Prospeo, 2026", url: "https://prospeo.io/s/saas-churn-rate-benchmark", q: "Mid-Market ($5k-$50k) 1-3% 11-30%" },
  wage: { by: "Destatis, 2025, information and communication", url: "https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/04/PD26_148_624.html", q: "Information und Kommunikation 49,0 58,5" },
};

const INPUTS = {
  // shared by every part
  open: { v: [15, 42], unit: "%", name: "Qualified leads that become a sales opportunity", from: ["funnel", "saas"], why: "Careful is the middle of the 11 to 20% that sales teams report. Ambitious is the B2B software average of 42%." },
  win: { v: [21, 37], unit: "%", name: "Opportunities won", from: ["wins", "saas"], why: "Careful is the low end of the reported median. Ambitious is the B2B software average." },
  value: { v: [12000, 30000], unit: "€", name: "First-year value of one customer", from: ["ask"], why: "Luminovo publishes no prices, so this is a guess. It moves every euro on this page. Replace it first." },
  stay: { v: [3, 5], unit: "years", name: "How long a customer stays", from: ["leave", "leave2"], why: "Software at this price loses 11 to 33% of its customers a year. Careful: one in three leaves each year. Ambitious: one in five. Only used for the last sentence about the next €5,000." },
  hour: { v: [60, 60], unit: "€", name: "Cost of one working hour", from: ["wage"], why: "An hour in information and communication cost €58.50 in Germany in 2025. We rounded up." },
  fit: { v: [50, 75], unit: "%", name: "Replies from the right person at the right company", from: ["ours"], why: "We pick the companies by hand, so most should fit. Nobody has tested it." },
  // 1 radar
  acts: { v: [2, 4], unit: "", name: "Radar items a month worth contacting companies about", from: ["ours"], why: "In our first five runs, 2 of the 6 “act” items gave a rep a direct reason to contact companies. Both came from the first run, which also caught older news. So even 2 a month is not proven yet." },
  accounts: { v: [10, 20], unit: "", name: "Companies contacted per item", from: ["ours"], why: "What one rep can check and contact with care in half a day." },
  talk: { v: [2, 5], unit: "%", name: "Contacted companies that agree to talk", from: ["mail"], why: "From the low end for strangers to the low end for known contacts. These are US figures for letters, the closest public number." },
  // 2 sales tool and battlecard
  deals: { v: [10, 40], unit: "", name: "Open deals in 90 days where a rep uses the tool", from: ["ask"], why: "HubSpot knows the number of open deals. We do not." },
  lift: { v: [1, 4], unit: "points", name: "Rise in the share of deals won", from: ["ours", "card"], why: "Vendors of battlecards claim up to 30% more wins. That is advertising, so we count on far less." },
  upkeep: { v: [20, 20], unit: "h", name: "Hours to keep stories and battlecard up to date", from: ["ours"], why: "About an hour and a half a week." },
  // 3 messaging
  visits: { v: [300, 1000], unit: "", name: "Visits a month to the demo page", from: ["ask"], why: "A guess. The website statistics have the real number." },
  ask: { v: [1, 3], unit: "%", name: "Visitors who ask for a demo today", from: ["demo"], why: "The typical range for software sold by a sales team." },
  better: { v: [5, 20], unit: "%", name: "More demo requests after the fix", from: ["ours"], why: "The demo page no longer says it can take up to a year. No public number shows what that is worth." },
  good: { v: [15, 38], unit: "%", name: "Demo requests that are qualified leads", from: ["funnel", "saas"], why: "Middle of the reported 11 to 20%, and the B2B software average of 38%." },
  fix: { v: [12, 12], unit: "h", name: "Hours to change the three pages", from: ["ours"], why: "Copy, design and approval. The new section is already written." },
  // 4 the Crisis Desk
  known: { v: [60, 60], unit: "", name: "Invited companies that already know Luminovo", from: ["ours"], why: "Open and stalled deals, invited by their own rep." },
  knownRate: { v: [5, 15], unit: "%", name: "Known companies that bring a parts list", from: ["mail", "ours"], why: "Careful is the low end for letters to known contacts. Ambitious is our assumption, because their own rep asks them." },
  cold: { v: [240, 240], unit: "", name: "Letters to companies that do not know Luminovo", from: ["ours"], why: "By post, because cold emails and LinkedIn messages need consent in Germany." },
  coldRate: { v: [1, 2.2], unit: "%", name: "Strangers who bring a parts list", from: ["mail", "ours"], why: "Half the benchmark of 2.0 to 4.4%, because bringing a parts list is harder than sending a reply." },
  places: { v: [20, 20], unit: "", name: "Places in one round", from: ["ours"], why: "What one engineer can check with care in eight weeks." },
  cash: { v: [4000, 4000], unit: "€", name: "Money spent on one round", from: ["ours"], why: "Our estimates: letters and postage €900, engineer €2,000, German check €400, hosting and stock data €200, reserve €500." },
  work: { v: [60, 60], unit: "h", name: "Own working hours for one round", from: ["ours"], why: "Choosing the companies, briefing sales, and 30 minutes per parts list." },
  // the missing case study: only an option for the next €5,000
  blocked: { v: [2, 8], unit: "", name: "Open deals where the missing proof is the obstacle", from: ["ask"], why: "Reps know this. Deal C in our test was one." },
  proof: { v: [3, 10], unit: "points", name: "Rise in the share of those deals won", from: ["ours"], why: "One good story rarely decides a deal on its own." },
};
/* fixed, not worth a field: a rep needs 15 minutes per company, a person reads the radar half an hour each working day */
const REP_HOURS = 0.25, RADAR_HOURS = 30, MONTHS = 3, STUDY = { cash: 5000, hours: 10 };

const PARTS = {
  radar: { name: "Market radar", say: ["The radar finds ", "acts", " items a month worth acting on. For each one, reps contact ", "accounts", " companies, and ", "talk", "% agree to talk."] },
  sales: { name: "Sales tool and battlecard", say: ["Reps use the right story and the battlecard in ", "deals", " open deals. The share they win rises by ", "lift", " points. That also counts for the new deals from the other parts."] },
  pages: { name: "Clearer website pages", say: ["The demo page gets ", "visits", " visits a month, and ", "ask", "% ask for a demo. The fix brings ", "better", "% more requests. ", "good", "% of them are qualified."] },
  desk: { name: "The Crisis Desk", say: ["Reps invite ", "known", " companies they know, and ", "knownRate", "% bring a parts list. We post ", "cold", " letters to strangers, and ", "coldRate", "% bring one. The round has ", "places", " places and costs €", "cash", "."] },
};

const pct = x => x / 100;
/* one case in, one result per part out. n holds one number per input. */
function run(n, on) {
  const yes = p => !on || on[p] !== false, r = {};
  const path = (reach, leads, cash, hours) => { const opps = leads * pct(n.open), pipeline = opps * n.value; return { reach, leads, opps, pipeline, revenue: pipeline * pct(n.win), cash, hours, cost: cash + hours * n.hour }; };
  const contacted = n.acts * MONTHS * n.accounts;
  if (yes("radar")) r.radar = path(contacted, contacted * pct(n.talk) * pct(n.fit), 0, RADAR_HOURS + contacted * REP_HOURS);
  if (yes("pages")) { const visits = n.visits * MONTHS; r.pages = { ...path(visits, visits * pct(n.ask) * pct(n.better) * pct(n.good), 0, n.fix), requests: visits * pct(n.ask) * pct(n.better) }; }
  if (yes("desk")) { const lists = Math.min(n.places, n.known * pct(n.knownRate) + n.cold * pct(n.coldRate)); r.desk = { ...path(n.known + n.cold, lists * pct(n.fit), n.cash, n.work), lists, first: Math.min(n.places, n.known * pct(n.knownRate)) }; }
  if (yes("sales")) {
    // the tool brings no new leads. It lifts the share won, in open deals and in the new ones from the other parts
    const fresh = Object.values(r).reduce((s, x) => s + x.opps, 0), up = Math.min(pct(n.lift), 1 - pct(n.win));
    r.sales = { reach: n.deals, leads: 0, opps: 0, pipeline: 0, touched: n.deals * n.value, revenue: (n.deals + fresh) * up * n.value, cash: 0, hours: n.upkeep, cost: n.upkeep * n.hour };
  }
  const all = Object.values(r), sum = k => all.reduce((s, x) => s + x[k], 0);
  return { parts: r, total: { leads: sum("leads"), opps: sum("opps"), pipeline: sum("pipeline"), revenue: sum("revenue"), cash: sum("cash"), hours: sum("hours"), cost: sum("cost") } };
}
const pick = (values, i) => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v[i]]));
/* halfway between the two cases. The geometric mean, so that one large number does not decide it. */
const middle = values => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Math.sqrt(v[0] * v[1])]));

/* what one euro brings back in first-year revenue, for each thing money could go to */
function perEuro(n) {
  const { parts: p } = run(n), study = { revenue: n.blocked * Math.min(pct(n.proof), 1 - pct(n.win)) * n.value, cost: STUDY.cash + STUDY.hours * n.hour };
  const x = o => o.cost > 0 ? o.revenue / o.cost : 0;
  return { desk: x(p.desk), radar: x(p.radar), study: x(study), sales: x(p.sales), pages: x(p.pages) };
}
/* the same, over all the years a customer stays. Every extra win brings the first-year value again each year. */
const overYears = (back, n) => back * Math.max(1, n.stay);
/* only these can take another €5,000. The page fix and the sales tool cost a few hours and are done after that. */
const TAKES_MONEY = ["desk", "radar", "study"];

function decide(values) {
  const low = pick(values, 0), mid = middle(values), back = perEuro(mid);
  const best = [...TAKES_MONEY].sort((a, b) => back[b] - back[a])[0];
  const perLead = pct(mid.open) * pct(mid.win) * mid.value, d = run(mid).parts;
  const need = (cost, each) => each > 0 ? Math.ceil(cost / each - 1e-9) : Infinity;
  return { best, back, years: overYears(back[best], mid), yearsLow: overYears(perEuro(low)[best], low),
    gate: Math.max(1, Math.round(low.known * pct(low.knownRate))),             // day 30: the careful case, from the known companies
    lists: need(d.desk.cost, pct(mid.fit) * perLead),                          // day 90: parts lists that earn one round back
    expected: d.desk.lists, deskCost: d.desk.cost,
    talks: need(5000, pct(mid.fit) * perLead), wins: need(STUDY.cash + STUDY.hours * mid.hour, mid.value) };
}
