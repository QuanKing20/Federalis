# The last quarter of a campaign: visiting voters wins too often (2027-01-01)

**Status: a proposal. Nothing in the game's balance has been changed.**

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

## The proposal
Each further visit in the same quarter gives half of the one before. The first visit is unchanged. Tried on a copy: visits still gain 0.93 points on average, equal to volunteers, and five plans are each best in some races, so the player has to read the race. The mean distance between the best plan and the next falls from 0.46 to 0.17 points.
Also tried: later visits add coverage but no recognition or good will. Visits were still best in 61 of 74, so this is not enough.
If adopted, the Visit button must show the smaller figure before the click, and re-election rates must be measured again (`docs/research/electoral-competition.md`).

## What research says
- Kalla and Broockman, American Political Science Review 2018 (abstract opened 2027-01-01, https://www.cambridge.org/core/journals/american-political-science-review/article/minimal-persuasive-effects-of-campaign-contact-in-general-elections-evidence-from-49-field-experiments/753665A313C4AB433DBF7110299B7433): across 49 field experiments, the best estimate of what campaign contact and advertising do to general-election choices is zero on average; early contact can persuade but fades. So a smaller total from contact is closer to life than a larger one.
- Seen in search results only, the pages refused to open: Cantoni and Pons, NBER 27433, 26,000 Italian voters in 2014: visits by candidates did not raise turnout, and their gains came from others on their own list; visits by volunteers raised turnout by 1.8 points.
- No source was found for how fast repeated visits wear off. Half is a judgment made for the game, not a real-world figure.

## Not covered
U.S. House, Senate, governor and President. Scripts and rows: last-move folder of the project files (`bal.js`, `bal.jsonl`, `last.js`, `last.jsonl`).
