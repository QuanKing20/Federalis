# Desktop first-bill timing

The original playthrough measurements are from [#966](https://github.com/QuanKing20/Republic/pull/966). They describe that build. Current regression coverage is in `tests/first-bill-pace.test.js`.

Two shortcuts, applied only to a player's first bill, only when it is small (two provisions or fewer), only when the sponsor's party holds both chambers, and only when the sponsor has pressed it within the last two quarters (`pressOK`):
1. `easyMark` (congress.js): after the hearing, the committee marks the bill up the same quarter when at least 60% of its members already lean Yea.
2. `easyFloor` (congress.js): the leader calls the bill up at once, with no wait quarter, when at least 60% of the chamber lean Yea.
Every real step still happens (committee, both chambers, governor). A bill nobody presses, a later or larger bill, a minority-party bill, a split legislature and every hostile chamber keep the old pace. A "friendly" state in this sense is one where the player's party holds both chambers when the bill is filed.

**Measured** (safe seat, active sponsor, seeds 5-16, 12 per state; law quarter or number reaching law out of 12). Before: CA 9 in 12/12, NY/IL/WA 9 in 12/12, FL 11/12, UT 10/12, AL 10/12, PA 8/12 (9). After: CA/NY/IL/WA 6 in 12/12, FL 12/12 (6), UT 11/12 (6), AL 12/12 (6, two at 12), PA 9/12 (6). Unchanged controls (player not in the majority of both chambers): OH 1/12, TX 3/12, GA 8/12, NC 4/12.
