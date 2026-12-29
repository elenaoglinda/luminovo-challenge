# Messaging audit

Checked on 24 December 2026: luminovo.com against LinkedIn, trade press, a trade fair entry, a podcast and user reviews. All findings with quotes: [EVIDENCE.md](EVIDENCE.md).

**Keep:** the shared story of two products on one platform, the pages written for one role, and the clear limits on what the AI does alone.

## The three problems to fix first

No public page shows how many leads these cost. We chose problems that sit on product and demo pages, where a buyer decides whether to talk to sales.

### 1. The demo page tells buyers it can take a year
- "While integrating a new ERP system can take up to a year" ([demo page](https://luminovo.com/demo))
- "it only took 10 days to set up the desired supplier" ([Trilogy-Net](https://luminovo.com/customers/case-studies/trilogy-net))
- "How Trilogy-Net went live in four weeks with Luminovo" ([same page, headline](https://luminovo.com/customers/case-studies/trilogy-net))

**Who it puts off:** the operations lead at an EMS provider who fears losing months. The year is about an ERP project, but it stands under "How soon will we see results?". And the story that should calm them gives two different numbers.

**Fix:** answer the question that was asked, and pick one number for Trilogy-Net.

> **How soon will we see results?** Customers report first benefits after four weeks. Trilogy-Net connected its suppliers and trained its users in 10 days. Connecting your ERP is a separate step, by CSV file or API. Before you decide, you test it on your own data, with no commitment.

The last sentence promises nothing new. The same page already offers it, further up and under another question:
- "we set Luminovo up on your own data, with onboarding included" ([demo page](https://luminovo.com/demo))
- "we do provide a proof-of-value phase that includes a personalized introduction and onboarding, no commitment necessary" ([demo page](https://luminovo.com/demo))

Our first draft ended with "We'll give you a date for it before you sign." We took that out, because nobody at Luminovo has promised it.

### 2. Every page names a different quote time
- "Quote ready · 38 sec" ([homepage illustration](https://luminovo.com/))
- "Quote ready in 14 min" ([quoting page illustration](https://luminovo.com/platform/quoting-intelligence))
- "Quote ready in customer portal Shared 2.4 h" ([same page, further down](https://luminovo.com/platform/quoting-intelligence))
- "The Luminovo portion of it is 20 minutes." ([Omega EMS](https://luminovo.com/customers/case-studies/omega-ems))
- "Quote lead time dropped from 3 to 4 weeks to 2 to 3 days." ([Ihlemann](https://luminovo.com/customers/case-studies/ihlemann))

**Who it puts off:** the estimator, who knows how long a quote takes. The customer stories are clear: 20 minutes is Omega's material costing, 2 to 3 days is Ihlemann's full turnaround. The product illustrations are the problem. All three say "quote ready", with 38 seconds, 14 minutes and 2.4 hours, and nothing explains the gap. The one with 412 parts is the fastest, the one with 227 parts takes 14 minutes. A reader who sees 38 seconds first has a reason to doubt the numbers that customers confirmed.

**Fix:** one rule for every page. A time always names the step and the customer, and illustrations carry no times.

> **Costing the material:** about 20 minutes, was several hours (Omega EMS).
> **Answering the customer:** 2 to 3 days, was weeks (Ihlemann).

### 3. The proof for manufacturers is hidden behind arrows
- "The electronics procurement software for original equipment manufacturers (OEMs)" ([Procurement Intelligence](https://luminovo.com/platform/procurement-intelligence))
- "Once you get the configuration done, the BOM import, the scrubbing, the scrap calculation, the auto-sourcing" Internal Sales at an EMS provider, first voice on [the same page](https://luminovo.com/platform/procurement-intelligence)

**Who it puts off:** the head of procurement at a manufacturer. The first customer they meet quotes for a living. Voices from their own side of the table start on slide 2. This buyer needs the proof most: a founder said in 2025 that about 80% of customers were contract manufacturers.
- "Around 80 % of those are contract manufacturers" ([Altium podcast](https://resources.altium.com/p/ai-powered-pcb-supply-chain-management-luminovos-timon-ruban))

**How serious it is:** the smallest of the three. Nothing on the page is false and the right stories are there. They come too late.

**Fix:** the section below.

## The rewritten section

It replaces "Trusted by 400+ electronics teams worldwide" on the Procurement Intelligence page. Open [section.html](section.html) to see it.

> ## How manufacturers buy electronics with Luminovo
> Three procurement teams on what changed.
>
> **Close to 60 distributors, down from 95**
> "We use the SRM to measure the efficiency of our strategy. We started with 95 different distributors. Now we are close to 60."
> Head of Procurement, Zodiac Pool Care Europe (Fluidra). Pool equipment.
>
> **No longer surprised by end-of-life parts**
> "Since we started using SiliconExpert through Luminovo, I feel much more confident. We are no longer caught out by component obsolescence and can react in time."
> Head of Procurement, IDS. Industrial cameras.
>
> **Negotiating with hard data**
> "We no longer leave the decision to the supplier; we dictate the variants and negotiate based on hard data."
> Project Procurement, Leuze. Industrial sensors.
>
> [See it on your own BOM] [Read all case studies]

Sources:
- "We use the SRM to measure the efficiency of our strategy. We started with 95 different distributors. Now we are close to 60." ([Fluidra](https://luminovo.com/customers/case-studies/fluidra))
- "Since we started using SiliconExpert through Luminovo, I feel much more confident. We are no longer caught out by component obsolescence and can react in time." ([IDS](https://luminovo.com/customers/case-studies/ids-imaging-developments-systems))
- "We no longer leave the decision to the supplier; we dictate the variants and negotiate based on hard data." ([Leuze](https://luminovo.com/customers/case-studies/leuze))

**Before it goes live:** a content owner checks that the three customers are fine with their quotes on a product page. Names and photos come from the case studies; we left them out here to keep personal data out of the repo.

**How to tell if it works:** compare demo requests from manufacturers on this page for 30 days before and after, and count clicks on the three stories.

## One more suggestion: real people instead of AI pictures

- "Some images and videos on this site are AI-generated." ([footer](https://luminovo.com/))
- "4.8 on Capterra · 400+ customers", right next to three AI faces ([top of the homepage](https://luminovo.com/))

On 27 December 2026, 329 of 377 English pages showed at least one of the same 16 AI pictures, menus not counted. All 32 customer stories have one. On the [quoting page](https://luminovo.com/platform/quoting-intelligence), the same woman appears under "Negotiations" and again right below, under "Customer portal".

**Who it puts off:** people who know what an electronics factory looks like. In two of the pictures someone holds a bare circuit board, with no antistatic coat or wrist strap in sight. And a face next to a customer rating looks like a customer. These three are nobody.

**Fix:**
1. **Real photos first.** Customers who agree, and Luminovo's own people. The careers page already has photos of the team.
2. **Stock photos where there are none.** Someone who knows a factory floor picks them, or they repeat the same mistakes.
3. **No stock faces next to a rating or a customer number.** There, only real customers, or no faces at all.

Start with the three faces at the top of the homepage. They are the smallest change and do the most harm.

This is a judgment. We have no data that the pictures cost leads.

## Errors to fix right away

On 27 December 2026 we searched all 377 English pages in the sitemap and looked at the errors that visitors see most in a browser.

| Page | What is wrong |
|---|---|
| [American Quoter](https://luminovo.com/american-quoter), a campaign page | The headline has no space: `BOM?Try` less than a day. The comparison shows `&lt;1 day` instead of "<1 day". |
| [American Quoter in German](https://luminovo.com/de/american-quoter) | The same code: `&lt;1 Tag` |
| Blog: [supplier relationships](https://luminovo.com/resources/blog/supplier-relationship-management-electronics) | The table is broken. Every cell is a line of its own, between bars and `---`. |
| Blog: [component procurement for OEMs](https://luminovo.com/resources/blog/electronic-component-procurement-oems) | Same broken table: `---` |
| Blog: [quoting in Excel](https://luminovo.com/resources/blog/manufacturing-quoting-software-excel) | Same broken table: `---` |
| Blog: [common BOM errors](https://luminovo.com/resources/blog/common-bom-errors-oem-vs-ems) | Same broken table: `---`. The sentence before it promises a summary. |
| Event: [IPC APEX 2025](https://luminovo.com/events/ipc-apex-expo-2025) | A doubled word: `access access` |
| [German reseller terms](https://luminovo.com/legal/gtc/reseller/de) | A doubled word: `die die Bereitstellung` |
| Partner profiles: [1](https://luminovo.com/ambassador/francois-laverdet) `advantage.The`, [2](https://luminovo.com/ambassador/yannik-pilger) `companies.We`, [3](https://luminovo.com/ambassador/helmut-fischer) `involved.Simbiosis`, [4](https://luminovo.com/ambassador/manuel-raventos) `markets.We`, [5](https://luminovo.com/platform/partners/pcb-express) `performance.Our` | No space between two sentences |

**Start with the campaign page.** The errors are in its headline and in the line that is supposed to convince: how fast a quote is done.

**Then the four tables.** They look exactly the same, so they probably share one cause. Other blog posts have working tables, so the blog can show them. One of the four posts is about errors in parts lists, which makes a broken table look worse.

**So it doesn't happen again:** search every page for `---` and `&lt;` before it goes live. A script can do that.

The German blog has none of these broken tables, and we found no dead links inside the site. This was a search for typical errors, not a full proofread.

## Close, but not in the top three

Leuze's 17% is a saving an analysis found. The homepage says "identified", which is right. The cost engineering page says "lower production cost", which goes too far. That takes a change of a few words, not a new message.
