# Luminovo product marketing challenge

Four parts that work as one system: the radar finds a reason to talk, the sales tool and the battlecard bring proof, the Crisis Desk asks for a parts list, and the impact model shows what it could earn.

The radar has run every day since 24 December. The drafts that came out of its "act" items: [FOLLOW-UPS.md](radar/FOLLOW-UPS.md). The decisions I overruled: [OVERRULED.md](radar/OVERRULED.md). What was decided and why: [DECISIONS.md](DECISIONS.md), two pages. Still open: the video.

## Running in 10 minutes

You need a browser, internet and Python 3.9 or newer. There is nothing to install and there are no API keys. The three commands that start with `/` also need Claude Code.

Open a terminal in this folder and go through the list. Each step has something new to try.

| Step | Do this | Then try your own input |
|---|---|---|
| 1. Impact model | Open `impact/index.html` in a browser | Change "First-year value of one customer" and watch the decision |
| 2. Crisis Desk | Run `python3 bold-move/desk/desk.py`, then open http://127.0.0.1:8791 | Paste your own parts list, or choose "Another chip maker" and type a name |
| 3. Sales tool | Open `sales/index.html` | Type something a buyer said to you, in English or German |
| 4. Radar | Type `/radar` in Claude Code | Add a source to `radar/sources.json` first |

To only read: the [battlecard](battlecard/calcuquote.pdf), the [launch plan](bold-move/launch-plan.pdf), the [messaging audit](messaging/AUDIT.md) and the latest `report.md` under `radar/runs/`.

## Use the impact model

Open `impact/index.html`. It works offline. Change any number in a box, or switch a part off, and everything else follows, including the decision. "Copy a link with my numbers" keeps your version.

- Three numbers are guesses that only Luminovo can replace: the first-year value of a customer, the open deals and the visits to the demo page. They are marked in violet.
- `python3 impact/check.py` tests the arithmetic, opens the public sources and confirms that the launch plan uses the same numbers. The arithmetic tests need Node.js or a Mac.
- To change an assumption for good, edit `impact/model.js`.

## Run the radar

1. Open this folder in Claude Code.
2. Type `/radar`.

It collects new items from the public sources in `radar/sources.json`, decides on each one, checks its own evidence, and writes `report.md` in a new folder under `radar/runs/`. What a person found in sources that block it: `radar/READ-BY-HAND.md`.

To try new input, add a news feed to the list in `radar/sources.json` and run it again. For example:

`{"id": "my-source", "kind": "rss", "topic": "industry", "url": "https://semiengineering.com/feed/"}`

`python3 radar/check.py` confirms that the quotes behind the follow-ups are still on their pages.

Without Claude Code: run `python3 radar/radar.py collect`, write `decisions.json` by hand, then run `python3 radar/radar.py finish <run folder name>`.

## What is in a run

| File | What it is |
|---|---|
| `items.json` | The original log: every source, what it returned, what was skipped and why, and any errors |
| `decisions.json` | One verdict and reason for every item |
| `report.md` | The readable version |

Run folders are named by UTC start time and are never edited after the day they were made.

## Use the sales tool

Open `sales/index.html` in a browser. It works offline and needs no install. Enter the industry, the contact and what the buyer said, in English or German.

- `sales/data.js` holds every fact and its exact quote. The tool cannot say anything about a customer that is not in this file.
- `python3 sales/check.py` opens every source page and confirms that the quotes are still there. It also reads all public case studies again and warns if the missing one has appeared.
- The same command gives the tool 32 objections and checks that it hears the right one. To add one, edit `sales/data.js` and `sales/test.js`.
- If the tool does not know an objection, it says so and shows a `/deal` request. Copy it into Claude Code.
- The three test deals and where a person steps in: `sales/DEALS.md`.
- The one case study that is missing, why, and how to get it: `sales/MISSING-STORY.md`.
- Two interview guides, for a manufacturer and a contract manufacturer, with backup goals: `sales/INTERVIEW-GUIDES.md`.

## Use the Crisis Desk

1. Run `python3 bold-move/desk/desk.py` and open http://127.0.0.1:8791
2. Pick a crisis, or type any chip maker.
3. Choose a CSV parts list, or copy the table from Excel and paste it. It needs a header row and a column with the makers' part numbers. English and German headers work.
4. Choose English or German for the letter, and add the case number from the invitation.
5. For every part that is short, look at two more sellers and type in what they have. The desk counts it.
6. Tick the parts you checked, add your name and approve the letter. Then print it or save it as a PDF.
7. Open the tab "Findings for you". It is the page for the buyer: what else is at risk, and what nobody has checked yet.

- Only part numbers leave your computer, to look up stock. Nothing is stored.
- `python3 bold-move/desk/check.py` tests the rules, the crisis facts, the stock lookup and the server. The rule tests need Node.js or a Mac.
- To add a crisis, type `/desk` in Claude Code with a radar item or a news link.
- Just want to read? In `bold-move/v3/`: the letter, the findings page and the front of the posted invitation, each in English and German. The earlier versions are in `bold-move/v1/` and `bold-move/v2/`.
- Who gets it, when and for how much: `bold-move/launch-plan.pdf`, one page.
- Why this idea, how it was tested and what is still open: `bold-move/CRISIS-DESK.md`. What two reviewers said, what we changed and what we refused: `bold-move/REVIEWS.md`.

## Use the battlecard

Open `battlecard/calcuquote.pdf`, or `battlecard/calcuquote.html` in a browser. It is one page for sales reps, and every underlined phrase opens its source.

- `python3 battlecard/check.py` confirms that the words behind each claim are still on the source pages. It cannot tell you whether a claim is still true in the product. Capterra blocks scripts, so those claims are listed as not checked. They were read in a browser on 27 December 2026.
- How it was made, what marketing should fix and what is still open: `battlecard/NOTES.md`.

## Read the messaging audit

Start with `messaging/AUDIT.md`. Open `messaging/section.html` in a browser to see the rewritten website section.

`messaging/EVIDENCE.md` lists what works, what doesn't and where pages contradict each other, each with a quote and a link. `python3 messaging/check.py` confirms that the quotes and the listed website errors are still on the pages. One review site sometimes blocks scripts. Then its three quotes are listed as not checked. They were read in a browser on 27 December 2026.

## Known limits

- The Crisis Desk reads stock at one distributor, LCSC. A person has to type in what other sellers have, and the desk cannot check those numbers. In real use, Luminovo's own supplier data should replace both.
- It reads CSV files and pasted tables, not Excel files.
- No native speaker has checked its German pages yet.
- The impact model rests on public averages and on our own guesses. Nobody has tested the Crisis Desk with a buyer.
- The sales tool recognizes objections by their wording. An unusual phrase can be missed or misread, so it always shows how it understood the buyer.
- It uses 17 of the 32 case study pages. The others mostly repeat the same proof about faster quotes.

- The first run treats existing competitor blog posts as a baseline, not as news.
- Busy feeds are capped. The log shows how many items were cut.
- Run 1 missed the EU chemicals agency's final opinions on the PFAS restriction. Its compliance search matched the ordinary word "reach" and filled up with noise. The search was replaced after run 1, and run 1 was left as it was.
- Some sources show only the first lines without a subscription. We quote only what is public.
- SiliconExpert blocks automated reading, so the second competitor is Z2Data.
