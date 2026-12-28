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

| 16 careers, 160 elections (`candidate-qa/house-control.cjs`) | Before (8 careers) | After | Real |
|---|---|---|---|
| Control changes | 1 in 80 elections | 65 in 160 (41%) | 6 in 17 since 1994 (35%), 9 in 40 since 1948 (22%) |
| Democrats hold the House | 77 of 80 | 95 of 160 | 27 of 40 since 1948; 5 of 17 since 1994 |
| Democratic seats | 212 to 296 | 190 to 254 | 188 to 295 since 1946 |
| Average change in seats, one election to the next | not measured | 17 | 21 |

## Simplifications and limits
- Half (`HDSHIFT`), 1 point of national swing (`USSWING`) and the 5-point limit (`USCAP`) are our own figures, chosen to match the table above.
- District numbers and places stay fictional: a state has the real set of leans, not the real District 4.
- In the first election Democrats lose 30 seats on average, more than parties have usually lost two years after a wave.
- State legislatures keep their old spread and have no national swing; no source for all their districts has been opened.
- Districts added after the 2030 census still use the old spread.
