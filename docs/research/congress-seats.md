# Opening seats of Congress

Status: sources read 2026-12-27. Verified against the page text, not from memory.

## Rule
The game opens in January 2027. Congress then is the 120th, elected on 3 November 2026 and seated on 3 January 2027.

## Source
Wikipedia, "120th United States Congress", sections "Party summary" and "Members" (https://en.wikipedia.org/wiki/120th_United_States_Congress, read 2026-12-27, raw wikitext). The page cites the AP report of 24 November 2026 that Democrats clinched at least 259 House seats (https://apnews.com/article/democrats-house-majority-election-2026-congress-07b3ccbe60db7c1d3d3f3087d8fca721). The House total of 260 comes from the page's party table.

## Findings
- House: 260 Democrats, 175 Republicans, 0 vacancies (435). State by state, for example CA 48-4, TX 14-24, FL 8-20, OH 8-7, NY 20-6, PA 11-6.
- Senate: 54 Democrats, 2 independents (Sanders, VT; King, ME; both caucus with the Democrats), 44 Republicans.
- The Democratic-Farmer-Labor Party (Minnesota) is the state's Democratic party and is counted as D.
- Before this change the game built each chamber from district lean with noise, so a new game showed about 220-215 Republican in the House and 60-40 Republican in the Senate, which is not the real Congress.

## Implementation
`FEDH` (House delegation per state, [D, R]) and `FEDS` (party of each state's two senators in `SENCL` order) in `src/congress.js`. `initInst` uses them when the game is a real-start game (`G.rl`) and the 50 states and the apportionment match. Since 2026-12-28 the districts of a new career have the real spread of leans and the parties are seated in order of lean (house-districts.md). Before that `legShift`/`legParties` made exactly the real number lean Democratic, which kept the House Democratic after 77 of 80 later elections. A senator whose party differs from the state's lean gets a small lean of their own party's side.
Saves already in progress keep their people and are not rebuilt.

## Simplifications
- The game has two parties: the two independent senators are seated as Democrats.
- Klobuchar (MN, elected governor) leaves on 4 January 2027 and Blackburn (TN) is expected to leave for the governorship; the page names same-party successors, so those seats count as held by that party. Morrison's House seat in MN-3 is counted Democratic although it is vacant after 4 January 2027.
- Names and districts are fictional; only party counts per state are real.

Test: `tests/congress-seats.test.js`.
