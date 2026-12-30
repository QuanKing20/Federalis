# Defending a seat

Read 2026-12-29.

| Source (opened) | Finding used |
|---|---|
| Yogesh Uppal, *Estimation of the Incumbency Effects in the US State Legislatures: A Quasi-Experimental Approach* (2008), <https://mpra.ub.uni-muenchen.de/8575> (abstract page; the full text was not readable by our tools) | 45 states, 1968 to 1989, very close elections: incumbents are about 30 percentage points more likely to win the next election and get about 5.3 points more of the vote than challengers. |
| Ballotpedia, *94% of incumbent state legislators won re-election* (Jan 27, 2025), <https://news.ballotpedia.org/2025/01/27/the-year-of-the-incumbent-94-of-incumbent-state-legislators-won-re-election> | 2024: 303 of 4,853 lost (6.2%); 134 of 4,678 (2.9%) in general elections. Most of those seats are not close. |

## What was wrong

`vs()` already gives the holder of a seat 2.5 points, and takes nothing from the measured 5.3-point gap between winning and
losing the last race. But the "Experience" line, meant for newcomers, also took up to 2 points from a player who was
defending their own seat (1.5 points in the first reelection), while the challenger, who had never held office, paid nothing.
The two nearly cancelled. A first-term member in an evenly split district won again in 20 of 40 careers when played actively.

## What changed

`holdExp` (`contest.js`): someone defending the office they hold is never marked down for a short record; long service still
adds. The presidential race keeps its own rule (`expLine`), which was set on purpose.

An even seat should be won again about 65% of the time (50 plus half of the 30-point gap). Measured over seeds 500 to 539 in
ten states, first reelection to the State House, evenly split district:

| How it is played | Before | After |
|---|---|---|
| `statesman`: works and campaigns | 20 of 40 | 27 of 40 (68%) |
| `legislator`: files bills, raises money, never campaigns | 12 of 40 | 21 of 40 |
| `networker`: relationships only | 13 of 40 | 21 of 40 |
| `idle`: does nothing at all | 7 of 40 | 12 of 40 |

Same play, safe seat: 20 of 20. Seat that leans to the other party: 5 of 20.

Measured again 2026-12-30 over 80 careers (seeds 500 to 579). The `statesman` script had stopped campaigning in earnest: it counted refused ads as moves, met no voters and never prepared for a debate, and won again in 43 of 80 (54%). With a volunteer drive, meetings and debate preparation, still without paid ads, it won 48 of 80 (60%), within chance of the 65% aimed at. The rule was not changed.

## Simplifications

- One number for all states and chambers; real advantages differ with staff, pay and term length.
- The study is old and later work often finds a smaller advantage in Congress, so the 2.5 points were not raised.

## How well a sitting member is known (2026-12-30)
The fault: the game gave every other sitting member a 32-point head start in name recognition, and the player none. A player defending a seat began at 8% known, behind challengers at 14 to 21%.

What was opened (2026-12-30): Siena Research Institute polls of likely voters in single New York State Senate districts, about 400 to 450 people each. "Known" here is favorable plus unfavorable, the share with an opinion; first poll of each race.
- September 11-17, 2008 (https://scri.siena.edu/wp-content/uploads/2018/08/092408_September_SNY_Senate_Poll_Release.pdf). Sitting senators: Trunzo 73, Craig Johnson 53, Maltese 64, Darrel Aubertine 79, Robach 81. Their challengers: 62, 25, 58, 49, 61. Johnson and Aubertine were "the two newest senators", both recently elected in hard-fought special elections.
- September 30 to October 5, 2008 (https://sri.siena.edu/wp-content/uploads/2018/08/October_8_2008_SNY_Senate_Poll_Release.pdf). Sitting senators: Oppenheimer 76, Alesi 72, Stachowski 53, Volker 81. Challengers: 40, 24, 78 (Delano, already a public figure), 42.
- So nine sitting senators averaged 70% known and nine challengers 49%, five or six weeks before the vote. Seven of the nine senators led their race, one was tied and one trailed.
- Kansas, 10th Senate District, August 9-21, 2016, 500 voters (https://www2.ljworld.com/weblogs/capitol-report/2016/aug/23/poll-depicts-disengaged-voters-in-one-se/): Senator Pilcher-Cook 63 known, challenger Hiatt 21. A poll paid for by the challenger.
- Naming a legislator unprompted is much rarer: fewer than 20% could (Johns Hopkins survey of 1,500, December 2018, https://conduitstreet.mdcounties.org/2018/12/14/hopkins-study-shows-how-little-your-residents-know-about-state-government/). The game measures "has heard of you", not "can name you".

The rule (`seatKnown`, `ownKnown` in contest.js): a sitting state or U.S. House member starts a re-election at 42 points, plus 1.5 per year and 16 per step up the ladder, plus up to 10 of chance for others and 5 for the player. A first-term member stands at 47%, near the lowest real figure (53%), because the race opens up to two years before the vote and a House district gets less coverage than a State Senate race. What holding the seat adds stays in the district: a run for another office starts from the old, lower figure (`G.me.nid`, `pwNidFor`).

Measured on 160 careers (seeds 500-579 and 600-679, even districts, first re-election): with a real campaign 108 wins (68%), before 102 (64%); goal about 65%. With no campaign at all 68 wins (43%), before 54 (34%).

Simplifications: New York senators have large districts and staffs, and no independent poll of a state House district was found, so the lower chamber's figure is an estimate.

## A district remembers its former member (2026-12-30)
The fault, seen by playing: a first-term Texas member known to 47% of the district lost, and one quarter later the game said 9% knew the name.

Opened 2026-12-30: https://www.inquirer.com/philly/news/local/20130821_Voters_remember_Margolies__poll_shows.html. Marjorie Margolies lost a U.S. House seat in 1994. In August 2013, "62 percent of likely 2014 Democratic primary voters in the district recognized Margolies" (422 registered Democrats, Global Strategy Group, paid for by the candidate). The pollster: "Many times when I've worked with former members of Congress, their name ID tends to go down over time."

The rule (`homeKeep`, `homeKnown` in contest.js): what the district knew on the last day in office fades by 2% a quarter, about half in eight and a half years. It counts only in the same district (or for the state legislative seat inside it), not in a special election elsewhere, another U.S. House district, another state or a statewide race. Work at home while out of office adds to it.

Simplifications: the speed is an estimate, faster than the one real case found (62% after 19 years, among voters of the former member's own party, for a well-known person). Computer rivals who once held a seat do not get the same memory. Being known is not being liked: the record and the defeat still count separately.
