# Following a bill through the second chamber and the executive's desk

Status: sources opened 2026-12-28. Code: `desktop-preview/src/followbill.js` (story layer), `congress.js` (`afterPass`, `stepCommittee`, `execStep`, `OVR`), `office.js` (`signAsk`, `inboxAct`).

## What the real process is (and where it was read)

| Step | Rule | Source (opened 2026-12-28) |
|---|---|---|
| A bill must pass both chambers in the same form | Bicameral passage; the second chamber may amend, and then the first must agree (or a conference reconciles the texts) | U.S. Constitution, Art. I §7, text at <https://www.law.cornell.edu/constitution/articlei> |
| Executive action period | "If any bill shall not be returned by the President within ten days (Sundays excepted) … the same shall be a law, in like manner as if he had signed it" | Same page, Art. I §7 |
| Pocket veto | "unless the Congress by their adjournment prevent its return, in which case it shall not be a law" | Same page |
| Override | "If after such reconsideration two thirds of that House shall agree to pass the bill" (each chamber) | Same page |
| State governors' time to act | During session most states give about 5 to 15 days; after adjournment most give about 10 to 30 days, a few 40 to 60 (Georgia, Hawaii, Missouri, Illinois) | The Book of the States, "Enacting Legislation: Veto, Veto Override and Effective Date", <https://bookofthestates.org/tables/2023-3-16> |
| State override thresholds | Majority in 6 states (AL, AR, IN, KY, TN, WV); three-fifths in 7 (DE, IL, MD, NE, OH, NC, RI); two-thirds in 36 | Same table |

## What the game shows

1. **Passage in the first chamber** sends the bill to the other chamber, where a member agrees to carry it (`carryPick`). That existed before this work.
2. **One "Following" card per stage** (second-chamber committee, second-chamber floor, conference, executive's desk). It names the carrier, the committee chair, the count, the one member within reach of a Yea (`fbHold`: closest to Yea, longest service wins a tie, never random) and the executive's likely action. It is updated in place while open and returns only when the bill reaches a new stage.
3. **The chair's amendment.** When the second chamber's committee is short of a majority and one amendment would win it, the chair offers it as a decision. Accepting sends the changed text back to the first chamber (conference), as in the Constitution's requirement that both chambers pass the same bill. Holding the text lets the committee vote on it as filed. With no answer after one quarter the staff accepts, which is what the game did before the card existed. An amendment that would not win the committee is never offered.
4. **The holdout.** A bill one vote short on the second chamber's floor offers the member closest to a Yea one concrete change (`fbHoldAsk`), once per bill. Real floor managers trade exactly this: a change for a vote.
5. **Several bills.** Two or more followed bills share one card.
6. **Asking the executive.** While the bill is in the legislature and the executive is expected to veto, the card offers the existing "what would it take" meeting (`signAsk`).
7. **The signing, the veto and the death.** A governor or President signing the player's own bill now gets a moment (like the veto already had) naming the people behind it; both moments carry a row of who carried it, who chaired, and the member who was the last vote within reach if they voted Yea.

## Deliberate simplifications

- The executive acts one quarter after the second chamber passes it. The real window is days (see table); a quarter is the game's clock. Pocket vetoes after adjournment are not modeled: the session clock (`CARRY`) kills unheard bills at session end instead.
- The executive's signal ("expected to sign / veto") reads the same `vetoes()` rule the executive uses, so the card never promises what the desk will not do.
- Conference committees are summarized as one step with conferees chosen by the game; no separate conference report vote is shown.
