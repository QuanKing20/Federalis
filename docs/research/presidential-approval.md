# What moves a President's approval: two lifts and smaller losses (2026-12-28)
Used by `HL` in `desktop-preview/src/office.js`, and by the swearing-in and crisis code in `presidency.js`.

How far a President's approval moves in general is set by the campaigns work (`PRESW` in `pub()`, `docs/research/presidential-reelection.md`, PR 1109), not here. The sizes below are written as for any other office, because that work multiplies them by 3.5 for a sitting President. Until both are merged the lifts are small.

## What really happens
- Poll averages by quarter, from the data sheets linked on the American Presidency Project page, opened 2026-12-28: https://www.presidency.ucsb.edu/statistics/data/presidential-job-approval . First terms of the elected Presidents from Carter to Trump, without Obama (that sheet could not be read here): 71 to 32, 55 to 60, 57 to 42, 54 to 57, 58 to 50, 41 to 43. The average is 56 at the start and 47 at the end.
- Gallup calls the early good months a "honeymoon": https://www.upi.com/Top_News/US/2018/01/22/Poll-Trumps-first-year-job-approval-10-points-lower-than-predecessors/2101516662164/ (read in a search summary only).
- Crises abroad raised approval by 5 to 7 points in earlier research, and not for long; newer work finds a weaker effect: https://en.wikipedia.org/wiki/Rally_%27round_the_flag_effect (read in a search summary only).

## Rules in the game
- A new President gets 2 points of goodwill that halve every three quarters. With the multiplier that is 7, so a President with no other record starts at 57, near the real average of 56.
- A crisis abroad adds 0.6 for each unit of severity, 1.2 at most, halving every two quarters. With the multiplier that is at most about 4.

- Losses are cut for a President, because the campaigns multiplier makes each one 3.5 times bigger: a stalled federal budget .15 (a governor's is .6), a federal shutdown 1 (a governor's 2.5), waiting in a crisis .4 for each unit of severity (was 1.2), a deployment past 60 days without approval .15 to .5 (was .5 to 1.5), and a bad verdict on a crisis 35% of what it was.

## Measured by the campaigns thread, 2026-12-28
Well-played Presidents who won again, with both changes joined in a trial copy. In real life it is 15 of 21 (71%), as recorded in `presidential-reelection.md`.
- Campaigns change alone: 53 of 72 (74%).
- With this work, before the losses were cut: 31 of 72 (43%), approval 43.
- With the losses cut: 84 of 144 (58%), approval 48. The campaigns change alone on the same 144: 103 (72%).

This has to be measured again once both are on the shared line.

## Simplifications
- The size of each loss is fitted to that win rate. It does not come from a source.
- The sizes are game figures chosen to land near these averages.
- Every new President gets the same goodwill. A second term gets none.
