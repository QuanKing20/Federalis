# Winning a seat back, and what a year out of office is worth

Sources opened 2026-12-29.

## Sources
- Yogesh Uppal, "Estimation of the Incumbency Effects in the US State Legislatures: A Quasi-Experimental Approach", working paper, November 15, 2005: https://www.democracy.uci.edu/files/docs/conferences/grad/uppalpaper.pdf (46 states, 1968 to 1989, 24,574 observations). A later version was published in Economics & Politics (2010); only the working paper was read.
- Smart Politics, University of Minnesota, on rematches for Maine's U.S. House seats: https://smartpolitics.lib.umn.edu/?p=457784 (8 of 63 rematches won by the earlier loser).

## Findings
Read by eye from the curves in Uppal's Figures 2 and 3(a), so each is approximate:

| Lost by | Ran again | Won, of those who ran again |
|---|---|---|
| about 0 points | 27% | 41% |
| 10 points | not read | 24% |
| 20 points | 10 to 12% after wide losses | 11% |
| 40 points | 10 to 12% after wide losses | 1% |

## What the game does
- A yearly plan (`OOYR`, stories.js) is steady work and counts in full each quarter. The numbers for one quarter are in `OOW`; the card's yearly figure (`ooYear`, `ooYearSay`) reads the same table, and `tests/yearly-plan.test.js` checks it against a played year.
- Volunteer contact moves few votes (see small-races.md), so no plan carries a flat vote bonus. Each builds something different: recognition (paper), volunteers (party committees), endorsing colleagues (their hard races), money (fundraisers), the interest groups that follow your issues (house meetings; the card names them, or says there are none), or a mix close to home (door-knocking).

## Measured, State House seat lost in a competitive district (22 losers for each plan)
Averages at the comeback election. A careful scripted player, not a person.

| Plan | Won back | Recognition | Volunteers | Colleagues who would endorse | Endorsement points |
|---|---|---|---|---|---|
| none | 5 | 43% | 0 | 0 | 1.1 |
| paper | 4 | 47% | 0 | 0 | 1.2 |
| party | 1 | 28% | 13 | 1.8 | 1.8 |
| colleagues' races | 2 | 27% | 5 | 4.6 | 2.0 |
| door-knocking | 4 | 43% | 6 | 0 | 1.2 |
| house meetings | 4 | 40% | 4 | 0 | 1.2 |
| fundraisers | 4 | 34% | 0 | 0 | 1.2 |

The wins are too few to rank the plans, and the same few careers win under most of them. The card therefore says that no plan wins a seat by itself. "None" is higher in recognition than some plans because that script does other work with its free time.

For a run for Congress instead (11 losers for each of none, paper, party and colleagues' races), 2 were nominated and 0 elected under every one.

Across all plans the game's loser wins back 17 of 105 after losing by under 6 points, 7 of 35 after 6 to 14, and 0 of 14 after 14 to 24. These are repeats of 22 careers, not 154 separate ones.

## Simplifications and gaps
- The paper covers all losing candidates, mostly challengers, not members who lost a seat they held. No source with that exact figure was found.
- After a very close loss the game looks harsher than the paper (16% against about 41% at a tie, about 30% at 6 points by interpolation). Not tuned here: the source does not match the case closely and the sample is small.
