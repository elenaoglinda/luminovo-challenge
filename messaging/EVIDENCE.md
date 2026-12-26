# Messaging evidence

Collected on 24 December 2026 from luminovo.com and five outside sources: LinkedIn, SMT Today, the electronica 2026 exhibitor page, Altium's podcast and Software Advice. `python3 messaging/check.py` opens every page and looks for every quote.

The effect on leads is our reading. Public pages don't show conversion data.

## What works and should stay

**The story is the same everywhere.** Website, LinkedIn, press and trade fair all describe one platform with quoting for EMS and procurement for manufacturers.
- "Quoting Intelligence for teams that quote customer projects" ([platform page](https://luminovo.com/platform))
- "Procurement Intelligence for manufacturers (OEMs): find savings and reduce supply risk across your electronics category." ([LinkedIn](https://www.linkedin.com/company/luminovo))
- "Quoting Intelligence supports EMS providers with quoting, and Procurement Intelligence supports manufacturers with electronics procurement." ([SMT Today](https://smttoday.com/2026/11/06/luminovo-opens-its-electronics-supply-chain-platform-to-ai-assistants-like-chatgpt-claude-and-microsoft-copilot/))

**The role pages speak the buyer's language.** They name the reader, the pain and a result from a similar company.
- "For EMS quoting teams who want more quotes out and fewer evenings in Excel" ([EMS quoting page](https://luminovo.com/solutions/manufacturing-ems))
- "Negotiations start from last year’s price because that’s the number you have." ([procurement role page](https://luminovo.com/solutions/procurement))

**The limits of the AI are clear.** This answers the trust question before it is asked.
- "It doesn’t send a quote or an RFQ, or change supplier data, on its own." ([platform page](https://luminovo.com/platform))

## Candidates for the three problems

### 1. The proof for manufacturers is hidden behind arrows
Buyer: head of procurement at an OEM.

The customer section on the Procurement Intelligence page is a slider with seven slides. It opens on an internal sales person at a contract manufacturer, and four of the five companies on that first slide build electronics for others. Alps Alpine and Swoboda come on slide 2, IDS and Fluidra on slide 3. The medical devices page has the same slider in the same order.

*Corrected on 24 December: our first version said the page had only five voices. The script saw only the first slide. Clicking through the live page showed the rest.*

- "The electronics procurement software for original equipment manufacturers (OEMs)" ([procurement product page](https://luminovo.com/platform/procurement-intelligence))
- "Luminovo has cut out hours and hours of work from my team so they can focus on other things." VP Sales, Omega EMS ([same page](https://luminovo.com/platform/procurement-intelligence))
- "Luminovo has cut out hours and hours of work from my team so they can focus on other things." The same voice, same place ([medical devices page](https://luminovo.com/solutions/medical-devices))
- "Around 80 % of those are contract manufacturers because that's where we started." A founder, 2025 ([Altium podcast](https://resources.altium.com/p/ai-powered-pcb-supply-chain-management-luminovos-timon-ruban))

The role page for the same buyer already does it right:
- "By communicating the performance, the KPIs automatically improve." Head of Procurement, Fluidra ([procurement role page](https://luminovo.com/solutions/procurement))

### 2. Savings that were found are sold as savings that were made
Buyer: head of procurement and the finance lead who checks the number.

Leuze's 17% is the result of an analysis. Some pages say so, others turn it into a result.
- "they could achieve a 17% reduction in production costs" ([Leuze case study](https://luminovo.com/customers/case-studies/leuze))
- "production cost savings identified" ([homepage](https://luminovo.com/))
- "lower production cost after re-evaluating a sensor" ([cost engineering page](https://luminovo.com/solutions/cost-engineering))
- "Cost reduction via strategic re-shoring" ([platform page](https://luminovo.com/platform))

The general promise doesn't match either.
- "of electronics spend in savings" with "3–5 %" in front of it ([procurement product page](https://luminovo.com/platform/procurement-intelligence))
- "You save $664,000 per year" before the visitor has typed anything ([homepage](https://luminovo.com/))

Tested by hand: with component spend set to $0 the calculator falls to $264,000. The other $400,000 is 2% of the preset $20 million, not 3–5%.

### 3. "Up to a year" stands where people decide to book a demo
Buyer: operations lead at an EMS provider, as in test deal A.

- "While integrating a new ERP system can take up to a year, Luminovo’s customers have reported experiencing first benefits after four weeks." ([demo page](https://luminovo.com/demo))
- "How Trilogy-Net went live in four weeks with Luminovo" ([Trilogy-Net case study](https://luminovo.com/customers/case-studies/trilogy-net))
- "it only took 10 days to set up the desired supplier" ([same case study](https://luminovo.com/customers/case-studies/trilogy-net))
- "most of the team was running production quotes by the end of the first week" ([Datalink case study](https://luminovo.com/customers/case-studies/datalink-revenue-growth))

The year seems to refer to an ERP project, not to Luminovo. A reader in a hurry won't see the difference.

### 4. A quote takes 38 seconds, 14 minutes, 2.4 hours or three days
Buyer: EMS estimator, who knows how long a quote takes.

- "Quote ready · 38 sec" for 412 lines, product illustration ([homepage](https://luminovo.com/))
- "Quote ready in 14 min" and, further down, "Quote ready in customer portal Shared 2.4 h", product illustrations ([quoting page](https://luminovo.com/platform/quoting-intelligence))
- "The Luminovo portion of it is 20 minutes." ([Omega EMS case study](https://luminovo.com/customers/case-studies/omega-ems))
- "Quote lead time dropped from 3 to 4 weeks to 2 to 3 days." ([Ihlemann case study](https://luminovo.com/customers/case-studies/ihlemann))

The customer stories say what they measure: Omega's 20 minutes is "Material costing per BOM", Ihlemann's 2 to 3 days is "Quote turnaround". The three illustrations all say "quote ready" and give three different times without a reason.

*Corrected on 24 December: we first wrote that no page explains the numbers. The case studies do.*

### 5. The biggest claims have no proof next to them
Buyer: anyone comparing vendors.

- "Luminovo is the first and only all-in-one solution built specifically for electronics procurement and quoting" ([FAQ](https://luminovo.com/faq))
- "Luminovo is the only software on the market that can determine PCB specifications and query prices in real time." ([partner page](https://luminovo.com/platform/partners))
- "No \"production\" module to complete all the process from quote to delivery on one place" ([user review](https://www.softwareadvice.com/product/521291-Luminovo/reviews/))

The "4.8 on Capterra" in the homepage hero has thin support. It rests on nine reviews, and Software Advice, a sister site, shows the same nine. All are from December 2024. Luminovo invited every reviewer, and each got a small reward. CalcuQuote has the same 4.8, from five reviews written in 2026 without a reward ([Capterra](https://www.capterra.com/p/10029628/QuoteCQ/)). These sites block our script, so the pages were read in a browser on 27 December 2026.
- "This reviewer was invited by the software vendor to submit an honest review and offered a nominal incentive as a thank you." ([Software Advice](https://www.softwareadvice.com/product/521291-Luminovo/reviews/))

### 6. "Live from 180+" includes partners that answer by hand
Buyer: purchasing lead who will look for their own suppliers first.

- "Prices, stock, and lead times come live from 180+ distributors, PCB suppliers, and data services" ([homepage](https://luminovo.com/))
- "All data in one place with 180+ partners and integrations" ([procurement product page](https://luminovo.com/platform/procurement-intelligence))
- "quote partners join the request process manually" ([partner page](https://luminovo.com/platform/partners))
- "I don't like that there aren't all my suppliers connected to luminovo." ([user review](https://www.softwareadvice.com/product/521291-Luminovo/reviews/))

### 7. The homepage headline names no buyer and no result
Buyer: first-time visitor.

- "Empowering electronics supply chain teams with one AI platform" ([homepage](https://luminovo.com/))
- "Luminovo is the electronics supply chain platform that empowers electronics teams to stay on top of their electronics category, find savings, reduce supply risk, and quote faster" ([electronica 2026](https://exhibitors.electronica.de/exhibitor-portal/2026/list-of-exhibitors/exhibitordetails/luminovo-gmbh/?elb=809.1100.9148.1.111))

The trade fair text says what a team gets. The homepage headline doesn't.

### 8. AI faces stand next to the customer rating
Buyer: anyone who works with electronics every day.

- "Some images and videos on this site are AI-generated." ([footer](https://luminovo.com/))
- "4.8 on Capterra · 400+ customers" ([top of the homepage](https://luminovo.com/))

Three small faces stand right in front of that line. Their files are called "avatar-ai-1" to "avatar-ai-3".

**How we counted:** the site keeps its AI pictures in a folder called "people-ai". On 27 December 2026 we opened all 377 English pages in the sitemap and looked for that folder in the page itself, without menu and footer. It was on 329 pages, with 16 different pictures. All 32 case studies have one, near the end.

**In the factory:** in [this picture](https://luminovo.com/images/brand/people-ai/production-engineer-smt-line.webp) and [this one](https://luminovo.com/images/brand/people-ai/hardware-engineer-workbench.webp) someone holds a bare circuit board. No antistatic coat or wrist strap can be seen.

## Smaller contradictions

- Ihlemann's old quote time is "3–6 weeks" in the key facts and "3 to 4 weeks" in the text ([case study](https://luminovo.com/customers/case-studies/ihlemann)).
- Two pages target EMS providers. The [general one](https://luminovo.com/solutions/ems-electronics-manufacturing-services) opens with "Electronics supply chain platform for EMS", the [role page](https://luminovo.com/solutions/manufacturing-ems) opens with the reader's problem.
