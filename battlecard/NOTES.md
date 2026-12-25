# Notes on the CalcuQuote battlecard

Written on 25 December 2026, after two of the five radar runs. The radar flagged CalcuQuote's ECOMAL integration on 24 December. The run on 25 December had no CalcuQuote news.

## How it was made

- Read CalcuQuote's product, pricing, help, contract and event pages, and Luminovo's product, partner, contract and customer pages.
- Every claim had to stand on a public page. Where nothing was found, the card says "we found no", not "they don't have".
- Attacks were tested on Luminovo first. That removed two: the number of suppliers, and AI training on customer data. Luminovo's own pages have the same weak spot.

## What marketing should fix

1. **Our comparison with CalcuQuote is gone.** [The page](https://luminovo.com/compare/calcuquote-vs-luminovo) sends visitors to the homepage, but it still shows up in web search. A buyer who compares the two learns nothing.
2. **ECOMAL is only on one of our two lists.** The [partner directory](https://luminovo.com/platform/partners/directory) lists it as an API partner. The [integrations page](https://luminovo.com/platform/integrations) does not. Product should confirm it is live before a rep says so.
3. **"180+" has no public list behind it.** The directory shows 100 partners.

## What a person has to confirm

- Purchase orders: the card says we do less than CalcuQuote. That comes from the website. Product knows what the software really does.
- The two contract clauses: legal should read them before anyone discusses them with a customer.
- The rep lines are untested. No rep has used them, and there is no win or loss data behind them.

## What we could not see

- Prices. Neither company publishes them.
- Independent reviews. The review sites block our script, and web search shows only a handful of reviews.
- The CalcuQuote product itself. Its pages describe it, but we have not used it.

## Next check

After radar run 5, run `python3 battlecard/check.py`, read any new CalcuQuote items and change the date on the card.
