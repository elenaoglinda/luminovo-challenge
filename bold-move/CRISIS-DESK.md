# The Crisis Desk

Tested on 24 December 2026. Status: passes with four changes. The lead example moved from Nexperia to the ceramic capacitor shortage (see "Second test"). Chosen as the bold move and built as version 1 on 24 December 2026. Version 2 followed on 25 December, and both reviews are done. Version 3, on 27 December, counts other sellers too.

## Version 1

Put in a parts list and a crisis. The desk sorts every part, looks up live stock, suggests backups and drafts a one-page letter to the customer. Run it with `python3 bold-move/desk/desk.py`. The letter as version 1 wrote it: [letter.pdf](v1/letter.pdf). The desk: [desk.png](v1/desk.png).

**What decides what**
- Fixed rules sort the parts and write the letter. The same input always gives the same answer. No AI writes to a customer.
- Claude is used to turn a radar item into a new crisis (`/desk`), and a person decides if the desk opens for it.
- A part that could not be checked is never called safe.

**Where a person steps in**
- Every part at risk has to be ticked by a person. Suggested backups need an engineer.
- The letter stays a draft until someone approves it by name. Any later change turns it back into a draft.
- A saved stock check cannot be approved, only a live one.

**What building it showed**
- An index of the same distributor's stock was badly out of date. It listed 114,912 pieces of the capacitor that has 110, and 39,021 of a Texas Instruments chip that is sold out. The desk only trusts the live page.
- The public parts list asks for an X7R capacitor in one place but names an X5R part. The desk now points this out.
- Nexperia could become urgent again. A US exemption that protects it runs [only until 10 January 2027](https://www.tradepractitioner.com/2026/11/new-dutch-court-orders-in-the-nexperia-dispute-chinese-proceedings-and-the-us-export-control-deadline/). It is ready as the second crisis.

**Known gaps of version 1**
- Stock comes from one distributor.
- Backups are searched for ceramic capacitors only. For other parts, a person types one in.
- The letter is in English only.
- The safety margin of 5 times the need is our assumption. It can be changed on the page.
- Reserving a place before a crisis is not built yet. It belongs to the launch plan.

## Version 2

Two sources of change: gaps we found ourselves, and the content lead's reaction. What we took from it and what we refused is in [REVIEWS.md](REVIEWS.md). The product engineer had nothing to add or change.

**Three pages instead of one**

| Page | From, to | Job |
|---|---|---|
| Letter: [English](v2/letter-en.pdf), [German](v2/letter-de.pdf) | The manufacturer, to its customer | Answer "can you still deliver?" |
| Findings: [English](v2/findings-en.pdf), [German](v2/findings-de.pdf) | Luminovo, to the buyer | Show what else is at risk and what nobody checked, and get the second meeting |
| Invitation: [front of the posted letter](v2/invitation.pdf) | Luminovo, to a company that does not know us | Get one parts list. It shows 2,000 capacitors at their real size, and how many were in stock. |

| Gap in version 1 | Now |
|---|---|
| English only, but the first round is in Germany | The letter can be written in German: [letter-de.pdf](v2/letter-de.pdf). The rules are the same, only the words differ. |
| No way to follow a letter to a deal | A case number is on the letter and in the note for the CRM: [letter-en.pdf](v2/letter-en.pdf) |
| No plan for who gets a place | Decided in the [launch plan](launch-plan.html): 300 chosen companies, 20 places, one round |

**How we know the English letter did not get worse:** apart from the new first sentence, 480 test letters came out word for word the same as with the version 1 code (commit 6500575).

**What the second day showed:** on 24 December the distributor had 110 pieces of the scarcest capacitor. On 25 December it had 1,005. The letter went from 55 deliverable units to 502. The second part went from 3,845 pieces to 19,045 and is no longer at risk. So a letter is only true for its date, and the next update is part of the promise.

**What was wrong with version 2:** it took one distributor for the whole market. The letter said "not the full order yet", and the posted page called capacitors "not in stock" that were only missing at that one distributor. Version 3 corrects both.

## Version 3

On 27 December we looked up the scarce capacitors in a browser, at sellers that refuse automated lookups. An order of 1,000 battery controllers needs 2,000 pieces of each. LCSC, the distributor the desk reads by itself, had sold out of both.

| Capacitor | Seller | In stock | A new order takes |
|---|---|---|---|
| CL31B225KCHSNNE | [LCSC](https://www.lcsc.com/product-detail/C170101.html) | 0 | Not shown |
| | [Future Electronics](https://www.futureelectronics.com/p/passives--capacitors--ceramic-capacitors--multilayer-ceramic-capacitors/cl31b225kchsnne-samsung-electro-mechanics-5050148) | 758,000 | More than 52 weeks |
| | [Farnell UK](https://uk.farnell.com/samsung-electro-mechanics/cl31b225kchsnne/cap-2-2uf-100v-mlcc-1206/dp/3013529) | 52,505 | 23 weeks |
| | [Arrow](https://www.arrow.com/en/products/cl31b225kchsnne/samsung-electro-mechanics.html) | 15,697 | 52 weeks |
| | [DigiKey](https://www.digikey.com/en/products/detail/samsung-electro-mechanics/CL31B225KCHSNNE/3888796) | 0 | 61 weeks |
| | [TME](https://www.tme.eu/en/details/cl31b225kchsnne-0/mlcc-smd-capacitors/samsung/cl31b225kchsnne/) | Withdrawn from sale | Not shown |
| CL31A476MPHNNNE | [LCSC](https://www.lcsc.com/product-detail/C96123.html) | 0 | Not shown |
| | [Arrow](https://www.arrow.com/en/products/cl31a476mphnnne/samsung-electro-mechanics.html) | 1,126,106 | 52 weeks |
| | [Farnell Germany](https://de.farnell.com/samsung-electro-mechanics/cl31a476mphnnne/kondensator-mlcc-47uf-x5r-10v/dp/4539090) | 5,270 | 22 weeks |

So the parts can be bought today, but whoever runs out waits months, often more than a year. The right answer to the customer is "Yes, if we buy now."

We don't count the totals on Octopart. It showed other numbers for DigiKey and Arrow than the shops themselves.

| Version 2 | Version 3 |
|---|---|
| One distributor decides | A person types in what other sellers have, and the desk counts it |
| A short part can be ticked right away | It can be ticked only after a look at two more sellers. "0" counts as a look. |
| "Enough" or "at risk" | A third answer, "buy now": there is enough, but only at other sellers |
| The letter names one distributor | The letter names every seller and the day |

**The pages:** letter in [English](v3/letter-en.pdf) and [German](v3/letter-de.pdf), findings in [English](v3/findings-en.pdf) and [German](v3/findings-de.pdf), and the [front of the posted letter](v3/invitation.pdf).

**How we know nothing else changed:** without other sellers, 1,500 random test cases gave the same letters, findings and CRM notes as the version 2 code (commit 0c8c183).

Version 3 came from our own check, not from a review. Neither reviewer has seen it.

**Still open**
- A person types the other sellers' numbers by hand. The desk cannot check them, so a typing mistake ends up in the letter.
- The desk does not check prices, minimum orders or whether a seller delivers to Germany.
- An engineer has to check the suggested backup parts. The product engineer's "OK" does not say that this was done.
- A native speaker who works in purchasing has to read all German pages. A lawyer has to read the invitation.
- We do not know if the findings page leads to more second meetings. So the impact model still uses the same numbers.
- The findings page checks the crises on file, not the whole parts list. In real use, Luminovo's own data should do that.
- Backups only for ceramic capacitors, and our own safety margin, as in version 1.

**Fixed on 28 December, in our own final check:** the desk offered ordinary capacitors as a backup for car-grade ones (AEC-Q200). That is wrong for a car supplier. The distributor's page often doesn't name the grade, so the desk now reads it from the part number and the parts list, and only suggests car-grade backups. It knows the common families of Murata, TDK, Yageo, Samsung, Kemet and AVX. It can miss others.

## The test before building

**The idea:** when a chip supplier gets into trouble, a manufacturer's customer asks "are you affected?". Luminovo answers for selected companies the same day, with a letter they can forward to that customer.

**The need:** Swoboda describes this exact question in its [Luminovo case study](https://luminovo.com/customers/case-studies/swoboda). It took up to a full working day in complex cases. This is one customer story, not proof of wider demand.

## Is it new?
No one was found offering a finished letter for the manufacturer's customer. Parts of it exist:
- Luminovo has a free [search for Nexperia alternatives](https://luminovo.com/nexperia-search), one part at a time.
- Z2Data traces a disruption to the products that use the affected parts, with a 14-day trial (search result only).

## Can we answer honestly?
Real parts list: [Libre Solar BMS C1](https://github.com/LibreSolar/bms-c1), a public battery controller. Question: "Are you affected by the Nexperia dispute?"

| Nexperia part | Backup named in the parts list | Country of origin on Octopart | In stock at authorised distributors |
|---|---|---|---|
| [PMEG10010ELRX](https://octopart.com/part/nexperia/PMEG10010ELRX) | PMEG10030ELPX, **also made by Nexperia** | Malaysia | Yes |
| [PESD2CANFD24V-TR](https://octopart.com/part/nexperia/PESD2CANFD24V-TR) | onsemi ESDONCAN1LT | China and Malaysia, so the part number alone does not settle it | Yes |
| [BSS84AK,215](https://octopart.com/part/nexperia/BSS84AK%2C215) | None, only a voltage requirement | Not shown | Yes |

Answer: the product uses three Nexperia parts. All three were in stock that day, so there was no sign of an immediate shortage. Two need a real backup.

## What does not work
1. **Full proof the same day.** Public data does not say where a delivered batch was made. Nexperia says the assembly site is on the [packing label](https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/8911/CN-202603037I.pdf). The customer or the chip maker has to supply that.
2. **Waiting for a crisis.** Nothing can be planned around one. The Nexperia dispute is still in court, but these parts were available.
3. **A letter without a human check.** A wrong "not affected" could harm the customer.

## Changes needed
1. Promise a clear answer the same day, sorted into "affected", "not affected" and "needs proof from the supplier". Do not promise full proof.
2. Let selected companies reserve a place before a crisis, so leads do not depend on one.
3. A person approves every letter.
4. Do not lead with Nexperia. Use the shortage buyers have now, and keep the desk open to any crisis.

## Second test: ceramic capacitors instead of Nexperia
**Why change:** Luminovo already has a free Nexperia search, and the three Nexperia parts were easy to buy. With that example the idea looks like a copy, and it is not urgent.

**Why ceramic capacitors:**
- The shortage is happening now. TrendForce expects AI-related shortages to last through the first half of 2027, and says makers have stopped taking some new orders for standard consumer types too ([I-Connect007](https://iconnect007.com/article/152606/mlcc-contract-prices-to-rise-further-in-1q27-amid-ai-driven-supply-shortages/152603/ein)).
- Fusion Worldwide, a parts broker that profits from shortages, says AI buyers come first and industrial and automotive manufacturers absorb the cuts ([Fusion](https://info.fusionww.com/blog/the-mlcc-shortage-has-moved-oems-not-cms-now-own-the-risk)).
- Luminovo writes about the topic, but no capacitor search or check was found on its site.

**Against it:** the shortage is uneven. Altium reports that lead times for standard sizes are [relatively stable](https://resources.altium.com/p/will-component-supply-loosen-up-in-2027). The desk has to say which parts are at risk, not "capacitors are short".

**Same battery controller, new question: "Can you still deliver?"**
- 9 of its 61 lines are ceramic capacitors, 46 pieces per board. All 9 come from Samsung Electro-Mechanics, and no line names a backup maker.
- 7 of the 9 had more than 60,000 pieces in stock at the distributor LCSC on 24 December 2026. The other two:

| Capacitor | Per board | Stock at LCSC | Enough for | Same size and rating from another maker, in stock |
|---|---|---|---|---|
| [CL31B225KCHSNNE](https://www.lcsc.com/product-detail/C170101.html), 2.2 µF, 100 V | 2 | 110 | 55 boards | [Yageo CC1206KKX7R0BB225](https://www.lcsc.com/product-detail/C577211.html), 1,631,650 |
| [CL31A476MPHNNNE](https://www.lcsc.com/product-detail/C96123.html), 47 µF, 10 V | 2 | 3,845 | 1,922 boards | [Murata GRM31CR61A476ME15L](https://www.lcsc.com/product-detail/C94034.html), 43,730 |

An engineer has to approve either swap. Samsung's own pages list both parts as in mass production, so they are not being phased out.

**Limits:** stock comes from one distributor. Four others and Octopart refused or did not answer automated lookups. Low stock at one seller does not prove a shortage of that part, and on 27 December it turned out not to be one (see "Version 3").

**Other options looked at:**
- STMicroelectronics: long lead times and a reported price rise on 1 January 2027, not confirmed by ST (search results only). This product has no ST parts.
- China's rare earth deadline on 10 January: real, but it may be extended again, and a parts list does not show which parts contain rare earths.

## Limits of the first test
One parts list, one crisis, one day. Octopart may be out of date. Nexperia's product pages could not be read. No buyer has been asked.
