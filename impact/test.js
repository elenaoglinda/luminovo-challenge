/* Rule tests. Run them with: python3 impact/check.py */
let bad = 0, done = 0;
const ok = (name, got, want) => { done++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; print("FAIL " + name + "\n  got  " + JSON.stringify(got) + "\n  want " + JSON.stringify(want)); } };
const near = (name, got, want) => ok(name, Math.abs(got - want) < 1e-6 * Math.max(1, Math.abs(want)) ? "same" : got, "same");
const V = Object.fromEntries(Object.entries(INPUTS).map(([k, x]) => [k, x.v])), low = pick(V, 0), high = pick(V, 1);
const L = run(low), H = run(high);

// worked out by hand, careful case
near("radar leads", L.parts.radar.leads, 2 * 3 * 10 * .02 * .5);
near("radar cost", L.parts.radar.cost, (30 + 60 * .25) * 60);
near("page leads", L.parts.pages.leads, 900 * .01 * .05 * .15);
near("desk lists", L.parts.desk.lists, 60 * .05 + 240 * .01);
near("desk revenue", L.parts.desk.revenue, 5.4 * .5 * .15 * .21 * 12000);
near("desk cost", L.parts.desk.cost, 4000 + 60 * 60);
near("tool revenue counts open and new deals once", L.parts.sales.revenue, (10 + L.total.opps) * .01 * 12000);
near("total is the sum of the parts", H.total.revenue, ["radar", "pages", "desk", "sales"].reduce((s, k) => s + H.parts[k].revenue, 0));

// it behaves
ok("careful is never above ambitious", Object.keys(L.parts).every(k => L.parts[k].revenue <= H.parts[k].revenue && L.parts[k].leads <= H.parts[k].leads), true);
ok("the desk never exceeds its places", run({ ...high, knownRate: 100 }).parts.desk.lists, 20);
ok("the tool brings no new pipeline", [L.parts.sales.leads, L.parts.sales.pipeline], [0, 0]);
ok("a part that is switched off is gone", run(low, { desk: false }).parts.desk, undefined);
near("switching the desk off also takes its deals from the tool", L.parts.sales.revenue - run(low, { desk: false }).parts.sales.revenue, L.parts.desk.opps * .01 * 12000);
ok("win rate cannot pass 100%", run({ ...low, win: 100, lift: 10 }).parts.sales.revenue, 0);
const none = run(Object.fromEntries(Object.keys(low).map(k => [k, 0])));
ok("all zero gives zero", [none.total.leads, none.total.revenue], [0, 0]);
ok("zero cost does not divide by zero", Object.values(perEuro(Object.fromEntries(Object.keys(low).map(k => [k, 0])))).every(Number.isFinite), true);

// the decision follows the numbers
const D = decide(V);
ok("the choice is the best of the three that can take money", D.back[D.best], Math.max(D.back.desk, D.back.radar, D.back.study));
ok("a better case study changes the decision", decide({ ...V, blocked: [30, 60] }).best, "study");
ok("a weaker desk changes the decision", decide({ ...V, knownRate: [0.1, 0.1], coldRate: [0.1, 0.1] }).best !== "desk", true);
ok("the day 30 line is the careful case", D.gate, 3);
const mid = middle(V); near("the day 90 line earns the round back", Math.ceil(D.deskCost / (Math.sqrt(.5 * .75) * Math.sqrt(.15 * .42) * Math.sqrt(.21 * .37) * Math.sqrt(12000 * 30000))), D.lists);

near("the years a customer stays multiply the first year", D.years, D.back[D.best] * Math.sqrt(3 * 5));
near("the careful years use the careful case", D.yearsLow, perEuro(low).desk * 3);
ok("the years change neither the choice nor the test", [decide({ ...V, stay: [1, 1] }).best, decide({ ...V, stay: [1, 1] }).lists], [D.best, D.lists]);

// every number has an origin
ok("origins exist", Object.values(INPUTS).every(x => x.from.length && x.from.every(f => f === "ours" || f === "ask" || SOURCES[f]) && x.why && x.v.length === 2), true);
ok("every number in a sentence exists", Object.values(PARTS).every(p => p.say.every((w, i) => i % 2 === 0 || INPUTS[w])), true);
const cashLines = [...INPUTS.cash.why.matchAll(/€(\d[\d,]*\d)/g)].map(m => +m[1].replace(",", "")).reduce((a, b) => a + b, 0);
ok("the budget lines add up", [cashLines, cashLines], INPUTS.cash.v);

const show = r => Object.entries(r.parts).map(([k, x]) => k + ": reach " + Math.round(x.reach) + ", leads " + x.leads.toFixed(2) + ", pipeline " + Math.round(x.pipeline) + ", revenue " + Math.round(x.revenue) + ", cost " + Math.round(x.cost)).join("\n  ");
if (typeof SHOW !== "undefined") { print("careful\n  " + show(L)); print("ambitious\n  " + show(H)); print(JSON.stringify(L.total)); print(JSON.stringify(H.total)); print(JSON.stringify(D)); print(JSON.stringify([perEuro(low), perEuro(high)])); }
print(bad ? bad + " of " + done + " rule tests failed" : "OK: " + done + " rule tests passed");
if (bad) throw new Error("rule tests failed");
