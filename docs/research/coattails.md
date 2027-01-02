# Coattails: how the vote for Congress follows the vote for President

Read 2026-12-30. Found by playing: a President won a second term by 23 points, and the same night their party lost 21 House seats and 3 Senate seats.

## Sources opened
- Brookings, Vital Statistics on Congress, [chapter 2, table 2-2](https://www.brookings.edu/wp-content/uploads/2026/04/Chapter-2-Full.pdf): each party's share of all House votes and seats, 1946 to 2024.
- Wikipedia, [presidential elections by popular vote margin](https://en.wikipedia.org/wiki/List_of_United_States_presidential_elections_by_popular_vote_margin): the winner's share and margin.
- American Presidency Project, [seats gained or lost by the President's party in presidential years](https://www.presidency.ucsb.edu/statistics/data/seats-congress-gained-or-lost-the-presidents-party-presidential-election-years), 1932 to 2024.

## Findings (20 presidential elections, 1948 to 2024; our own arithmetic on the first two tables)
- For each point of the two-party vote a Democratic nominee stands above 50%, Democrats' share of the House vote moves up 0.34 points from two years earlier (standard error 0.10, correlation 0.62), and their seats by 2.3 (standard error 0.9, correlation 0.52).
- Since 1992 alone the link is weaker and unsure: 0.20 points (standard error 0.41), 1.0 seats (1.9).
- Winning big does not guarantee seats: 1956 (won by 15 points, lost 2 seats), 1972 (won by 23, gained 12). No President who won by more than 10 points lost more than 2 House seats.

## What the game does
- `coatOf` (campaign.js): 0.34 points of the vote for Congress for each point the presidential vote stands from 50%, inside the limit on national swings (`USCAP`).
- To know that number, the race for President is counted before the races for Congress on election night. A nominee for President is not up for a seat in Congress the same night.

| 54 presidential elections of 2032, 2036 and 2040 in 18 idle careers | Before | Now | Real |
|---|---|---|---|
| Seats for each point of the presidential vote | 0.7 | 2.3 | 2.3 |
| Correlation | 0.28 | 0.69 | 0.52 |
| Average change in House seats from the election before | 11.6 | 13.0 | 15 |

## Simplifications
- One number for every district; real coattails differ by state.
- The House figure is used for the Senate too; no table of the Senate vote was opened.
- State legislatures do not follow the presidential vote.
- Some real nominees ran for both offices at once (state law allows it in places); in the game nobody does.
- Careers begun before the real House districts keep their old elections.
