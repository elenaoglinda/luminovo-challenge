# Decisions

28 December 2026. Radar numbers updated on 1 January 2027, after nine runs.

**The idea behind all four parts:** find a reason to talk, bring proof, ask for a parts list, follow it to a deal. The radar finds the reason. The sales tool and the battlecard bring the proof. The Crisis Desk asks for the list. The [impact model](impact/index.html) shows what each part could earn, and what would make us stop.

## What to fix first in the messaging

**The demo page.** The question "How soon will we see results?" is answered with "up to a year". The year is about ERP projects, but it stands where people decide whether to book. The fix is a few lines of text, and it helps every visitor who already wants to talk.

Then one rule for quote times, then the hidden customer stories for manufacturers. I would also replace the AI-generated pictures: real people first, stock photos where there are none. Three AI faces stand next to the customer rating on the homepage. And some errors need fixing today: four blog posts show broken tables, and the American Quoter page has a typo in its headline. Quotes and new texts: [AUDIT.md](messaging/AUDIT.md).

The agent also wanted "savings found are sold as savings made" in the top three. I took it out. The homepage says "identified", which is correct. Where other pages go further, a few words fix it.

## The bold move

I turned down five ideas before this one ([DROPPED.md](bold-move/DROPPED.md)). Some could not control who receives them. Others did not reach the buyer, or already existed. The Crisis Desk starts from a problem that a customer, Swoboda, describes: its own customers ask if it is affected by a crisis.

- **Ceramic capacitors, not Nexperia.** Luminovo already has a free Nexperia search, and those parts were easy to buy.
- **The letter stays the manufacturer's letter.** Our first reviewer wanted a sales letter. The buyer could not send that to a customer. So Luminovo's offer got its own page.

## Where I overruled the radar

Nine runs judged 642 items: 10 act, 52 watch, 580 ignore. My decisions came after the fifth. Reasons and sources: [OVERRULED.md](radar/OVERRULED.md).

- **Memory chips for cars: from "watch" to "act".** The radar wanted confirmed prices first. But Germany is a big market for car manufacturing, and a rep can ask about it today. About a third of the companies in the €5,000 test are now car suppliers.
- **Cyient DLM: stays "act".** An Indian contract manufacturer has orders but not the materials. The agent suggested overruling it. I kept it, because others will recognise the story.

## What I cut

| Cut | Why |
|---|---|
| 15 of the 32 case studies in the sales tool | They mostly repeat the proof about faster quotes. |
| SiliconExpert as second competitor | Its site blocks automated reading. We did not work around that and used Z2Data. |
| An automatic second stock source | Five others did not allow it or did not answer. A person looks them up. |
| Live connections to HubSpot, Slack or n8n | The brief allows public information only. |

## Where the system fails

- **It misses news.** Run 1 missed the EU's final opinions on restricting PFAS, because the search matched the everyday word "reach". The error stays in the log. A limit of 15 headlines hid the news about chips for cars. It is now 50.
- **It takes a page at its word.** One stock index showed 114,912 pieces of a capacitor that had 110. The desk now trusts only the live page.
- **It sees less than a person.** The script read one of seven slides on the procurement page, and the agent took that for all. Clicking through showed the mistake.
- **It took one seller for the whole market.** Our letter called a capacitor at risk because one distributor had too few. Three others had 826,202. Now a person checks two more before approving a letter.
- **Its answers age overnight.** A capacitor went from 110 to 1,005 pieces in a day, then to 0. A letter is true for its date only.
- **It hears words, not meaning.** The sales tool knew only 4 of the last 22 new objections and misread 2. When it knows nothing, it says so and gives the rep a request to paste into Claude.
- **Checked is not the same as true.** The checks confirm that a quote is on its page, not that it is right.
- **The euros are soft.** Only Luminovo knows its deal size, open deals and demo page visits. Nobody has tested the Crisis Desk with a buyer.

## What I would never leave to an agent

1. **Judging its own ideas.** This matters most to me. The agent's favourite idea for the bold move was an online game. It would have reached estimators, not buyers. I said no.
2. **Anything that leaves the company.** Every letter needs a person's name. Any later change turns it back into a draft.
3. **Approving a replacement part.** An engineer does that. A wrong one can stop a product.
4. **Promises.** Start dates belong to customer success. Audits, security and contracts belong to the people who answer for them.
5. **The words "saved" and "passed".** The customer has to confirm them.
6. **What people said.** Reviews and customer quotes come from people, or the field stays empty.

## Where it plugs into your stack

Nothing is connected yet. I would start with GitLab, because then the radar and the checks run every day without my computer. The rest in this order:

| Tool | What it does here |
|---|---|
| GitLab | Holds this repo, collects the news daily, and runs the six checks before a text goes live. |
| Claude | Decides act, watch or ignore, and writes down why. The commands `/radar`, `/deal` and `/desk` exist today. |
| Slack, through n8n | Each "act" goes to its owner, who says yes or no. Every no is saved, so we learn where the radar is wrong. |
| HubSpot | The case number links invitation, letter and deal. Real deal numbers replace the guesses in the model. |
| Notion, Granola | Battlecard and stories for sales, each with the date of its last check. Interview notes. |
| Vercel | The Crisis Desk and the impact model, behind a Google Workspace login. |
| Ahrefs | Shows if people find the changed pages. |
| Figma | Templates for the letter and the invitation. |

**First 30 days:** fix the demo page, run the radar daily, and invite the 60 companies that already know Luminovo to the Crisis Desk. If fewer than three bring a parts list by day 30, stop.
