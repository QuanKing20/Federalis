# Dull stretches of a career (2026-12-28)
Five careers were played through the real launcher and every quarter was read for something worth deciding. The six causes found, and the fix for each, using what the game already had.

## 1. A comeback year lost to a missed petition
A former member needed signatures (Ohio: 50, `BAL`, sources in ballot-access-50-states.md) and the desk said so only after filing had closed. Now "Supporters urge you to run again" states the number, the pace and the filing date (`balPlan`) and has a "Collect signatures (1 slot)" button that runs the ordinary petition drive (`balDrive`). `genFile` posts one warning in the quarter before the last filing quarter (`filQ`) to a former official who is running without the signatures, or was asked and never declined. Where two quarters of slots cannot collect the names (Illinois and New York, 500), the warning comes earlier (`balReach`), and the plan says plainly when it cannot be done in time. The offer now ends when that state's filing closes, not always after the first quarter.

## 2. A term limit nobody mentioned
An Ohio member learned nothing for five quarters and was then told "you did not file". Now the first quarter of the last term says so, with the rule and the offices still open (`ltLimitCard`), and the last-months cards give the limit as the reason, for legislators, governors and presidents. Rules and sources for every state: term-limits.md. The check also found that the game allowed a fifth two-year term under Ohio's eight-year limit; it no longer does. A career already in a fifth term, or filed for one, keeps it and is told why (`G.me.tlg`, `G.me.tlo`); other politicians follow the same rule (`tlOut`, `tlBar`, optional field `m.tly`).

## 3. A passed bill that waits in the other chamber
Pressing the leader cost a slot and returned no answer; one House bill with 95 Yeas waited seven quarters. `fbAnswer` (followbill.js) now reads the facts `schedule()` decides on and gives one of four answers. **Date:** the leader and half of their caucus are for it, and the vote is held when the quarter ends, even if the caucus drifts (`b.ldp`). **Votes:** the caucus is short by a stated number, and the bill is called up the quarter it gets there with no more pressing (`b.ldw`). **Price:** the same, but the bill would pass and this leader trades; the favor goes on the existing ledger (`G.ob`). **No:** the leader is against it, and the card says when three fifths of the members could go around them, if they could. A forced vote in the first chamber (`b.disch`, `b.lref`) ends there; a petition that has the names is part of the answer; a promised date is kept even when the quarter is full. Checked on 2026-12-28 in 32 played careers: 509 answers (469 dates, 19 refusals, 15 prices, 6 vote counts). The same answer is not sold twice: pressing returns only when it would differ. A new leader is bound by neither promise.

## 4. A blank drafting desk after the first bill
`starterOpen` switched the ideas off for good once anything had been filed. They now stay for the whole career, except while the very first bill is moving and in a quarter when a bill has already been filed, leave out every bill the player has filed before and any a colleague has moving, and add larger ones after the first (`STARTERS2`). They are scored against the chamber as before.

## 5. Interest-group cards that were always the same
57 of 61 cards came from groups with no history with the player. A position now comes to the desk when the count is close (within three votes), the bill is the player's own, or there is a history: a standing that is not neutral, or a pledge kept or broken in the last two years (`grpCause`). The card says which. A routine position appears only when the desk has nothing else to decide, so no quarter is emptied by this change.

## 6. The same long Rebuilding list every quarter
The desk card now shows three choices (`ooFit`), each with the fact that makes it fit: how many colleagues back the player, how many voters know them, an election year, a rival on the ballot. What was done in the last year ranks lower, because the same work repeated brings less. Every other choice stays in the case file. Fifteen kinds of story that all read "Developing situation" have names (`SXC`). "Take the quarter off" now lasts one quarter; it used to silence the card for four, which left whole seasons out of office empty.

## Before and after
Same careers, seeds and script; the before build is #1087 with #1094, the after build is this branch before its last merge with the shared line and before ideas were kept for the whole career. "Nothing worth deciding" is a judgment: no cards, or only letters, goodbyes, introductions, group positions or the standing Rebuilding card. The first quarter of every career is one of these.

| Career | Quarters | Nothing worth deciding | Interest-group cards | "Has not scheduled your bill" cards |
|---|---|---|---|---|
| Ohio Republican legislator | 40 | 1, now 1 | 13, now 4 | 6, now 3 |
| North Carolina Democratic legislator | 40 | 3, now 2 | 28, now 20 | 4, now 4 |
| U.S. House, minority | 28 | 1, now 1 | 20, now 5 | 3, now 3 |
| Ohio Democrat, 17 quarters out of office | 28 before, 25 after | 3 in a row while out, now 0 | 5, now 2 | 0, now 0 |
| Ohio Republican, played to win (new) | 40 | 2 | 11 | 3 |

North Carolina keeps more group cards because that chamber's counts really are close. The played-to-win career filed 13 bills where the rotating one filed 6. One run per career, so a difference of one or two is not a trend.

