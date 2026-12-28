# Moves for the minority party (2026-12-28)

Code: `desktop-preview/src/minority.js`; tests: `tests/minority-moves.test.js`; measurement: `MINORITY=1 MODE=copywaitmv node tools/qa/lab/bill-funnel.js strategist 32`.

## What real minority members do, and how often it works (sources opened 2026-12-28)
- Utah, share of each party's bills that pass the whole legislature, 2007-2026: majority 59-73%, minority 26-57% (2023: 67% vs 34%). The author names two causes: whether the minority brings bills that attract majority support, and whether majority leaders keep them from a vote. https://adambrown.info/p/research/utah_legislature/party_batting_averages
- All states, State Legislative Effectiveness Scores (Bucchianeri, Volden, Wiseman, Jan 2024): the mean minority score is 0.636 and the majority coefficient 0.370, "a 58-percent greater effectiveness score among majority-party members", so minority/majority is about 0.63 pooled; the gap is large in Arizona, Iowa and Ohio and small in New Hampshire, Texas and Louisiana. https://thelawmakers.org/wp-content/uploads/2024/01/BVW_SLES_Jan2024.pdf
- Congress, 117th: House minority average 0.58 against 1.40 for the majority (ratio 0.41); Senate 0.77 against 1.23 (0.63). Minority members still rank near the top (Rep. Bacon had sixteen bills whose language was "substantially incorporated" into laws others passed), and lists of members who get language inserted into others' bills are bipartisan. https://thelawmakers.org/legislative-effectiveness-scores/highlights-from-the-new-117th-congress-legislative-effectiveness-scores
- Minority members build coalitions across the aisle (Wiseman, Vanderbilt news, 2013): https://news.vanderbilt.edu/2013/01/29/minority-party-congresswomen/

## Target
Minority/majority signing ratio between about 0.4 (House-like, Ohio-like) and 0.65 (pooled states, Senate), whatever the player does. Where the sources run out the game uses the pooled state figure, 0.63, as its ceiling for a player who uses every move.

## Moves (each costs a schedule slot and leaves a record)
1. A majority member carries the bill as lead co-sponsor (the player stays the author). Price by kind of person (`chType`): dealer, a vote on one of their bills (trade deal); keeper, a promised vote (obligation, G.ob); crusader, a Yea on their next cause bill (cause deal); fighter, a second slot beside them at the hearing; climber, the lead credit in the news; homebody, their name kept out of the news; a loyalist helps only a colleague who already trusts them. Their caucus may punish them (fixed by `hn`).
2. A provision of the player's bill rides on a majority member's moving bill by amendment: the host's own vote model must accept it, the host must still pass, and the player's bill is set aside with no loss. The signing moment names the player.
3. A hearing for a vote: only dealers, keepers and climbers sell a hearing. The promise is a trade deal on one of the chair's bills, or an obligation on the favors ledger; a broken one costs trust through the existing machinery. A hearing is not a vote.

## Measured (strategist bot copies bills and waits; 32 quarters; careers OH/TX/CA/PA/GA/NY, and 12 minority careers)
| | before | with the moves |
|---|---|---|
| minority careers (12), files and waits | 12% signed | 17% |
| minority careers, also negotiates | 29% | 35% |
| mixed careers, party out of power (6), waits | 10% | 15% |
| mixed careers, party out of power, negotiates | 20% | 27% |
| mixed careers, party in power, waits / negotiates | 27% / 38% | 27% / 38% (unchanged) |
Ratio to the majority: waits 0.37 to 0.56, negotiates 0.53 to 0.71. A player who ignores the offers sees no change (signed 20 of 168 before and after; heard 78 vs 77, one bill).
A first tuning (carrier effect 0.2 and chair relief 0.3) gave ratios of 0.85; halved to 0.1 and 0.15 to stay near the real range.

## Deliberate simplifications
- Bill counts are small (10 to 12 careers); the ratios carry about plus or minus 0.1.
- The effect sizes were tuned to the pooled ratio, not state by state.
- Amendments add a provision whole; real amendments are drafted, and the sponsor's acceptance here is the vote model, not a negotiation.

## Play-review fixes (2026-12-28)
- An unanswered "return the favor" request from a creditor is now a broken promise (`obSettle(id,false)`: betrayal memory, debt broken), not a lapse. Simplification: only debts the player owes.
- The fold was never offered because `mfTick` marked a bill as checked once; it now looks every quarter until one offer has been made (`b.mfo`). Offers are one at a time, so a carrier offer for the same bill comes first and the fold follows once it is set aside.
- The hearing price follows the chair's type: dealer = a vote on a named bill of theirs, keeper = your word, climber = the credit.
- One card per stall: "will not schedule" / "is waiting" cards close when a carrier, fold or hearing offer, or the last-chance notice, covers the same bill.

## Second play review (2026-12-28)
- **Hosts refuse text that pulls against them** (`mfPulls`): judged provision by provision, because the bill's net score lets a tax cut and a tax rise cancel out. A sponsor refuses when any provision of their bill moves the same policy area the other way, or when the provision opens a new area and their profile states the opposite view. In Florida seed 8 a corporate tax cut had taken an income tax rise and gone from 68 to 104 votes.
- Measured cost of the rule: over 24 minority careers (Ohio and Florida Democrats, 9 quarters) 3 of 241 stalled bill-quarters had a willing host. Most rival bills are on other ground or have not had a hearing.
- **The payoff is shown**: `mfLaw` opens the "Your idea became law" moment when the host bill is signed, and says so when the provision was removed first; `mfDead` reports a host bill that dies. The row had been attached only to the player's own bills, which never carry another member's credit.
- **One card per stall**: `mOpen` holds a carrier, fold or hearing offer back while another is open for the same bill.

## Third play review (2026-12-28)
- **No sale without time to use it.** In 30 accepted carrier offers, 9 bills died the next quarter with the session. A deal needs two quarters to reach a hearing (one to set it, one to hold it) and one to reach a markup after a hearing (`mTime`). Nothing is offered below that, the card names the last useful quarter, and an offer that runs out of time leaves the desk and cannot be accepted.
- **The session clock was wrong for carried-over bills.** A bill that has just moved outlives a session boundary and dies after two idle quarters; `sessLeft` gave it a whole new session. It now follows the rule in `sessEnded`, tested over every filing and movement quarter.
- **The chair's distance is on the card** (`mcFar`): the chair's own vote model with the carrier added, then with one more co-sponsor, then with each amendment. Four answers: a carrier is enough; one more co-sponsor is needed (named); the text must change too (named); neither would do. Rechecked every quarter while the card is open.
- Measured over 36 minority careers (Florida, Ohio and Texas Democrats, California Republicans, 14 quarters, every offer accepted, nothing else done): of 48 carriers the card called enough, 42 were heard in the origin chamber and the other 6 had already passed it or had the hearing set; none died with the session unheard. Of the 41 called not enough, none was heard.
- **A hearing already set or held is not for sale** (`mhTick`, `mhAct`).
- **A provision that only adds to one already in the host bill is written into it** (`mfJoin`): $5 million and $3 million for police become $8 million. Different terms (a time limit, an income cap) keep separate lines.
- Simplification: the distance is asked of today's chair and today's text; a chair can change their mind, or be replaced, before the hearing is set.
