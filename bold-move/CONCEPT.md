# Bold move: The Last Strip (concept, nothing built yet)

> **Dropped on 24 December 2026.** Reasons in [DROPPED.md](DROPPED.md).

Checked on 24 December 2026.

## The idea

Chips arrive at a factory in a plastic strip with one chip per pocket. We mail 150 electronics manufacturers a short strip with five real chips. All five are being discontinued. The card shows each part number and the last day to order it, and asks one question:

> **Is one of these in your product?** Last orders: 30 April 2027.

The QR code opens a checker. The buyer pastes part numbers and sees which ones are on the manufacturer's notice. The list stays in the browser.

## What we tested

| Test | Result |
|---|---|
| Is it new? | Six searches in English and German found no campaign like it. This is not proof that none exists. Mailing objects to business buyers is common; the chips and the deadline are the new part. |
| Can we prove that a company uses the part? | **No.** Searches for two discontinued parts found no named industrial product. The first idea (send a company "its" chip) is dropped because the claim could be false. The strip asks instead of claiming. |
| Is it under €5,000? | Yes, about €4,575 on the assumptions below. |

## The facts behind the strip

- Microchip notice DSNO-21PDJY950 (29 May 2026) covers 192 part numbers. Last bookings 30 April 2027, last shipments 15 October 2027. [Notice](https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/8939/DSNO-21PDJY950.pdf)
- Octopart, a public parts database, showed "Production" for three of those parts on 24 December 2026: [TCN75-3.3MOA](https://octopart.com/part/microchip/TCN75-3.3MOA), [HV9910CLG-G](https://octopart.com/part/microchip/HV9910CLG-G), [MCP73841-420I/UN](https://octopart.com/part/microchip/MCP73841-420I%2FUN). Seven were tried; the site refused the other four requests, so their status is unknown. Check again before printing.

## Path to pipeline

Strip delivered → code scanned → list checked → match found or full check requested → call → opportunity.

One code per company, stored in HubSpot as a campaign. A qualified lead is a manufacturer that finds a match or asks for a check of its full parts list.

## Cost for 150 strips

| Item | Cost | Basis |
|---|---|---|
| Five chips each, €1.50 per chip | €1,125 | Assumption; one distributor price in a search result was €1.40 |
| Strip, card, flat box | €1,200 | Assumption, €8 each; no quote yet |
| Postage, Maxibrief up to 3 cm | €750 | €5.00 each from 1 January 2027, subject to final approval. [Deutsche Post](https://www.deutschepost.de/de/a/aenderungen2027.html) |
| Samples and setup | €500 | Assumption |
| Legal check | €500 | Assumption |
| Reserve | €500 | Assumption |
| **Total** | **€4,575** | |

Expected responses: 6 to 12, using 4–8% for dimensional mail. That range is second-hand ([ZoomInfo](https://pipeline.zoominfo.com/marketing/direct-mail-campaigns) citing the DMA) and not specific to this industry.

## Risks

- One notice may match few parts lists. More notices make the checker more useful.
- The radar does not find these notices yet. Its discontinuation search returned mostly market reports in run 1, so it needs a better source.
- German rules: postal advertising is generally allowed if it is recognisable as advertising and the recipient has not objected ([IHK München](https://www.ihk-muenchen.de/ratgeber/recht/werbung-fairer-wettbewerb/marketing-per-email-telefon-brief-etc/)). Another IHK leaflet is stricter on personal data. Address the role, not a named person, and get a legal check, also on naming Microchip.
- No medical device makers in the first round.

## Version 1, if approved

1. A print file at real size for the strip, card and box, with marked places for the chips. No chips are bought.
2. A working checker with the 192 real part numbers.
