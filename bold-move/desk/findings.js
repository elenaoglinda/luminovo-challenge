/* The findings page: from Luminovo to the buyer, not to the buyer's customer.
   It says what deserves a closer look, what the other crises on file add, and what nobody has checked yet.
   Same rule as the letter: only what the check found, and what was not checked is never called safe. */
const COUNT = { en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] };
const spell = n => COUNT.en[n] || num(n), upper = s => s.charAt(0).toUpperCase() + s.slice(1);
const SHOWN = 4;
const names = (rows, more) => rows.slice(0, 6).map(r => r.part).join(", ") + (rows.length > 6 ? " " + more : "");

const PAGE = {
  en: {
    from: "Luminovo", to: "For", ref: "Case", draft: "For you, not for your customer", re: c => upper(c.product) + ", " + num(c.units) + (c.units === 1 ? " unit" : " units"),
    title: (c, t, n, risk, buy) => { const it = n === 1 ? "one " + t.one : spell(n) + " " + t.many, your = " in your " + c.product + ".";
      return "We checked " + it + your + (risk ? (n === 1 ? " It deserves" : risk === n ? " All " + spell(n) + " deserve" : " " + upper(spell(risk)) + (risk === 1 ? " deserves" : " deserve")) + " a closer look." + (buy ? " " + upper(spell(buy)) + " more " + (buy === 1 ? "has" : "have") + " to be bought now." : "")
        : buy ? (n === 1 ? " It has" : buy === n ? " All " + spell(n) + " have" : " " + upper(spell(buy)) + (buy === 1 ? " has" : " have")) + " to be bought now." : n === 1 ? " There is enough stock today." : " All have enough stock today."); },
    none: (c, t) => "None of the parts in your " + c.product + " is a " + t.one + ".", never: (c, t) => "We could not check the " + t.many + " in your " + c.product + " yet.",
    need: n => "You need " + num(n) + ".",
    list: r => r.shops > 1 ? " The " + spell(r.shops) + " distributors we checked list " + num(r.stock) + " together" : " The distributor lists " + num(r.stock),
    buy: r => " The first distributor has " + (r.first ? num(r.first) : "none") + ". " + joined(r.from, "and") + (r.from.length === 1 ? " has " : " have ") + num(r.others) + (r.own ? ", and you have " + num(r.own) : "") + "." + (r.weeks ? " If they sell out, a new delivery can take " + plural(r.weeks, "week", "weeks") + "." : ""),
    short: (r, c) => PAGE.en.list(r) + (r.own ? " and you have " + num(r.own) : "") + (r.units ? ". That is enough for " + num(r.units) + " of " + num(c.units) + " units." : ". That is not enough for a single unit."),
    thin: (r, c) => PAGE.en.list(r) + (r.own ? " and you have " + num(r.own) : "") + ". That covers the order, but it is only " + ((r.stock + r.own) / r.need).toFixed(1) + " times the need.",
    single: r => " It is in stock, but " + (r.maybe ? "the second maker is not confirmed." : "your parts list names no second maker."),
    alt: b => "Possible alternative: " + b.maker + " " + b.part + ", " + num(b.stock) + " in stock. Your engineers have to check it.", noAlt: "We have not found an alternative yet.",
    more: n => num(n) + " more " + (n === 1 ? "is" : "are") + " in the letter to your customer.", unknown: n => (n === 1 ? "One more part" : upper(spell(n)) + " more parts") + " could not be checked, because the list or the stock page does not say enough.",
    also: (t, i) => (i ? "We also checked the " : "Then we checked the ") + t.many, others: "and others",
    xSingle: (n, l) => (n === 1 ? "One is in stock but has" : upper(spell(n)) + " are in stock but have") + " no confirmed second maker: " + l + ".",
    xShort: (n, l) => (n === 1 ? "One does" : upper(spell(n)) + " do") + " not have enough stock for your order: " + l + ".", xThin: (n, l) => (n === 1 ? "One has" : upper(spell(n)) + " have") + " little stock left beyond your order: " + l + ".",
    xBuy: (n, l) => (n === 1 ? "One has" : upper(spell(n)) + " have") + " to be bought now, from other distributors: " + l + ".",
    xUnknown: n => (n === 1 ? "One more line" : upper(spell(n)) + " more lines") + " may be affected, but could not be checked.", xFine: n => n === 1 ? "There is enough stock today." : "All " + spell(n) + " have enough stock today.",
    rest: n => n === 1 ? "One part type is still unchecked" : num(n) + " part types are still unchecked", allDone: "What about your other products?",
    maybe: "They may be fine, but this check did not cover them. ", meet: "Let’s go through them together in 30 minutes, with your purchasing and engineering teams.", second: "Bring the parts list of a second product, and we run the same check on it.",
    call: x => "Your contact: " + x + ".", noCall: "Your contact at Luminovo will suggest a date.",
    limits: "How far you can trust this",
    stock: at => "The stock is from one distributor, LCSC, on " + at + ".",
    stockMore: (at, L, day) => (at ? "The stock is from the distributor LCSC, on " + at + ". " : "") + "For " + (L.n === 1 ? "one part" : spell(L.n) + " parts") + ", a person also looked at " + joined(L.names, "and") + (day ? " on " + day : "") + ".", noOwn: "Your own stock and your supplier contracts are not included.", yesOwn: "Your own stock is included where you gave it to us. Your supplier contracts are not.",
    ownNo: "Your own stock, your supplier contracts and other distributors are not included.", ownYes: "Your own stock is included where you gave it to us. Your supplier contracts and other distributors are not.",
    so: "So this shows where to look first. It does not show that your production will stop.", auto: n => "Only the first check was reviewed with you. The other" + (n === 1 ? " one" : "s") + " ran automatically.",
    picture: (c, F) => "Every piece in one " + c.product + ". Violet needs a closer look, black has enough stock" + (F.view.rows.some(r => r.state === "buy") ? ", a violet edge means buy now" : "") + (F.view.rows.some(r => r.state === "unknown") ? ", striped could not be checked" : "") + (F.unchecked ? ", outlined is still unchecked." : "."),
  },
  de: {
    from: "Luminovo", to: "Für", ref: "Fall", draft: "Für Sie, nicht für Ihren Kunden", re: c => "Produkt: " + c.product + ", " + german(c.units) + (c.units === 1 ? " Einheit" : " Einheiten"),
    title: (c, t, n, risk, buy) => t.many + " in Ihrem Produkt: " + german(n) + "\u00a0geprüft, " + (risk ? german(risk) + "\u00a0sollten Sie sich genauer ansehen" + (buy ? ", " + german(buy) + "\u00a0jetzt kaufen." : ".") : buy ? german(buy) + "\u00a0sollten Sie jetzt kaufen." : n === 1 ? "genug Bestand." : "alle mit genug Bestand."),
    none: (c, t) => "Ihr Produkt enthält keine " + t.many + ".", never: (c, t) => t.many + " in Ihrem Produkt: noch nicht geprüft.",
    need: n => "Sie brauchen " + german(n) + " Stück.",
    list: r => r.shops > 1 ? " Die " + german(r.shops) + " geprüften Distributoren haben zusammen " + german(r.stock) : " Der Distributor hat " + german(r.stock),
    buy: r => " Der erste Distributor hat " + (r.first ? german(r.first) : "keine") + ". " + joined(r.from, "und") + (r.from.length === 1 ? " hat " : " haben ") + german(r.others) + (r.own ? ", Sie haben " + german(r.own) : "") + "." + (r.weeks ? " Sind sie ausverkauft, kann eine neue Lieferung " + german(r.weeks) + (r.weeks === 1 ? " Woche" : " Wochen") + " dauern." : ""),
    short: (r, c) => PAGE.de.list(r) + (r.own ? ", Sie haben " + german(r.own) : "") + (r.units ? ". Das reicht für " + german(r.units) + " von " + german(c.units) + " Einheiten." : ". Das reicht für keine einzige Einheit."),
    thin: (r, c) => PAGE.de.list(r) + (r.own ? ", Sie haben " + german(r.own) : "") + ". Das reicht für die Bestellung, ist aber nur " + ((r.stock + r.own) / r.need).toFixed(1).replace(".", ",") + "-mal so viel, wie Sie brauchen.",
    single: r => " Es ist auf Lager, aber " + (r.maybe ? "der zweite Hersteller ist nicht bestätigt." : "Ihre Stückliste nennt keinen zweiten Hersteller."),
    alt: b => "Möglicher Ersatz: " + b.maker + " " + b.part + ", " + german(b.stock) + " Stück auf Lager. Ihre Technik muss ihn prüfen.", noAlt: "Einen Ersatz haben wir noch nicht gefunden.",
    more: n => german(n) + (n === 1 ? " weiteres steht" : " weitere stehen") + " im Brief an Ihren Kunden.", unknown: n => (n === 1 ? "Ein weiteres Teil" : german(n) + " weitere Teile") + " konnten wir nicht prüfen, weil Angaben fehlen.",
    also: (t, i) => (i ? "Auch geprüft: " : "Danach geprüft: ") + t.many, others: "und weitere",
    xSingle: (n, l) => german(n) + " auf Lager, aber ohne bestätigten zweiten Hersteller: " + l + ".",
    xShort: (n, l) => german(n) + " ohne genug Bestand für Ihre Bestellung: " + l + ".", xThin: (n, l) => german(n) + " mit knappem Bestand: " + l + ".",
    xBuy: (n, l) => german(n) + " jetzt bei anderen Distributoren kaufen: " + l + ".",
    xUnknown: n => (n === 1 ? "Eine weitere Zeile ist" : german(n) + " weitere Zeilen sind") + " vielleicht betroffen, aber nicht prüfbar.", xFine: n => "Alle mit genug Bestand.",
    rest: n => n === 1 ? "1 Teiletyp ist noch ungeprüft" : german(n) + " Teiletypen sind noch ungeprüft", allDone: "Was ist mit Ihren anderen Produkten?",
    maybe: "Vielleicht ist alles in Ordnung, aber diese Prüfung hat sie nicht erfasst. ", meet: "Gehen wir sie in 30 Minuten gemeinsam durch, mit Ihrem Einkauf und Ihrer Technik.", second: "Bringen Sie die Stückliste eines zweiten Produkts mit. Wir prüfen sie genauso.",
    call: x => "Ihr Kontakt: " + x + ".", noCall: "Ihr Kontakt bei Luminovo schlägt einen Termin vor.",
    limits: "Wie weit Sie sich darauf verlassen können",
    stock: at => "Der Bestand stammt von einem Distributor, LCSC, vom " + at + ".",
    stockMore: (at, L, day) => (at ? "Der Bestand stammt vom Distributor LCSC, vom " + at + ". " : "") + "Für " + (L.n === 1 ? "ein Teil" : german(L.n) + " Teile") + " hat eine Person" + (day ? " am " + day : "") + " auch bei " + joined(L.names, "und") + " nachgesehen.", noOwn: "Ihr eigenes Lager und Ihre Lieferverträge sind nicht enthalten.", yesOwn: "Ihr eigenes Lager ist enthalten, soweit Sie es angegeben haben. Ihre Lieferverträge sind es nicht.",
    ownNo: "Ihr eigenes Lager, Ihre Lieferverträge und andere Distributoren sind nicht enthalten.", ownYes: "Ihr eigenes Lager ist enthalten, soweit Sie es angegeben haben. Ihre Lieferverträge und andere Distributoren sind es nicht.",
    so: "Die Seite zeigt also, wo Sie zuerst hinsehen sollten. Sie zeigt nicht, dass Ihre Produktion stillsteht.", auto: n => "Nur die erste Prüfung haben wir mit Ihnen durchgesehen. " + (n === 1 ? "Die andere lief" : "Die anderen liefen") + " automatisch.",
    picture: (c, F) => "Alle Bauteile einer Einheit. Violett: genauer ansehen. Schwarz: genug Bestand." + (F.view.rows.some(r => r.state === "buy") ? " Violetter Rand: jetzt kaufen." : "") + (F.view.rows.some(r => r.state === "unknown") ? " Gestreift: nicht prüfbar." : "") + (F.unchecked ? " Nur Umriss: noch ungeprüft." : ""),
  },
};

