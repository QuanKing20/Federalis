# State starting pay

**Problem found (2026-12-27).** A new game drew each state's starting average pay at random (`56 + rnd()*16 + lean*.12`, in thousands of dollars). A Nation screen could therefore rank Ohio 50th of 50 while real Ohio sits near the middle, and Maryland or Indiana could lead the country while Massachusetts and Virginia sat near the bottom. Only unemployment, minimum wage and taxes (`ECOSTART`), population and partisan lean came from real data. Poverty and the housing cost ratio at the start are also random draws (not changed here; see Open items).

**Source opened.** U.S. Bureau of Labor Statistics, [County Employment and Wages, Table 3: average weekly wage by state, second quarter 2026 (preliminary)](https://www.bls.gov/news.release/cewqtr.t03.htm), read 2026-12-27 (page last modified 2026-12-02). Examples: Washington $1,883, Massachusetts $1,894, New York $1,834, California $1,875, Ohio $1,307, Mississippi $1,038.

**Wyoming.** BLS withholds Wyoming in that table. The Wyoming Department of Workforce Services reports an average weekly wage of $1,215 for 2025 Q1 ([QCEW table](https://doe.state.wy.us/lmi/QCEW_OTY_County/total_OTY.htm), via search result, not opened in full). The game uses $1,270, that figure raised about 4.5% for the five quarters to Q2 2026. This is an estimate and is marked as one.

**Method.** `PAYREL` in `economy.js` is each state's weekly wage divided by the population-weighted mean ($1,492) of the 50 states, using the game's own state populations. A state starts at `PAYBASE (64) × PAYREL`. The game's pay scale is kept (unweighted state mean now 59.3, population-weighted about 64) so the wage-floor, cohort and tax calibrations built around it are unchanged. Only the order and the spread between states are now real. The random draw is still consumed so every other seed keeps its stream. Saved games keep the pay they already have.

**Simplifications.** Weekly wage times 52 is used only for relative position, not as a level. The District of Columbia is not a game state. Pay is not adjusted for cost of living (the game models housing cost separately).

**Drift check (seeds 5 and 9, 4, 8 and 16 years, no player action).** Pay spread (standard deviation over the mean) stays near 14% (13% at year 16); the order of states is stable (rank correlation with the start 0.96 at year 16); Ohio stays around 27th to 29th. Unemployment, poverty and housing revert toward their means; population and lean do not move (lean is a fixed field).

**Open items.** Starting poverty (9 to 14%) and housing cost ratio (4 to 7) are still random draws; real poverty runs from about 7% to 19% by state. Housing costs also lose their state differences within 16 years (rank correlation with the start near 0). Both should be sourced next (Census ACS poverty; a price-to-income series).
