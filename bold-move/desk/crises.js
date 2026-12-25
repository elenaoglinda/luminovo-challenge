/* One entry per crisis. Every fact needs a public source and a few exact words from it (q).
   python3 check.py opens the pages and confirms that the words are still there. */
const CRISES = [
  {
    id: "capacitors",
    name: "Ceramic capacitor shortage",
    scope: { kind: "ceramic" },
    thing: ["ceramic capacitor", "ceramic capacitors"],
    subject: "The ceramic capacitor shortage",
    de: { subject: "Engpass bei Keramikkondensatoren", one: "Keramikkondensator", many: "Keramikkondensatoren", oneOf: "Einer der", oneThere: "einer", more: "weiterer" },
    facts: [
      { t: "Shortages caused by AI servers are expected to last through the first half of 2027.",
        de: "Die Engpässe durch KI-Server sollen das ganze erste Halbjahr 2027 anhalten.",
        q: "expected to persist through the first half of 2027",
        by: "TrendForce, in I-Connect007",
        url: "https://iconnect007.com/article/152606/mlcc-contract-prices-to-rise-further-in-1q27-amid-ai-driven-supply-shortages/152603/ein" },
      { t: "Makers have stopped taking some new orders for standard types too.",
        de: "Auch bei Standardtypen nehmen Hersteller manche neuen Bestellungen nicht mehr an.",
        q: "suspension of new order acceptance has now extended to standard",
        by: "TrendForce, in I-Connect007",
        url: "https://iconnect007.com/article/152606/mlcc-contract-prices-to-rise-further-in-1q27-amid-ai-driven-supply-shortages/152603/ein" },
    ],
    careful: { t: "The shortage is uneven: lead times for standard sizes are fairly stable. Name the exact parts, never “all capacitors”.",
      q: "standard-case lead times are relatively stable", by: "Altium", url: "https://resources.altium.com/p/will-component-supply-loosen-up-in-2027" },
  },
  {
    id: "nexperia",
    name: "Nexperia dispute",
    scope: { kind: "maker", maker: "Nexperia" },
    thing: ["Nexperia part", "Nexperia parts"],
    subject: "The Nexperia dispute",
    de: { subject: "Streit um Nexperia", one: "Teil von Nexperia", many: "Teile von Nexperia", oneOf: "Eines der", oneThere: "eines", more: "weiteres" },
    facts: [
      { t: "The US exemption that keeps Nexperia off its restricted list runs until 10 January 2027.",
        de: "Die US-Ausnahme, durch die Nexperia nicht auf der Liste beschränkter Unternehmen steht, gilt bis zum 10. Januar 2027.",
        q: "only until 10 January 2027", by: "Squire Patton Boggs",
        url: "https://www.tradepractitioner.com/2026/11/new-dutch-court-orders-in-the-nexperia-dispute-chinese-proceedings-and-the-us-export-control-deadline/" },
      { t: "Nexperia’s Chinese business is now run separately, which disrupts its supply chain.",
        de: "Das China-Geschäft von Nexperia wird jetzt getrennt geführt. Das stört die Lieferkette.",
        q: "disrupting Nexperia’s international supply chain", by: "Power Semiconductors Weekly",
        url: "https://www.powersemiconductorsweekly.com/2026/11/12/dutch-court-confirms-nexperia-officials-authority-to-explore-new-investors-orders-wingtech-not-to-interfere/" },
    ],
    careful: { t: "Stock says nothing about where a part was made. If the customer asks for the origin, the supplier has to prove it." },
  },
];
/* Any other chip maker: typed in on the page. No facts on file, so the letter makes no claim about the crisis. */
const otherMaker = name => ({ id: "other", name: "Supply from " + name, scope: { kind: "maker", maker: name },
  thing: [name + " part", name + " parts"], subject: "Supply from " + name, facts: [],
  de: { subject: "Lieferungen von " + name, one: "Teil von " + name, many: "Teile von " + name, oneOf: "Eines der", oneThere: "eines", more: "weiteres" },
  careful: { t: "There are no checked facts on file about this maker. The letter only reports on your parts, not on the news." } });
/* One customer result for the findings page. The check opens the page and looks for the words in q. */
const PROOF = { t: "Swoboda, a supplier of automotive sensors and assemblies, needs about half the time for a risk analysis with Luminovo.",
  de: "Swoboda, ein Zulieferer für Sensoren und Baugruppen in der Automobilindustrie, braucht mit Luminovo etwa halb so lange für eine Risikoanalyse.",
  q: "Risk analyses for customer inquiries take around half as long", by: "Swoboda case study", url: "https://luminovo.com/customers/case-studies/swoboda" };