/* the other crises on file that touch this parts list. extra: stock found for them */
const otherCrises = (c, extra) => CRISES.filter(x => x.id !== c.crisis.id && !(c.crisis.scope.kind === "maker" && x.scope.kind === "maker" && sameMaker(c.crisis.scope.maker, x.scope.maker)))
  .map(crisis => ({ crisis, j: judge({ ...c, crisis, pick: {}, stock: { ...c.stock, ...extra } }) })).filter(o => o.j.scope.length);

function findings(c, j, others) {
  const P = PAGE[c.lang] || PAGE.en, t = words(c).thing(c.crisis), fact = x => { const f = x.facts[0]; return f ? { ...f, t: c.lang === "de" ? f.de : f.t } : null; };
  const checked = j.scope.length - j.unknown.length;
  const title = !j.scope.length ? P.none(c, t) : !checked ? P.never(c, t) : P.title(c, t, checked, j.risk.length, j.buy.length);
  const look = [...j.risk, ...j.buy], table = look.slice(0, SHOWN).map(r => ({ part: r.part, about: [makerOf(r), what(r)].filter(Boolean).join(", "), state: r.state,
    found: P.need(r.need) + (r.state === "short" ? P.short(r, c) : r.state === "thin" ? P.thin(r, c) : r.state === "buy" ? P.buy(r) : P.single(r)), alt: r.pick ? P.alt(r.pick) : P.noAlt }));
  const notes = [];
  if (look.length > SHOWN) notes.push(P.more(look.length - SHOWN));
  if (j.unknown.length && checked) notes.push(P.unknown(j.unknown.length));
  const also = others.map((o, i) => {
    const T = words(c).thing(o.crisis), s = [], say = (rows, f) => { if (rows.length) s.push(f(rows.length, names(rows, P.others))); };
    say(o.j.short, P.xShort); say(o.j.buy, P.xBuy); say(o.j.thin, P.xThin); say(o.j.single, P.xSingle);
    if (!o.j.risk.length && !o.j.buy.length && o.j.covered.length) s.push(P.xFine(o.j.covered.length));
    if (o.j.unknown.length) s.push(P.xUnknown(o.j.unknown.length));
    return { what: T.many, head: P.also(T, i), items: s, fact: fact(o.crisis) };
  });
  // one picture of the whole product: the worst thing any check found about a line
  const rank = ["short", "thin", "single", "buy", "unknown", "covered", "out"];
  const rows = j.rows.map((r, i) => [r, ...others.map(o => o.j.rows[i])].sort((a, b) => rank.indexOf(a.state) - rank.indexOf(b.state))[0]);
  const unchecked = rows.filter(r => r.state === "out").length, risky = rows.filter(r => rank.indexOf(r.state) < 3);
  const view = { rows, pieces: j.pieces, riskPieces: risky.reduce((n, r) => n + r.qty, 0) };
  const next = { head: unchecked ? P.rest(unchecked) : P.allDone, text: (unchecked ? P.maybe + P.meet + " " : "") + P.second, call: c.contact ? P.call(c.contact) : P.noCall };
  const seen = lookedAt(j), ours = Object.values(c.own).some(Boolean);
  const limits = [seen.n ? P.stockMore(c.checked, seen, otherDay(c)) : c.checked && (j.scope.length || others.length) ? P.stock(c.checked) : "", seen.n ? (ours ? P.yesOwn : P.noOwn) : ours ? P.ownYes : P.ownNo, P.so, others.length ? P.auto(others.length) : ""].filter(Boolean);
  const F = { title, re: P.re(c), table, notes, also, next, limits, unchecked, view, fact: j.scope.length ? fact(c.crisis) : null, proof: { ...PROOF, ...(c.lang === "de" ? { t: PROOF.de, by: "Fallstudie Swoboda" } : {}) }, ref: c.caseNo ? P.ref + " " + c.caseNo : "" };
  F.picture = P.picture(c, F);
  return F;
}

function plainFindings(c, F) {
  const P = PAGE[c.lang] || PAGE.en, src = f => f ? [f.t + " " + f.url] : [];
  return [P.from + (F.ref ? ", " + F.ref : ""), P.to + " " + c.sender + ", " + c.date, F.re, P.draft, "", F.title, "", ...src(F.fact), ...F.table.map(t => "- " + t.part + " (" + t.about + "): " + t.found + " " + t.alt), ...F.notes, "",
    ...F.also.flatMap(a => [a.head, ...a.items.map(x => "- " + x), ...src(a.fact), ""]), F.next.head, F.next.text, F.next.call, F.proof.t + " " + F.proof.url, "", P.limits, ...F.limits].join("\n");
}
