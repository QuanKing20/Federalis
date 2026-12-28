# The presidential desk (2026-12-28)

Why: a playthrough found the President's desk was a representative's desk at larger size (resident letters, "X is stuck in the Transportation department", the congressional delegation asking to meet). Code: `desktop-preview/src/presidency.js`, tests: `tests/presidency.test.js`.

## Sources opened 2026-12-28
- 42 U.S.C. 5170, https://www.law.cornell.edu/uscode/text/42/5170: "All requests for a declaration by the President that a major disaster exists shall be made by the Governor of the affected State"; the President "may declare" on that request. Used for: governors call Washington, the President decides.
- U.S. Const. art. II, sec. 2, cl. 1, https://www.law.cornell.edu/constitution/articleii: the President "may require the opinion, in writing, of the principal officer in each of the executive departments"; officers are appointed "by and with the Advice and Consent of the Senate". Used for: the cabinet is seven named people; replacing one opens a Senate-confirmed nomination (existing `openNom`).

## What was added
- The President no longer receives resident letters (`genCon`), constituent-case stories (`STY.con`) or the delegation meeting. Members of Congress and governors keep them (federal casework is a real congressional duty; governors run state departments).
- `pgv` Governor on the line: cause read from the state's own numbers (unemployment against the nation, unpaid bills, a storm below the declaration threshold, a disaster request the player denied). Options change federal money (`fxOneOff`), the state treasury (`s.res`), the governor's memory (`remember`) and approval (`ap`).
- `pcl` Cabinet clash: two secretaries with the widest ideological gap or lowest morale. Backing, splitting or replacing changes department staffing (`hx`), morale and both people's memories.

## Deliberate simplifications
- Grants are sized at 0.8-1.8% of a state's yearly revenue; this is the game's scale, not a real formula. Real federal aid also flows through statutes and cost shares (see `exec.js`, 75% federal share).
- A governor's call outside a disaster (jobs, unpaid bills) has no single statute; the President's discretion over grants is modeled as a one-off outlay.
- Cabinet disputes are fictional; topics are generic and no real person is named.
- No random numbers are drawn: chances come from `hn()`.

## Round 2 (2026-12-28)
- `pcn` The count on your bill: for a bill the President (or a governor) asked the legislature to take up. Names the chamber's leader and the two members closest to the line (`vote()`), recalls what you promised or broke before (`G.dl`). Choices reuse the People-tab machinery: a call is a remembered favor plus a committed vote if the member can be moved (`b.cmt`, a vote deal); an offer to sign their bill is a real "sign" deal that `execStep` keeps or breaks; asking the leader raises their regard for you (`remember`), which `V()` reads when the calendar is set; going public raises issue salience and `b.att`.
- `pag` Your agenda: when no request of yours is before the legislature, names the issue voters raise most (`G.sal`), who holds each chamber and the two leaders; "Send a bill" opens the real drafting desk (`sxDraft`).
- `pcb` A pardon comes back: when a freed person's report reaches the news (`exClemReport`), the story reaches the desk with a decision; "Pause all clemency for two years" sets `G.ex.clx`, which stops new petitions (`exClemency`).
- Governors get `pcl`, `pcn`, `pag`, `pcb` against their own cabinet and legislature (`EXL()`); the President-only stories stay President-only (`pgv`).
- Cabinet nominees get faces when the list is made (`openNom` calls `castNow`, casting.js); the faces of those not chosen are released sooner.
- Disaster-aid requests name the state and its governor.

Simplifications: the whip count and signing promises use the game's own vote model, not a real roll-call history; "pause clemency for two years" is the game's own rule (the pardon power itself, Art. II sec. 2, has no such limit); two-person story cards overlap the two faces to fit the existing 92 px slot.

## Round 3 (2026-12-28): pacing, bill on the desk, Senate fight, agenda card
- **Source opened 2026-12-28:** U.S. Const. art. I, sec. 7 (https://www.law.cornell.edu/constitution/articlei). A bill returned unsigned with objections becomes law only if two thirds of each House repass it, by yeas and nays; a bill not returned within ten days (Sundays excepted) becomes law unless Congress's adjournment prevents its return. Cited by the "bill on your desk" card (`STY.pvs`); the override rule itself is the game's existing `ovRule`/`ovProj`.
- **Simplifications:** the ten-day clock and the pocket veto are collapsed into one decision per quarter (existing desk rule); the card does not model objections being entered on the journal. The Senate fight (`STY.pnf`) uses the game's existing confirmation vote (art. II sec. 2 cl. 2, opened earlier today); there is no filibuster or cloture step beyond what `cfV` already models.
- **Pacing (why matters were missing):** story.js lets two home stories (three after year three) be open at once. The vice president, a corruption inquiry, a jobs decision and the platform story took those places, so presidential matters rarely opened. They now come from their own spawner (`pdSpawn`): at most two open, one new a quarter (two from the fifth quarter), weighted by `hn()`, and they no longer count against the home limit. Tested in `tests/presidency.test.js` (8 seeds, 8 quarters: Governor on the line in at least 7, Cabinet clash and the count on a bill in at least 5).
- **Platform card:** for a President the world.js "platform is slipping" card becomes "The agenda you ran on", listing requests before Congress, bills that became law and requests that died, with "Send Congress a bill" instead of "Noted".
- Foreign crisis (`STY.frc`) is unchanged; its War Powers sources are in `war-powers.md`.

## Follow-up (2026-12-28): why presidencies seemed to end at quarter 7, and variety
- Earlier measurements put the test President into office at the start of 2027, in the middle of a term, so the 2028 election (quarter 6) ended it. That was the test setup, not the game: 20 careers that start the presidency at the real inauguration (after the 2028 election, `tools` script `term.js`) were all still President after 15 quarters (no impeachment, resignation or death in any).
- Each presidency now has its own salt (`X.ps`, from the story stream's starting state) that shifts each matter's earliest quarter and skips some quarters, so careers open differently (8 test seeds give at least 4 different openings). Simplification: the pardon-comes-back card appears at the same point (quarter 13) in every career because the clemency report cycle is fixed in exec.js.
