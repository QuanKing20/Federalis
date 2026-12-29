# The President's budget and Congress (2026-12-28)
Used by `bNeed`, `bPrice`, `bSubmitF` and `bVoteF` in `desktop-preview/src/exec.js`. Sources opened 2026-12-28.

## What was wrong
The desk told a President the budget "will pass" before it was sent, there was nothing to bargain over, and opening the desk cleared the reminder even if the budget was never sent.

## What really happens
- The President sends Congress a proposal with recommended spending levels. When the regular spending bills are not law by October 1, Congress usually passes stopgap measures that keep money flowing. Since fiscal 1977 all the regular bills were on time in only four years: CRS R42388, https://www.everycrsreport.com/reports/R42388.html
- A spending bill passes the Senate by a simple majority, but ending debate first may take three fifths of all Senators, 60 votes: CRS R47106, https://www.everycrsreport.com/reports/R47106.html
- Congress has not passed more than five of its twelve regular spending bills on time since 1997, and there had been six shutdowns since 1995 as of October 2025: Pew Research Center, https://www.pewresearch.org/short-reads/2025/10/01/congress-has-long-struggled-to-pass-spending-bills-on-time/

## Which steps need 60 votes in the Senate
| Step | Votes | In the game |
|---|---|---|
| Agreeing to take up a spending bill | A majority, but debate on it can run on; ending that debate takes three fifths of all Senators, 60 | Part of the one 60-vote test |
| Ending debate on the bill itself | Three fifths of all Senators, 60 with no more than one vacancy. Senators can skip this by unanimous consent | The 60-vote test (`bNeed`) |
| Passing a spending bill, or a stopgap | A majority | Always met when 60 is met |
| A reconciliation bill (taxes and mandatory spending) | A majority: debate is limited to 20 hours. Waiving the Byrd rule takes 60 | Not used for the yearly budget; ordinary federal bills can use it (`congress.js`) |
| Ending debate on a nomination, and confirming it | A majority of those voting, since 2013 (the Supreme Court since 2017) | A majority; not part of the budget |

The House needs a majority for all of these.

Sources, all opened 2026-12-28: spending bills, CRS R47106, https://www.everycrsreport.com/reports/R47106.html ; reconciliation, CRS RL30862, https://www.everycrsreport.com/reports/RL30862.html ; nominations, CRS RL31980, https://www.everycrsreport.com/reports/RL31980.html . The House majority is from R47106's account of House passage and was not checked for each step.

## Rules in the game
- The federal budget needs a majority of the House and 60 votes in the Senate. A state budget still needs a majority of each chamber; state rules were not looked at here.
- Congress answers the first draft with a price. Each member who names one votes for the budget once it is met; if no single step wins anybody, no price is named. The President may meet it, change the numbers, or hold to them and take the vote.
- The count on the desk is an estimate; on the day some members move. Refusing a leader's request costs a little support.
- One vote a quarter. The desk opens in the third quarter, so there are two chances before the new year.
- A budget that was never sent does not pass by itself. The reminder stays on the desk until the budget is settled.

## Simplifications
- Every Senate budget vote is a 60-vote test, so unanimous consent never lets one through with less.
- One bill stands for the twelve regular spending bills, and its vote decides the whole year. Real fights run on for months after the year begins.
- The Senate's vote to end debate and its vote to pass are one vote here.
- Reconciliation, which needs only a majority, is not offered for the yearly budget because it is not used for the regular spending bills.
