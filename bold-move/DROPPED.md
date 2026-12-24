# Dropped ideas

## 1. The Last Strip
Mail manufacturers five discontinued chips and ask if one is in their product. Full note: [CONCEPT.md](CONCEPT.md).

Dropped because we cannot know whether the chips matter to the company or who opens the parcel, and the money is spent before anyone responds.

## 2. The Worst BOM
A timed online game: find the mistakes in a bad parts list.

Dropped because it reaches quoting staff, not the person who buys, takes too long and feels childish.

## 3. We opened your product
Buy a target company's product, identify its chips and send the findings to its head of procurement.

Tested on 24 December 2026 against Luminovo's product and one public teardown.

**Fit with the product: partial.** The [Procurement Intelligence page](https://luminovo.com/platform/procurement-intelligence) leads with savings, then price benchmarks, alerts and supplier data. These need the customer's own prices and full parts lists. From outside we can only look at part risk.

**Real example:** [Crouzet Millenium Slim controller](https://forum.digikey.com/t/plc-teardown-inside-the-crouzet-millenium-slim-plc/69740), opened by a student writing for DigiKey.

| Chip as reported | Status in search results, not opened at the source | Useful to the buyer? |
|---|---|---|
| STM32G071CBU6 | Active | No |
| VNI4140K-32 | Active, 16 weeks factory lead time | Weak |
| 25FU406C, likely onsemi LE25U40CMC | One order version active, another reported as being discontinued | Unclear: the marking does not show which version is used |

No finding was certain enough to send. The author also reports that some markings did not match the datasheets. This is one product, so others may give more.

Taking apart a lawfully owned product is generally allowed in Germany ([GeschGehG § 3](https://www.gesetze-im-internet.de/geschgehg/__3.html)), with limits such as contracts. Law was not the reason to drop it.

## 4. The Big Order
Mid-sized manufacturers combine their chip orders for 30 days to get a better price.

Tested on 24 December 2026. Dropped because the saving cannot be shown and it cannot start without a distributor.

| Question | Result |
|---|---|
| Is it new? | Not fully. [Amplio](https://www.amplio.com/post/group-buying-and-the-electronic-component-market) describes itself as a group buying platform for electronics manufacturers and says contract manufacturers already combine their customers' volume. |
| Is it legal? | Probably possible. Law firms describe a combined share of up to 15% on the buying and selling markets as [unlikely to raise concerns in the EU](https://www.crowell.com/en/insights/client-alerts/getting-ready-for-a-group-discount-the-european-commissions-updated-guidance-on-joint-purchasing-arrangements), but sharing sensitive data is still a risk. Needs a lawyer. |
| Does a bigger order save money? | Not shown. In two price lists where the quantity rose 7 to 10 times, the price fell 3% and 4%. Public prices stop at about 10,000 pieces, so they say nothing about 500,000. |
| Would distributors join? | Unknown. None was asked. Luminovo lists distributors as partners, so pushing their prices down could strain that. |

### What the prices showed instead
The gap between distributors was larger than the gap between quantities. Prices per piece for 10,000 pieces, from the lists on Octopart on 24 December 2026, some converted from US dollars by Octopart:

| Chip | Lowest | Highest | Gap |
|---|---|---|---|
| [Nexperia PESD5V0S1BA,115](https://octopart.com/part/nexperia/PESD5V0S1BA%2C115) | Avnet €0.054 | Future Electronics €0.174 | 3.2 times |
| [Murata GRM155R71C104KA88D](https://octopart.com/part/murata/GRM155R71C104KA88D) | Rutronik €0.0016 | Farnell €0.0066 | 4.1 times |

Limits: two chips only, one day, list prices. Smaller and non-authorised sellers are left out. Buyers with contracts may already pay less.

## 5. The Second Seat
An AI negotiator that helps a buyer during a real supplier meeting.

Tested on 24 December 2026. Dropped because a rival already sells it. Lytica announced Neo, an AI negotiation agent for electronic components, on 30 April 2026. [EP&T](https://www.ept.ca/ai-negotiation-agent-gives-electronics-procurement-teams-an-advantage/) reports that it works as "a real-time co-pilot" and uses real buyer transaction data. A version built on public list prices would be weaker.

Luminovo also has its own free agent, [ElectronicsGPT](https://luminovo.com/about/press/luminovo-introduces-electronicsgpt), for parts, alternatives and background monitoring. Any new idea that is only an AI helper has to beat both.

The planned tests on real supplier arguments and on timing were not run, because novelty already failed.
