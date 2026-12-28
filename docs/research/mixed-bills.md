---
name: Mixed bills
description: How a bill whose provisions pull against each other is voted on
---
# Bills whose parts pull against each other

## The defect
A bill's position was the sum of its provisions, so opposed provisions canceled out. In Florida (seed 8) a 1-point corporate tax cut had 71 Yeas (70 of 70 Republicans, 1 of 49 Democrats). Adding a 0.5-point income tax rise, which only 15 of 70 Republicans would back alone, raised it to 96: the sum looked moderate, and nobody was charged for the part they disliked.

## The rule
- Everything that used the sum still does. One reason is added to each vote (`split`, `splitValue` in `src/office.js`): support lost because the bill ties something to its opposite, overall (`mix`) and in each policy area (`cf`).
- It is zero when all provisions pull the same way, so single-topic bills are voted on exactly as before.
- `lean()` gives a direction and not a size, so each part counts by its size next to the biggest part. Without this a 0.1-point rider cost nearly as much as a 1-point one.
- It never adds support. The good a compromise does is still in the sum: a member no longer faces a bill far from their own position.
- The count explains itself (`splitNote`): it votes the bill again without each part and says how many members that part loses and what removing it would do overall. Shown on the drafting desk and on a bill in committee or on the calendar. A member whose main objection is the pairing names the part they dislike.

## Measured, same 28 careers before and after
Ohio, California, Texas and Pennsylvania (3 seeds, 16 quarters), Ohio and Florida (8 seeds, 12 quarters). Tool: `tools/qa/mixed-bills-measure.js`.

| | Before | After |
|---|---|---|
| Floor passage, one provision | 92.8% (840/905) | 91.6% (916/1000) |
| Floor passage, several, same way | 83.1% (354/426) | 81.3% (305/375) |
| Floor passage, opposing provisions | 90.2% (129/143) | 64.0% (48/75) |
| State House, D / R control | 87.7% / 91.2% | 88.4% / 89.9% |
| State Senate, D / R control | 85.7% / 96.2% | 83.5% / 92.7% |
| U.S. House, D control | 87.1% | 82.5% |
| U.S. Senate, D control | 90.9% | 89.8% |
| Player's bills on the floor | 51 of 51 | 50 of 52 |
| State bills that became law | 26.0% (145/558) | 26.2% (150/573) |
| Federal bills that became law | 20.6% (129/625) | 16.6% (106/640) |
| Party unity | 90.0% | 89.6% |

Careers diverge after the first changed vote, so differences of a point or two on clean bills are knock-on effects and chance; the votes on a given clean bill are identical.

Pairs tried in 6 states, 2 seeds each (average Yeas, Democrats and Republicans):

| Pair | Each part alone | Together, before | Together, after | Majority, before and after |
|---|---|---|---|---|
| $1 wage rise + 0.5-point corporate tax cut | 98% and 27%; 32% and 97% | 94% and 93% | 84% and 87% | 8 and 8 of 8 |
| $20M for schools + 0.1-point sales tax cut | 99% and 29%; 34% and 98% | 97% and 90% | 88% and 78% | 12 and 12 of 12 |
| 1-point corporate tax cut + 0.5-point sales tax rise | 19% and 96%; 95% and 11% | 74% and 90% | 41% and 57% | 8 and 3 of 8 |

All 36 suggested first bills in those careers have the same Yeas as before.

## Real figures (opened 2026-12-28)
Brookings, Vital Statistics on Congress:
- Bills becoming law. [Table 6-4](https://www.brookings.edu/wp-content/uploads/2026/04/6-4.csv) (public bills enacted) over [6-1](https://www.brookings.edu/wp-content/uploads/2026/04/6-1.csv) and [6-2](https://www.brookings.edu/wp-content/uploads/2026/04/6-2.csv) (introduced in the House and Senate): 118th Congress, 274 of 16,554 (1.7%); 117th, 362 of 15,234 (2.4%); 106th, 580 of 9,158 (6.3%), the highest since 1997. The House passed 7.2% to 16.5% of the bills introduced there.
- [Table 8-4](https://www.brookings.edu/wp-content/uploads/2024/11/8-4-Full.pdf), party unity, 1993 to 2022: 81% to 99% by chamber and party. The game's 89.6% is inside it (`tests/mixed-bills.test.js` checks the range).

## Deliberate simplifications
- The game's 16.6% is far above the real 2% to 6%, and this change moves it closer. It is meant to stay higher: Congress files thousands of bills that nobody expects to move, and the game files only bills with a sponsor who works them.
- No source was found that measures how much a member discounts a bill for a part they oppose. The weights (0.6 overall, 1 in a policy area) are a design choice, set before measuring and not tuned since (the size rule above was added after checking small riders): a trade in which each side gets something should pass, and an unrelated opposite should not add votes.
- The executive's decision to sign and the budget cost still use the whole bill.

## A sponsor supports the bill they filed
In 6 of 144 sampled bills the sponsor's own vote came out against the bill they had filed (reported from the presidency work: Family Support Act and Health Access Act, Republican sponsors). `own` in `V()` now holds a sponsor at Yea while the text is the one they filed. After an amendment or a cloture deal, or when a changed version is being weighed, the ordinary reasons decide.
