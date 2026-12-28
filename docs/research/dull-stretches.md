# Dull stretches of a career (2026-12-28)
Five careers were played through the real launcher and every quarter was read for something worth deciding. The six causes found, and the fix for each, using what the game already had.

## 1. A comeback year lost to a missed petition
A former member needed signatures (Ohio: 50, `BAL`, sources in ballot-access-50-states.md) and the desk said so only after filing had closed. Now "Supporters urge you to run again" states the number, the pace and the filing date (`balPlan`) and has a "Collect signatures (1 slot)" button that runs the ordinary petition drive (`balDrive`). `genFile` posts one warning in the quarter before the last filing quarter (`filQ`) to a former official who is running without the signatures, or was asked and never declined. Where two quarters of slots cannot collect the names (Illinois and New York, 500), the warning comes earlier (`balReach`), and the plan says plainly when it cannot be done in time. The offer now ends when that state's filing closes, not always after the first quarter.

## 2. A term limit nobody mentioned
An Ohio member learned nothing for five quarters and was then told "you did not file". Now the first quarter of the last term says so, with the rule and the offices still open (`ltLimitCard`), and the last-months cards give the limit as the reason, for legislators, governors and presidents. Rules and sources for every state: term-limits.md. The check also found that the game allowed a fifth two-year term under Ohio's eight-year limit; it no longer does. A career already in a fifth term, or filed for one, keeps it and is told why (`G.me.tlg`, `G.me.tlo`); other politicians follow the same rule (`tlOut`, `tlBar`, optional field `m.tly`).

## 3. A passed bill that waits in the other chamber
Pressing the leader cost a slot and returned no answer; one House bill with 95 Yeas waited seven quarters. `fbAnswer` (followbill.js) now reads the facts `schedule()` decides on and gives one of four answers. **Date:** the leader and half of their caucus are for it, and the vote is held when the quarter ends, even if the caucus drifts (`b.ldp`). **Votes:** the caucus is short by a stated number, and the bill is called up the quarter it gets there with no more pressing (`b.ldw`). **Price:** the same, but the bill would pass and this leader trades; the favor goes on the existing ledger (`G.ob`). **No:** the leader is against it, and the card says when three fifths of the members could go around them, if they could. The same answer is not sold twice: pressing returns only when it would differ. A new leader is bound by neither promise.

## 4. A blank drafting desk after the first bill
`starterOpen` switched the ideas off for good once anything had been filed. They now show whenever none of the player's bills at that level of government is moving, leave out every bill the player has filed before and any a colleague has moving, and add larger ones after the first (`STARTERS2`). They are scored against the chamber as before.

## 5. Interest-group cards that were always the same
57 of 61 cards came from groups with no history with the player. A position now comes to the desk when the count is close (within six percent of the chamber), the bill is the player's own, or there is a history: a standing that is not neutral, or a pledge kept or broken (`grpCause`). The card says which. A routine position appears only when the desk has nothing else to decide, so no quarter is emptied by this change.

## 6. The same long Rebuilding list every quarter
The desk card now shows three choices (`ooFit`), each with the fact that makes it fit: how many colleagues back the player, how many voters know them, an election year, a rival on the ballot. What was done in the last year ranks lower, because the same work repeated brings less. Every other choice stays in the case file. Fifteen kinds of story that all read "Developing situation" have names (`SXC`).
