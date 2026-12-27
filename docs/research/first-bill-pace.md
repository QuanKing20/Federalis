# First-bill pace (deliberate simplification)

**Problem.** A player's small first bill in a state where their party runs the legislature took about nine game quarters to become law (introduced, hearing set, hearing, markup, calendar, floor vote, then the same again in the second chamber).

**Real practice (to verify against each chamber's rules).** Uncontested bills are commonly heard and marked up in one committee meeting, and non-controversial bills reach the floor on a consent or short calendar without a separate scheduling delay. Contested bills take the long route.

**Simplification.** Two shortcuts, both requiring that the sponsor belongs to the chamber's majority party and has pressed the bill within the last two quarters (`pressOK`):
1. `easyMark` (congress.js): after the hearing, the committee marks the bill up the same quarter when at least two thirds of its members already lean Yea.
2. `easyFloor` (congress.js): the leader calls the bill up at once, with no wait quarter, when at least two thirds of the chamber lean Yea.
Every real step still happens (committee, both chambers, governor). A bill nobody presses, a minority-party bill, a contested bill and every bill in a hostile chamber keep the old pace.

**Measured (CA/TX/GA/OH/PA/NC, seeds 5-8, safe seat, active sponsor).** Before: CA law at quarter 9 in 4/4; TX 1/4, GA 3/4, OH 0/4, PA 3/4, NC 1/4. After: CA quarter 6 in 4/4; TX 2/4, GA 3/4, OH 0/4, PA 3/4 (quarter 7), NC 3/4.
