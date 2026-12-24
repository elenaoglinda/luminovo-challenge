# Luminovo product marketing challenge

Work in progress. So far: the market radar, the sales tool and the messaging audit.

## Run the radar

You need Python 3.9 or newer and Claude Code. There are no packages to install and no API keys.

1. Open this folder in Claude Code.
2. Type `/radar`.

It collects new items from the public sources in `radar/sources.json`, decides on each one, checks its own evidence, and writes `report.md` in a new folder under `radar/runs/`.

To try new input, add a source to `radar/sources.json` and run it again.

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
- `python3 sales/check.py` opens every source page and confirms that the quotes are still there.
- If the tool does not know an objection, it says so. Then type `/deal` in Claude Code with the industry, contact and objection.
- The three test deals and where a person steps in: `sales/DEALS.md`.

## Read the messaging audit

Start with `messaging/AUDIT.md`. Open `messaging/section.html` in a browser to see the rewritten website section.

`messaging/EVIDENCE.md` lists what works, what doesn't and where pages contradict each other, each with a quote and a link. `python3 messaging/check.py` confirms that the quotes are still on the pages.

## Known limits

- The sales tool recognizes objections by their wording. An unusual phrase can be missed or misread, so it always shows how it understood the buyer.
- It uses 17 of the 32 case study pages. The others mostly repeat the same proof about faster quotes.

- The first run treats existing competitor blog posts as a baseline, not as news.
- Busy feeds are capped. The log shows how many items were cut.
- Run 1 missed the EU chemicals agency's final opinions on the PFAS restriction. Its compliance search matched the ordinary word "reach" and filled up with noise. The search was replaced after run 1, and run 1 was left as it was.
- Some sources show only the first lines without a subscription. We quote only what is public.
- SiliconExpert blocks automated reading, so the second competitor is Z2Data.
