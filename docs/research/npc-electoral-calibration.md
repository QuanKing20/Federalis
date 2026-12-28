# NPC chamber elections: incumbent turnover (calibration note)

**Status:** verified against the sources below; simplifications listed.

## Question
Do autonomous incumbents lose, retire and leave at believable rates, so that chambers renew themselves and a player's rivals and successors come from a living pool?

## Sources
- Ballotpedia, [Incumbents defeated in state legislative elections, 2022](https://ballotpedia.org/Incumbents_defeated_in_state_legislative_elections,_2022): 229 incumbents (4.7% of those who filed) lost primaries and 179 (3.9% of those running) lost general elections; 2022 was the lowest general-election rate since 2010.
- OpenSecrets via Ballotpedia, [94% of incumbents won re-election in 2022](https://news.ballotpedia.org/?p=26422): U.S. House incumbents retained 94% of races (primaries included); the rate has never fallen below 85% and peaked at 98% (2004) and 97% (2016).
- Ballotpedia, [Annual Congressional Competitiveness Report, 2022](https://ballotpedia.org/Annual_Congressional_Competitiveness_Report,_2022): 14.3% of members did not file for re-election in 2022 (11.8% in 2018, 9.6% in 2020).
- Congressional Research Service, R47470: average tenure about 8.5 years in the House and 11.2 years in the Senate.

## Findings (baseline before this change, `LOCAL_NZ = 1.6`)
| Measure (120 quarters, 8 states, matched seeds) | Game before | Game after (3.0) | Real |
|---|---|---|---|
| State House incumbents defeated in general elections | 1.8% | 3.3% | 3.9% (2022) |
| U.S. House incumbents defeated in general elections | 1.6% | 3.4% | about 2–4% (6% with primaries) |
| Mean tenure as the game stored it then, which was wrong (replaced by "Correction: years of service (2026-12-28)" below), after 30 simulated years: State House / State Senate / U.S. House / U.S. Senate | 8.3 / 10.4 / 10.4 / 9.7 y | 9.0 / 10.0 / 10.4 / 9.5 y | n/a / n/a / 8.5 / 11.2 y |

The local candidate factor in `vs()` (scandal, a strong challenger, a local issue) had a standard deviation of 1.6 points of vote share against a partisan-lean term of up to ±15, so a seated incumbent almost never lost unless the district lean flipped. Tenure was already near the real figures because retirements and promotions (`mind.js`) carry most turnover, so only the defeat rate is recalibrated; tenure stays where it was (differences between the two columns are within the spread between seeds).

## Change
`LOCAL_NZ = 3.0` in `src/politics.js`. It applies only to NPC-versus-NPC chamber races (`campaign.js chamberRace`); the player's contests carry their own hidden term (`contest.js C.hid.nz`) and are unchanged. `gs()` still draws six `rnd()` values, so every other stream is unchanged.

## Documented simplifications
- Primary defeats and retirements are modeled separately (`mind.js`, `contest.js`); this note calibrates general-election losses only. The real combined House loss rate (6%) is still above the simulated total.
- U.S. Senate tenure (9.5 y) is below the real 11.2 y both before (9.7) and after; not changed here.

## Verification
`tests/npc-turnover.test.js` measures the pooled State House and U.S. House incumbent defeat rate over three seeds and 64 quarters and requires 2.5–6.5% (the old setting measures 1.75% and fails).

## Correction: years of service (2026-12-28)

Until this date every re-election added two years to a member's service, although a Senate term is six. A senator who had served 24 years was shown with about eight, and retired as rarely as a newcomer. The tenure columns above used that count, so they are wrong for the U.S. Senate and too low for state senates with four-year terms. Years are now counted as they pass (`servTick`, campaign.js).

Time actually served in the chamber, 18 worlds after 25 years:

| | Before | Kinds leave for their own reasons | And years counted as they pass | Real (CRS R47470) |
|---|---|---|---|---|
| U.S. House | 9.5 | 8.9 | 8.4 | 8.5 |
| U.S. Senate | 18.5 | 17.9 | 13.1 | 11.2 |
| House members not running, per cycle | 10.4% | 11.4% | 13.3% | 9.6% to 14.3% (2018 to 2022) |

The Senate average is still about two years high.

### Who leaves at each election, against the published counts

Both tables below were opened on 2026-12-28. Brookings, Vital Statistics on Congress: [table 2-7, House](https://www.brookings.edu/wp-content/uploads/2022/11/2-7-Full.pdf) (retired, excluding deaths and resignations) and [table 2-8, Senate](https://www.brookings.edu/wp-content/uploads/2022/11/2-8-Full.pdf) (retired, including deaths and resignations). State legislatures: Ballotpedia, [open seats, 2010 to 2024](https://news.ballotpedia.org/2024/05/01/early-filing-deadlines-show-fewer-state-legislative-incumbents-retiring-than-in-previous-years/).

120 idle careers of 40 quarters on each version (seeds 2000 to 2119, ten states, both player parties), share of the seats up that the incumbent left:

| Per election | Before | After | Real |
|---|---|---|---|
| U.S. House | 6.6% | 9.6% | 8.9% (1990 to 2020), range 6.2% to 14.9% |
| U.S. Senate | 6.1% | 12.8% | 20.0% (1990 to 2020), 18.7% (2000 to 2020), range 8.6% to 38.2% |
| State House | 9.4% | 13.3% | 18.8% (2010 to 2024), range 14.6% to 23.8% |

The game's counts include deaths in office and, where a state has them, term limits. State and Senate rates are still below the real averages. The 13.3% for the House in the table above is from 25-year worlds, where members are older on average than in the first ten years.

The change does not move which party wins. Same careers, Democratic share, before and after, with the standard error of each mean: presidency 12.6 and 11.1 quarters of 40 (1.1 each), home governor 21.1 and 23.1 (1.5 each), U.S. House 59.1% and 58.8% (0.2), U.S. Senate 53.4% and 53.2% (0.2), State House 60.4% and 60.4% (1.2). No difference is larger than 1.2 times its own error.
