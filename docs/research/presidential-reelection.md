# How often a sitting President wins again

Checked 2026-12-28. Question: well-played sitting Presidents won 31 to 34 of 36 races in the game. Is that right, and what causes it?

## The real record
- Since 1900, 21 sitting Presidents were on the November ballot. 15 won (1900, 1904, 1916, 1924, 1936, 1940, 1944, 1948, 1956, 1964, 1972, 1984, 1996, 2004, 2012) and 6 lost (1912, 1932, 1976, 1980, 1992, 2020): 71%. [Popular vote by election](https://en.wikipedia.org/wiki/List_of_United_States_presidential_elections_by_popular_vote_margin), [Presidents who did not win again](https://en.wikipedia.org/wiki/List_of_presidents_of_the_United_States_who_did_not_win_reelection), both opened through a page reader.
- Their share of the two-party vote since 1948 averaged 53.2%, from 44.7% (1980) to 61.8% (1972). Worked out from the first page.
- Job approval in June of the election year, 1948 to 2012: 32% to 74%, average 51%, standard deviation 13. The last reading before the election, where there is one: 34% to 68%. The two below 40% (1980, 1992) lost. [Gallup](https://news.gallup.com/poll/311825/presidential-job-approval-related-reelection-historically.aspx), opened.
- Statistical forecasts give about 0.11 points of vote for each point of NET approval, so about 0.22 for each point of approval, besides a separate effect of growth, and 2.5 to 5 points for a first-term President (Abramowitz, as quoted in search results; his papers were not opened). The game uses 0.3 (`APPRW`) and 2.5.

## What drove the game's figure (36 careers, average points for the player)
| Part of the vote | Points | Changes between careers |
|---|---|---|
| Holding the office | +2.5 | never |
| Views close to the voters' | +2.2 | 0.7 to 4.0 |
| The economy | +1.1 | -3.5 to 4.5 |
| Job approval | 0.0 | **-0.9 to 0.9** |
| Recognition | 0 | both candidates are known to everyone |

Recognition was not the cause, and the plans add about 3 points over doing nothing. The fault was approval: it stayed between 44% and 56% whatever happened, so nothing could cost a President the race. Answering every card at random gave the same narrow range.

## What changed
Everything that moves approval moves a sitting President's 3.5 times as far (`PRESW`, office.js). Nothing is added to or taken from the average: with no news a President stands at 50%.

| 72 new careers after the change | Result | Real |
|---|---|---|
| Approval on election day | 20% to 69% | 32% to 74% |
| Won again, well played | 51 of 72 (71%) | 15 of 21 (71%) |
| Won again, doing nothing | 37 of 72 (51%) | |
| Average share, well played | 53.8% | 53.2% |

## Simplifications
- 3.5 is chosen to match the spread of real approval. It is not a figure from a study.
- A President who does nothing is refused the nomination in 16 of 72 careers. No sitting President who sought it has been since 1884; in practice the weak ones (1952, 1968) stepped aside.
- No honeymoon and no steady decline over the term.
- A floor: under 35% each further loss counts for less, and approval never goes below 20% (`apprLow`, office.js). Gallup's lowest reading for any President is 22%, Truman, 9 to 14 February 1952: [Gallup, "Update on Gallup's Lowest Presidential Job Approval Rating"](https://news.gallup.com/poll/23302/Update-Gallups-Lowest-Presidential-Job-Approval-Rating.aspx), opened 2026-12-28. 35 and the way losses shrink are our own choice. Governors have no such floor; no source for them has been opened.
