# How big a state law is

**Found by playing (2026-12-30).** A Wisconsin governor was handed bills that raised the sales tax by 1.3 and 1.55 points and added 7% to the state's spending at one stroke. Every bill of a kind had one fixed size in dollars per resident, the same for a state as for Congress. Over six careers of six years, half of the tax and spending items in laws of other states moved 4.1% of the state's revenue or more, and one in ten 9.6%.

## What the source says
National Association of State Budget Officers, *Fiscal Survey of the States*, Fall 2025, [full report](https://higherlogicdownload.s3.amazonaws.com/NASBO/9d2d2db1-c943-4f1b-b750-0fca152d64c2/UploadedImages/Fiscal%20Survey/NASBO_Fall_2025_Fiscal_Survey_Full_Report_S.pdf), opened 2026-12-30.
- Page 12: 38 states changed taxes for fiscal 2026. A state's whole year of changes together came to between -5.8% and +4.6% of its general fund revenue; for all states together -0.2%.
- Table C: the largest year since 1979 was 2010, +$23.9 billion.
- Table 17 lists each change and Table 10 each state's general fund revenue. Divided by each other (243 changes with an amount for fiscal 2026, totals left out): the middle one is 0.03% of revenue, nine in ten are below 1.1%, the largest is Hawaii's income tax cut, 5.7%.
- Most are too small to be news. Of the 44 to 45 that move 0.4% or more, a quarter are below 0.8%, half below 1.3%, three quarters below 2.1% and nine in ten below 3.8%.

## In the game
`realSize` (parser.js) gives a state bill filed by anyone but the player a size between 0.4% and 4.2% of that state's revenue, spread so that the middle is 1.3%. Its spending and taxes shrink by the same factor. Rates move in steps of 0.05 point (property tax 0.01).

After 20 years in two careers the 50 states' sales taxes had moved between -0.35 and +0.45 points (before: -1.4 to +3.25), income taxes between -0.5 and +0.6 (before: -1.3 to +0.9), no program had shrunk to nothing (before: some to 0), and the largest reserve was 59% of a year's revenue (before: 157%).

## Simplifications, on purpose
- Tax changes stand in for spending bills too. The survey does not list single spending laws.
- The many small changes a legislature makes are left out: the game shows the laws that make news.
- The game's state revenue per resident is lower than a real general fund, so sizes are set as a share, not in dollars.
- Congress keeps its sizes (about 1% of federal revenue for the usual bill). Minimum wages, rules, police, prisons and energy keep theirs.
- What the player writes is never resized.
