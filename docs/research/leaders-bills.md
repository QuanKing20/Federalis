# Bills the leaders bring (state legislatures)

**Problem found by measuring (2026-12-30).** A governor had almost nothing to sign in some states: in six years a Texas governor received 1 bill, Georgia 5, Ohio 6 (12 careers, tool: count of state bills on the desk each quarter). Members filed whatever they liked, at full size, and a divided legislature could pass almost none of it.

## What real legislatures do
- Texas Senate: the lowest bill numbers are kept for the lieutenant governor's priorities, 1 to 20 by custom, 30 from 2017, 40 in 2025. The Senate passed all 40 by May 1, 2025; two had passed the House by then. FOX 4, opened 2026-12-30: https://www.fox4news.com/news/texas-senate-passed-all-40-dan-patrick-priority-bills
- Texas, 2025 regular session: 8,719 bills filed, 1,213 sent to the governor (14%), 26 vetoed. Legislative Reference Library of Texas, opened 2026-12-30: https://lrl.texas.gov/whatsNew/client/index.cfm/2025/6/24/Bill-Statistics-After-SigningVeto-Period-89th-Legislature-RS

## In the game
`leadBill(ch)` in congress.js. Every other quarter, the two chambers by turns, the majority brings one bill in place of one a member would have filed at random. It is the bill, of those a member could file today, with the best count in the weaker chamber, and only if the leader and at least half of the majority in each chamber want it. It is as large as the votes allow: the full bill, else half, else a quarter of it. A tax change starts at the size of a real one (bill-sizes.md), is never cut below a twentieth of a point unless the full change was smaller, and moves in steps of a twentieth. The count is made again under the real sponsor's name. If nothing can pass, nothing is brought.

## Result (same twelve careers, six years each, no bills filed by the player)
| State | Bills to sign before | After |
|---|---|---|
| Texas, two careers | 2 | 8 |
| Georgia, two careers | 7 | 16 |
| Ohio, two careers | 13 | 15 |
| Pennsylvania, two careers | 17 | 29 |
| Michigan, two careers | 24 | 30 |
| Florida, one career | 10 | 8 |
| California, one career | 13 | 17 |
| All twelve | 86 | 123 |

Ten other careers of four years, not used to tune it (Texas, Georgia, Ohio, Wisconsin, North Carolina, Arizona, Virginia): 31 bills to sign before, 73 after, and the first within three quarters in every one.

About one in five of the state bills filed become law; Texas in 2025 sent 14% to its governor.

## Simplifications
- One priority bill at a time, not a list of forty, because the game follows about seven new state bills a year, not thousands.
- The count uses how members would vote today; real leaders count heads less exactly.
- Congress keeps its own agenda and is not changed.
