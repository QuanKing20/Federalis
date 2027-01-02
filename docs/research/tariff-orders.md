# Tariffs a President can set alone (opened 2026-12-30)

**Why.** The President's desk offered "Impose emergency tariffs (+5 points for two years)" with strong legal authority. That is no longer lawful.

| Fact | Source opened |
|---|---|
| "IEEPA does not authorize the President to impose tariffs." Supreme Court, February 20, 2026, 6 to 3. | https://en.wikipedia.org/wiki/Learning_Resources,_Inc._v._Trump |
| Section 122 of the Trade Act of 1974: a surcharge of up to 15 percent, "for a period not exceeding 150 days (unless such period is extended by Act of Congress)", for large and serious balance-of-payments deficits. | https://www.law.cornell.edu/uscode/text/19/2132 |
| The section 122 tariff of 2026 ran from February 24 to July 24 and was not extended. The Court of International Trade ruled against it 2 to 1 on May 7, 2026, for the plaintiffs only; the appeals court put that on hold without deciding. | the same Wikipedia article |
| Tariffs set under section 301 can be modified or ended by the Trade Representative, subject to the President's direction. | https://www.law.cornell.edu/uscode/text/19/2417 |

**Rules in the game** (`ORD.tariff`, `ORD.opentrade`, `ordSpent`, exec.js)
- The order is a temporary tariff of 5 points on all imports for 150 days. Its legal authority is 50%, "uncertain", and does not rise when Congress passes a tariff law: such a law sets a rate, it does not hand over this power.
- When the 150 days end it cannot be signed again until a year and a half after it was first signed. Congress can still pass a tariff law.
- Lowering tariffs rests on the power to ease tariffs set earlier.

**Simplifications.** 150 days is two quarters, the shortest whole number of turns that covers it. The wait is a game rule: no court has decided whether a second surcharge could follow the first. Sections 232 and 301, which need an investigation first, are not offered as new tariffs. The 50% is a game figure for "tried once, ruled against by one court, appeal undecided". The outcome of that appeal was not found and should be checked again. An order signed in an older save keeps its old terms.

**Test:** `tests/tariff-orders.test.js`.
