# The last quarter of a campaign: visiting voters wins too often (2027-01-01)

**Status: built (`tripOn`, `tripW`, `TRIPHALF` in career.js). The coordinating session chose it, not the owner. To undo it, set `TRIPHALF` to 1.**

## What was measured
State House races within 6 points in the polls, played by script to the last quarter, saved, and replayed from that save with every schedule slot spent on one plan. Eight states, both parties, two seeds, three ways of playing before. The hidden part of a result sits in the save, so each replay has the same luck.

| Every slot spent on | Mean gain, today | Best plan, today (76 races) | Best plan, trial rule (74 races) |
|---|---|---|---|
| Meeting voters and visits | 1.46 points | 65 | 32 |
| Volunteers and canvassing | 0.93 | 8 | 22 |
| Meeting voters, then volunteers | 0.88 | 1 | 8 |
| Meeting voters, then ads | 0.75 | 0 | 8 |
| Meeting voters, then party leaders | 0.63 | 2 | 4 |
| Volunteers, then ads | 0.42 | 0 | 0 |
| Donor calls, then ads | 0.33 | 0 | 0 |

One move only (116 races): meeting voters was best in 97, by about 0.6 points. Played by hand once in Georgia: volunteers and donor calls lost with 49.4%, meeting voters won with 50.1%.
Over the last four quarters another thread found the same: a visit in every slot gained 2.95 points, taking the highest-rated plan each turn 2.42 (44 races).

## Why
Every visit gives the full amount: 40 points of coverage, 3 of recognition and 1.5 of good will, however many were made that quarter. Coverage fades by 40% a quarter, so visits are also worth most right before the vote.

## The rule
Each further visit in the same quarter gives half of the one before. The first visit is unchanged. Tried on a copy: visits still gain 0.93 points on average, equal to volunteers, and five plans are each best in some races, so the player has to read the race. The mean distance between the best plan and the next falls from 0.46 to 0.17 points.
Also tried: later visits add coverage but no recognition or good will. Visits were still best in 61 of 74, so this is not enough.
The Visit button shows the smaller figure before the click, and a line above it says how many visits were made and what the next is worth.

## What research says
- Kalla and Broockman, American Political Science Review 2018 (abstract opened 2027-01-01, https://www.cambridge.org/core/journals/american-political-science-review/article/minimal-persuasive-effects-of-campaign-contact-in-general-elections-evidence-from-49-field-experiments/753665A313C4AB433DBF7110299B7433): across 49 field experiments, the best estimate of what campaign contact and advertising do to general-election choices is zero on average; early contact can persuade but fades. So a smaller total from contact is closer to life than a larger one.
- Seen in search results only, the pages refused to open: Cantoni and Pons, NBER 27433, 26,000 Italian voters in 2014: visits by candidates did not raise turnout, and their gains came from others on their own list; visits by volunteers raised turnout by 1.8 points.

**Deliberate simplification.** No source was found for how fast repeated visits wear off. Half is a judgment made for the game, not a real-world figure. It was chosen because it leaves the first visit alone and makes several plans worth choosing.

## Whole campaigns, before and after
32 careers for each office and way of playing, same seeds (wins of 32).

| Office | No campaign | Only visits: before, after | Best-rated plans: before, after | Mixed: before, after |
|---|---|---|---|---|
| State legislature, re-election | 26 | 31, 32 | 32, 32 | 32, 32 |
| Governor, re-election | 24 | 27, 26 | 30, 30 | 28, 28 |
| U.S. House, first run | 6 | 14, 7 | 18, 18 | 15, 15 |
| U.S. Senate, first run | 10 | 12, 11 | 14, 14 | 12, 12 |
| President, first run | 18 | 20, 14 | 28, 28 | 26, 26 |
| President, rival on the same rule | 20 | 20, 16 | 28, 30 | 26, 26 |

A computer opponent for President makes two visits each quarter. At first only the player's second visit was halved, which tilted that race a little against the player. Both now follow the rule (`aiAct`, contest.js); the last row was measured after that change.

Varied play is unchanged, because a plan makes one visit. Only a campaign that spends every slot on visits loses, and in a U.S. House primary it loses most (17 nominations before, 11 after). The runs for higher offices start from a strong candidate, so they compare the two rules and are not real-world odds. Differences of two or three wins are within chance.

## Played by real clicks with the rule
The same Georgia save, last quarter: four visits 49.6%, meeting voters and two visits 49.6%, volunteers and two canvasses 49.8%, meeting voters with volunteers and an ad 49.9%, meeting voters and party leaders 49.4%. Before the rule, meeting voters and two visits won with 50.1%. Close races can still be lost whatever the last move is.

## Files
Scripts and rows: last-move folder of the project files (`bal.js`, `bal.jsonl`, `last.js`, `last.jsonl`, `offices.js`, `offices-*.jsonl`).
