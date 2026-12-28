# House districts: how lopsided, and how often the House changes hands

Read 2026-12-28. New careers only (`G.hd`); careers already begun keep their districts and their elections.

## Sources opened
- Wikipedia, [Cook Partisan Voting Index](https://en.wikipedia.org/wiki/Cook_Partisan_Voting_Index), raw page, read 2026-12-28: the 2026 index of the Cook Political Report for all 435 districts. Check against the page's own text: 224 lean Republican, 204 Democratic, 7 even, median R+2. The table in the game (`PVIH`, congress.js) gives the same.
- Wikipedia, [Party divisions of United States Congresses](https://en.wikipedia.org/wiki/Party_divisions_of_United_States_Congresses), raw page, read 2026-12-28.

## Findings
- The index is a difference in vote SHARE from the nation, so a district's usual winning margin is about twice the index: D+24 is about 48 points.
- 34 districts are won by more than 50 points and 16 by more than 60. The game had about 81 and 48. North Carolina's most lopsided district is D+24, about 48 points; the game had up to 71.
- Control of the House changed in 9 of the 40 elections from 1948 to 2026 (1948, 1952, 1954, 1994, 2006, 2010, 2018, 2022, 2026), and in 6 of the 17 since 1994. The number of Democratic seats moved by 21 on average, and by 74 at most.

## What changed
- `hdReal`: a new career's districts take their state's real leans, by rank. Democrats won 260 seats in 2026 with only 204 districts leaning their way, so their winners ran ahead of the presidential vote. Half of that (`HDSHIFT`) counts as the district's own lean; the most lopsided districts keep the real figure. The 260 to 175 opening, state by state, is unchanged.
- `congTide`: elections to Congress between other politicians now feel the midterm penalty the player's race already had, and a national swing fixed by the career and the year. With the economy it levels off near 5 points of the vote.

- `ownPts` (term "Personal following"): the other half of what the 2026 winners ran ahead of the index by is their own. It is worth at most about 5 points of the vote, counts only for that member in that seat, and ends when the member leaves. Without it the first House election cost Democrats 30 seats on average and never went the other way (32 of 32 careers), because members elected in a very good year were judged at once on their districts alone.

| `candidate-qa/house-control.cjs` | At first (8 careers, 80 elections) | Now (24 careers, 240 elections) | Real |
|---|---|---|---|
| Control changes | 1 (1%) | 66 (28%) | 6 in 17 since 1994 (35%), 9 in 40 since 1948 (22%) |
| Democrats hold the House | 77 of 80 | 175 of 240 | 27 of 40 since 1948; 5 of 17 since 1994 |
| Democratic seats | 212 to 296 | 196 to 264 | 188 to 295 since 1946 |
| Average change in seats, one election to the next | not measured | 13 | 21 |
| First election after a big win | not measured | 17 lost on average, from 33 lost to 2 gained (32 careers) | 12 lost on average, from 47 lost to 24 gained |

The last row, real side: the eleven elections from 1948 to 2024 that followed a gain of 25 seats or more, as the winning party's next change: 1950 -28, 1960 -18, 1966 -47, 1968 +5, 1976 +1, 1982 -26, 1984 -16, 1996 -4, 2008 +24, 2012 -8, 2020 -13. Source: Office of the Historian, U.S. House, [Party Divisions of the House](https://history.house.gov/Institution/Party-Divisions/Party-Divisions/), opened 2026-12-28 (initial election results).

## Simplifications and limits
- Half (`HDSHIFT`), 1 point of national swing (`USSWING`) and the 5-point limit (`USCAP`) are our own figures, chosen to match the table above.
- District numbers and places stay fictional: a state has the real set of leans, not the real District 4.
- Democrats lose seats in the first election in nearly every new career (30 of 32), about as many as parties usually lose after a very good year. The seats move a little less from one election to the next than the real ones do.
- Giving half to the district and half to the member is our own split; no source for it has been opened.
- State legislatures keep their old spread and have no national swing; no source for all their districts has been opened.
- Districts added after the 2030 census still use the old spread.
