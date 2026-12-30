# How fast a bill becomes law, and what ends it (2026-12-30)

**Problem found by measuring.** A bill moved one stage a quarter and needed at least six quarters to become law. So 69 of 77 federal laws and 60 of 71 state laws (six idle careers of eight years) passed in a later legislature than the one that filed them, which no American legislature allows.

## Sources opened 2026-12-30
- **Time to law.** legislate.dev, [118th Congress](https://legislate.dev/congress/118): median 339 days from introduction to enactment for the 274 bills that became law (range 0 to 727 days). A third-party site working from Congress.gov data. Its pages for other terms, read only as a search summary, give 134 to 300 days for the 110th to 117th.
- **First year and second year.** Senate résumés of congressional activity ([116-1](https://www.senate.gov/reference/resources/pdf/Resumes/116_1.pdf), [116-2](https://www.senate.gov/reference/resources/pdf/Resumes/116_2.pdf), [117-1](https://www.senate.gov/reference/resources/pdf/Resumes/117_1.pdf), [117-2](https://www.senate.gov/reference/resources/pdf/Resumes/117_2.pdf), [118-1](https://www.senate.gov/reference/resources/pdf/Resumes/118_1.pdf), [118-2](https://www.senate.gov/reference/resources/pdf/Resumes/118_2.pdf)):

| Congress | Measures introduced, year 1 / year 2 | Share in year 1 | Public bills enacted, year 1 / year 2 | Share in year 2 |
|---|---|---|---|---|
| 116th | 10,170 / 6,433 | 61% | 105 / 179 | 63% |
| 117th | 11,304 / 6,516 | 63% | 85 / 247 | 74% |
| 118th | 12,185 / 7,121 | 63% | 63 / 237 | 79% |

- **The rush at the end.** Pew Research Center: 151 of the 344 laws of the 116th Congress (44%) and 168 of the 274 of the 118th (61%) came after the election ([2021](https://www.pewresearch.org/short-reads/2021/01/21/a-look-back-at-the-116th-congress-and-its-final-lame-duck-days/), and its October 2026 update).

## The rule in the game (`congress.js`)
1. A bill the committee reports goes to the floor the same quarter if the leader wants it and there is floor time left (`procSame`). An executive who is not the player acts as soon as a bill arrives.
2. Members file 10 of 16 bills in the first year of a two-year legislature (`FILEN`, 62.5%).
3. In the last quarter a bill that one chamber has passed can clear all its remaining stages at once (`lastQ`).
4. When a two-year legislature ends, every bill that is not on the executive's desk dies (`sessOver`), and the record says where it stood.
5. The player's own bill: markup on the day of the hearing when 60% of the committee is in favor and the player has pressed it; a safe count in the second chamber is voted on at once; an executive who would sign does so on arrival. A likely veto still leaves a quarter to change the executive's mind, and a close vote is still announced a quarter ahead.

## Measured after the change
Six idle careers of eight years: federal laws 64 (77 before), state laws 47 (71). Median time 3 to 4 quarters. No federal law and no law of a two-year legislature came from an earlier one. 80% of federal laws came in the second year. A careful scripted player filed 75 bills and passed 51 (68%); before, 51 and 35 (69%).

## Simplifications, with the reason
- One-year sessions are four quarters. At this pace they would kill nearly everything, so there a bill that has been heard still carries on; one that was never heard dies as before.
- Real one-year sessions last a few months; the game has no shorter step than a quarter.
- The share filed in year 1 is a figure for Congress, used for two-year state legislatures too. No state figure was found.
- 80% of federal laws in the second year is one point above the highest of the three terms.
- Bills on the executive's desk when a legislature ends are still signed or vetoed in the following quarter.
