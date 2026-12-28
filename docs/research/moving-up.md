# Moving up from the state legislature (opened 2026-12-28)

## Sources
- **Sitting members rarely lose.** Brookings, Vital Statistics on Congress, [table 2-7](https://www.brookings.edu/wp-content/uploads/2024/11/2-7-Full.pdf): from 2012 to 2022, 2,328 House members sought another term; 49 (2.1%) lost the primary and 100 (4.3%) lost in November. [Table 2-8](https://www.brookings.edu/wp-content/uploads/2024/11/2-8-Full.pdf): 18 of 172 senators (10.5%) lost in November.
- **How often a seat is open.** Same tables, 2012 to 2022: 258 of 2,610 House seats (9.9%) and 36 of 208 Senate contests (17%).
- **Open seats mostly stay with their party.** [Table 2-5](https://www.brookings.edu/wp-content/uploads/2024/11/2-5-Full.pdf): in 2022, 10 open House seats changed party, out of 49.
- **Where a House member must live.** The state, not the district: [Constitution Annotated, Article I, section 2, clause 2](https://law.cornell.edu/constitution-conan/article-1/section-2/clause-2/overview-of-house-qualifications-clause). In 1807 the House seated William McCreery although Maryland law asked for residence in the district: [Hinds' Precedents, vol. 1, section 414](https://www.govinfo.gov/content/pkg/GPO-HPREC-HINDS-V1/html/GPO-HPREC-HINDS-V1-14.htm).
- **Front-runners for a presidential nomination.** [Pew Research Center, 14 Feb 2007](https://www.pewresearch.org/politics/2007/02/14/how-reliable-are-the-early-presidential-polls/): early leaders won 6 of 7 open Republican and 4 of 8 open Democratic contests, 10 of 15 in all (67%).

- **Local roots.** In about 5,000 state legislative races, members with deep local roots gained about three more points against a challenger than members with none: Hunt and Rouse, State Politics & Policy Quarterly, 2023, [abstract](https://drum.lib.umd.edu/items/af3c1565-d243-4d79-a227-70dcabd6167e). No figure for U.S. House candidates could be opened, so our 2.5 points is an estimate near this one.
- **How a district votes.** [Cook Partisan Voting Index, 2026 table on Wikipedia](https://en.wikipedia.org/wiki/Cook_Partisan_Voting_Index): a score of D+24 means 24 points more of the two-party vote than the nation, so a margin of about 48. North Carolina runs from R+10 to D+24.

### Our own estimate
- How often a governor comes straight from the state legislature. About half of governors have served in one at some time ([State Legislatures magazine, January 2016](https://law-journals-books.vlex.com/vid/experience-preferred-legislative-experience-637040389)), but no page we could open says how many moved up directly. The rate in the table below is a judgment: rare against a sitting governor, possible when nobody is.

## Rules in the game
- The player picks any House district in the home state (`houseDistricts`, `hdPick`); the default is the one they live in (`homeHD`). Away from home: half the recognition (`AWAYNID`), 2.5 points in November (`AWAYPTS`) and a primary penalty (`AWAYPRIM`).
- Seats in the player's state open at the real rates (`LEAVEB`). Leaving members say so in the spring of the year before (`openNotice`) and then do leave (`m.rt`).
- An open House seat draws two rivals into the player's primary. Sitting members of Congress hold on harder in a primary (`CONHOLD`).
- Each further law adds less (`recLaws`). Rivals for governor and President run on records too (`recTerm`), up to five people run in the player's presidential primary, and a presidential nominee campaigns on the road in the fall.
- The party's checklist weighs less for governor (`STDK`).

## Simplifications and judgments
- The game has no map of districts, so "where you live" is the House district whose lean is closest to the player's own seat, and every other district costs the same.
- The sizes of the away-from-home costs, the rivals' records and the harder hold are judgments, set to reach the odds below. The 2.5 points sit just under the study above.
- A lean in the game (D+50) is the usual two-party margin, not a Cook score; the screen says so in words. The game's House districts are more lopsided than real ones: scaled to 435 seats, about 81 have a margin above 50 and 48 above 60, against about 40 and 18 in the Cook table (counted from the page by a reading tool, so approximate). Not changed, because it would alter running careers.
- Real presidential fields are often larger than five.
- Open seats elsewhere in the country still come at the older, lower rate (about 5% a cycle), because the player never runs there.

## Target for the presidency
An early front-runner is nominated about two times in three (Pew) and a November race between two parties is close to even, so about one in three for the best-prepared candidate.

## Measured odds
48 careers per row. "Before" is 6254cb78. "Well played" is a script that spends its time about as well as the rules allow, so a person will usually do worse.

| Race | Before | After |
|---|---|---|
| President, governor with no laws, well played | 9 nominated, 7 won | 2 nominated, 1 won |
| President, three laws | 37 nominated, 26 won | 26 nominated, 15 won |
| President, six laws | 46 nominated, 33 won | 29 nominated, 18 won |
| President, six laws, always pressing the first plan (36 careers) | 27 nominated, 14 won | 11 nominated, 4 won |
| President, six laws, doing nothing | not run | 0 won |

State representative with eight years, money, four laws, nine allies and 40% recognition:

| Race | Result after |
|---|---|
| U.S. House, sitting member of own party | 2 of 21 (before, on a5337977 with a simpler script: 27 of 46) |
| U.S. House, open seat at home | 3 of 4 |
| U.S. House, open seat elsewhere in the state | 8 of 23 |
| U.S. House, waits up to six years for an open seat | 14 of 48 won; 15 never saw one worth running for |
| U.S. Senate, next election whatever the state | 2 of 48 (before 4 of 48, same caveat) |
| Governor, next election | 11 of 48 (before 7 of 48); 10 of the 11 with no governor running |
| Governor with five laws and no allies | 4 of 48 (before 3 of 48) |

The same state representative with no laws or allies won the House 2 times in 48 before.

Comebacks after losing a State House seat, at the next election:

| District | Before | After |
|---|---|---|
| Close, well played | 4 of 21 | 5 of 22 |
| Close, only filing | 1 of 22 | 3 of 21 |
| Leans to the other party, either way | 0 of 92 | 0 of 94 |

Re-election of a sitting President, 97% known, approval near 50% (36 careers): doing nothing 19, well played 34. Since corrected: see presidential-reelection.md.
