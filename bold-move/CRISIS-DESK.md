# The Crisis Desk: test before building

Tested on 24 December 2026. Status: passes with three changes. Not built, and not yet chosen as the bold move.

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

## Limits of this test
One parts list, one crisis, one day. Octopart may be out of date. Nexperia's product pages could not be read. No buyer has been asked.
