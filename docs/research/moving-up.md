# Moving up from the state legislature (opened 2026-12-28)

## Sources
- **Sitting members rarely lose.** Brookings, Vital Statistics on Congress, [table 2-7](https://www.brookings.edu/wp-content/uploads/2024/11/2-7-Full.pdf): from 2012 to 2022, 2,328 House members sought another term; 49 (2.1%) lost the primary and 100 (4.3%) lost in November. [Table 2-8](https://www.brookings.edu/wp-content/uploads/2024/11/2-8-Full.pdf): 18 of 172 senators (10.5%) lost in November.
- **How often a seat is open.** Same tables, 2012 to 2022: 258 of 2,610 House seats (9.9%) and 36 of 208 Senate contests (17%).
- **Open seats mostly stay with their party.** [Table 2-5](https://www.brookings.edu/wp-content/uploads/2024/11/2-5-Full.pdf): in 2022, 10 open House seats changed party, out of 49.
- **Where a House member must live.** The state, not the district: [Constitution Annotated, Article I, section 2, clause 2](https://law.cornell.edu/constitution-conan/article-1/section-2/clause-2/overview-of-house-qualifications-clause). In 1807 the House seated William McCreery although Maryland law asked for residence in the district: [Hinds' Precedents, vol. 1, section 414](https://www.govinfo.gov/content/pkg/GPO-HPREC-HINDS-V1/html/GPO-HPREC-HINDS-V1-14.htm).
- **Front-runners for a presidential nomination.** [Pew Research Center, 14 Feb 2007](https://www.pewresearch.org/politics/2007/02/14/how-reliable-are-the-early-presidential-polls/): early leaders won 6 of 7 open Republican and 4 of 8 open Democratic contests, 10 of 15 in all (67%).

- **Local roots.** In about 5,000 state legislative races, members with deep local roots gained about three more points against a challenger than members with none: Hunt and Rouse, State Politics & Policy Quarterly, 2023, [abstract](https://drum.lib.umd.edu/items/af3c1565-d243-4d79-a227-70dcabd6167e). No figure for U.S. House candidates could be opened, so our 2.5 points is an estimate near this one.
- **How a district votes.** [Cook Partisan Voting Index, 2026 table on Wikipedia](https://en.wikipedia.org/wiki/Cook_Partisan_Voting_Index): a score of D+24 means 24 points more of the two-party vote than the nation, so a margin of about 48. North Carolina runs from R+10 to D+24.

- **State legislators who run for the U.S. House.** Volden, Wiseman and co-author, [Legislative Effectiveness, Progressive Ambition, and Electoral Success](https://thelawmakers.org/wp-content/uploads/2025/06/Legislative-Effectiveness-Progressive-Ambition-and-Electoral-Success-paper-2.pdf), Table A1 and data note: of 1,191 sitting or former state legislators who ran, 52% won the primary and 26% the seat. Opened 2026-12-29.
- **The same, in one year.** [Ballotpedia, 14 Feb 2023](https://news.ballotpedia.org/2023/02/14/more-members-of-congress-and-state-legislators-sought-other-offices-in-2022-than-in-2020/): in 2022, 28 of 94 state legislators who ran for the U.S. House won, and 1 of 22 who ran for governor. Read by a page-reading tool, 2026-12-29.
- **Why House seats come open.** Wikipedia's lists for [2022](https://en.wikipedia.org/wiki/2022_United_States_House_of_Representatives_elections#Retirements) and [2024](https://en.wikipedia.org/wiki/2024_United_States_House_of_Representatives_elections#Retirements), source text opened 2026-12-29: 50 members left in 2022, 17 of them to seek another office, and 48 in 2024, 19 of them to seek another office. Both counts include non-voting delegates. So a little over a third leave to run for something else and the rest retire.
- **How long House members have served.** Congressional Research Service, [Membership of the 119th Congress, R48535](https://www.everycrsreport.com/reports/R48535.html): 8.6 years on average in January 2025, average age 57.9. Seen in a search summary of the report, 2026-12-29.

### Our own estimate
- A good state legislator's chance in an open House seat their party usually wins: roughly a third. This is our own rough calculation from the regression in Table 3 of the Volden paper, whose year effects are not printed. The authors do not give this figure.
- How often a governor comes straight from the state legislature. About half of governors have served in one at some time ([State Legislatures magazine, January 2016](https://law-journals-books.vlex.com/vid/experience-preferred-legislative-experience-637040389)), but no page we could open says how many moved up directly. The rate in the table below is a judgment: rare against a sitting governor, possible when nobody is.

## Rules in the game
- The player picks any House district in the home state (`houseDistricts`, `hdPick`); the default is the one they live in (`homeHD`). Away from home: half the recognition (`AWAYNID`), 2.5 points in November (`AWAYPTS`) and a primary penalty (`AWAYPRIM`).
- Seats in the player's state open at the real rates (`LEAVEB`). Leaving members say so in the spring of the year before (`openNotice`) and then do leave (`m.rt`).
- Without a pick the House race is the open seat that suits the player best (`bestOpen`): at home first, then the one whose voters are most like their own, never one leaning more than 5 points to the other party. With no such seat it is the home district. Someone who beat the player for the House keeps the race theirs (a rematch), and the player can still pick another.
- Before declaring and again before filing, `sitSay` says who is in the way, and says "Hard race" when it is a sitting member of the player's own party. Nothing is blocked.
- New careers open with House members who have served 3.5 years on average, not 8.6, so few were ready to leave and only about 5% of seats came open. The missing years now count toward leaving until the game's members have served them (`TENGAP`, `tenGap`). Only careers begun with the rule (`G.opn`).
- An open House seat draws two rivals into the player's primary. Sitting members of Congress hold on harder in a primary (`CONHOLD`).
- Each further law adds less (`recLaws`). Rivals for governor and President run on records too (`recTerm`), up to five people run in the player's presidential primary, and a presidential nominee campaigns on the road in the fall.
- The party's checklist weighs less for governor (`STDK`).

## Simplifications and judgments
- The game has no map of districts, so "where you live" is the House district whose lean is closest to the player's own seat, and every other district costs the same.
- The sizes of the away-from-home costs, the rivals' records and the harder hold are judgments, set to reach the odds below. The 2.5 points sit just under the study above.
- A lean in the game (D+50) is the usual two-party margin, not a Cook score; the screen says so in words. The game's House districts are more lopsided than real ones: scaled to 435 seats, about 81 have a margin above 50 and 48 above 60, against about 40 and 18 in the Cook table (counted from the page by a reading tool, so approximate). Not changed, because it would alter running careers.
- Real presidential fields are often larger than five.
- Open seats elsewhere in the country still come at the older, lower rate (about 5% a cycle), because the player never runs there.

- The years, ages and faces of the opening House are unchanged, so a member may leave after few shown years. Making them older would change who gets which painting.
- A leaving member's reason is not split into "retiring" and "running for another office" as in real life. The leaving rate covers both. Deaths in office are separate (`diesIn`), and resignations between elections are not modeled for the House.

- Any friendly colleague may be asked for an endorsement (`endTargets`), at most five in one race (the page says so, and how many friends are left out), those who would say yes first. The first two add 0.4 each and every further one half as much as the one before (`collV`), 1.15 in all: about 9 points for somebody at a third of a primary vote. The only figure we could open is for a state party's endorsement in California's June 2012 primary: about 10 points in a survey, and "even larger" in the real results, with no exact number (Masket, Kousser and McGhee, as told in [Washington Monthly, 8 Apr 2013](https://washingtonmonthly.com/2013/04/08/do-political-endorsements-work/), read by a page-reading tool 2026-12-29). That colleagues together are worth about one party's endorsement is a judgment. The weights of a governor (1.2) and a chamber leader (0.8), and the ceiling of 3 for everybody together, are older judgments and have no source.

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

Chances for a state legislator at the next House or governor election, measured 2026-12-29 before the change to open seats. "Middling" has two laws, four allies and is known to 25%; "strong" has four laws, nine allies and is known to 40%. Some seats were opened by hand to get enough of them.

| Race | Middling | Strong |
|---|---|---|
| Open House seat the party usually wins | 13 of 36 | 24 of 36 |
| The same, away from home | 5 of 33 | 15 of 33 |
| Open House seat either party can win | 13 of 36 | 21 of 36 |
| Sitting member of the player's own party | 0 of 29 | 4 of 63 |
| Sitting member of the other party, hostile ground | not run | 0 of 36 |
| Governor | 2 of 48 | 6 of 48 |

Which House race the game offered first, 36 careers and four elections each: a sitting member of the player's own party 140 times of 144. After the change, at the first election, 29 of 48, and an open seat 19 of 48. Taking whatever is offered now wins 5 of 48 (middling) and 16 of 48 (strong).
House seats that come open in new careers, first six elections, 4 careers: 9.7% (before about 5% at the first election).

How an open House primary is played decides it (2026-12-29, 24 careers with the same strong record, 10 or 11 of them offered an open seat): a player who only organizes and raises money lost 10 of 11; the same player who also buys ads at the end lost 8 of 10; one who asks for endorsements, meets voters, prepares and buys ads won 10 of 10. The odds were left alone. `primFore` now shows this before the player declares, with typical rivals standing in for those who do not exist until the player files; against the race really built in 40 test races (20 House, 16 Senate, 4 governor) it ran from 1 point low to 15 high, about 4 to 5 high on average, so the page shows a range from 10 points under it to 4 over. That covers 39 of the 40.

Asking friendly colleagues (2026-12-29, open House seats away from home, 36 careers a row, primaries won before and after): strong record 19 and 20; nine friends but no friends among the leaders 14 and 12; middling record 7 and 8. In the review careers, where nine colleagues are very close allies, 9 and 8 seats of 10. Before, each colleague was worth the full 0.4 with no end, but only while fewer than five officials filled the list.

## The announced decision is the real one (2026-12-30)
Found by playing out of office in Ohio: the card said the rival "is not on the ballot in 2032"; the rival ran and won. Cards read `willRun`, while election night drew a second, separate chance (`retirePr`). Now election night uses `willRun` for every member of the player's own state, fixed just before the election quarter (`leaveKeep`). For a state legislator `willRun` is the old election-night chance itself (`retirePr`), with the years served by election day. Measured over four careers of 17 years (3,124 state house seats): 8.8% leave against 8.7% by the old draw. Other states' members of Congress keep the drawn chance; no card speaks for them.

## Open: empty seats between elections
The game fills an empty state legislative seat by special election in every state. NCSL counts 25 states that do so; 23 appoint and a few mix the two (search result read 2026-12-30: https://www.ncsl.org/elections-and-campaigns/filling-legislative-vacancies; the page itself and Ballotpedia's table refuse automated reading). The state-by-state rule must be read from another source before the game changes. Players should not take the special election as fact in an appointing state.
