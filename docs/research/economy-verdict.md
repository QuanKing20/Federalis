# Economy verdict (Economy tab)

Status: sources read 2026-12-28.

- Rule: the headline reads "In recession" while the game's own recession label is on (`natRec` in macro.js: output down two quarters in a row, or unemployment up 0.8 points from its low of the past year), so it never disagrees with the briefing on the same page. Otherwise it reads "Growing" or "Shrinking" from the sign of the game's real-growth figure. It also says whether inflation is above or at/under 2%.
- Source for 2%: Federal Reserve, "Why does the Federal Reserve aim for inflation of 2 percent over the longer run?", https://www.federalreserve.gov/faqs/economy_14400.htm (read 2026-12-28). It states the goal of 2 percent as measured by the annual change in the PCE price index.
- Unemployment is compared only with the game's own last 12 quarters (highest/lowest), so no real-world unemployment threshold is claimed.
- The figures are national (`G.n.hist`), not Ohio's. The tab says "The U.S. economy now".

Deliberate simplifications:
- The game's inflation figure is compared with 2% directly; the Fed's goal is for the PCE index and the game does not distinguish price indexes.
- "Shrinking" means one quarter of negative real growth; it is not the NBER's recession dating. "In recession" is the game's own rule above, not the NBER's committee judgment, which the game does not model.

Test: `tests/people-nation-1227.test.js` ("Economy verdict ...").
