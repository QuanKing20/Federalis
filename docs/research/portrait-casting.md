# Portrait casting (desktop-preview)

Not a real-world institution, so no external sources apply; this note records the design, the measurements and the deliberate simplifications.

## Problem
`pid75Sync` handed a painting to **every** person in the roster (748 at the start, 1,600 after 15 years) from a library of 257 identities in a career. Faces repeated for about three people in four, and 3 to 17 of the ~40 people the player actually dealt with shared a face with someone else they knew.

## Identity counts (investigated 2026-12-27)
| Number | What it is |
|---|---|
| 271 on disk | 269 painted identities (1,883 webp files, 7 age stages each) plus the two catalog scripts in `assets/portraits/` (`index.js`, `overlay-catalog.js`), which are not portraits. |
| 269 shipped | Identities with files in the build. |
| 257 in a career (259 reported) | 185 in `PLIB` (`index.js`) + 36 in the CH102 art catalog + 36 in the portrait overlay = 257, loaded only with `ch102=1`. Without it the career has 221. Twelve identities (`cast301` to `cast312`) are on disk, have stage orders in `pface.js`, but have **no catalog entry**, so no career can use them. A reported 259 is likely 257 plus two ids counted differently; the exact source of the 259 was not found. Cataloguing the twelve (gender, skin, hair, beard, glasses) would raise the pool to 269; not done here because it needs a person to review each painting. |

## Rules (`src/casting.js`, tests in `tests/casting.test.js`)
1. **Who is cast** (`castKnown`): *pinned* people (leaders, governor, President, justices, agency heads, rivals, betrayers, anyone with |standing| 40 or more, mentor, nominees) keep a face for life, including after they leave office. *Dealt with* people (committee chairs of the player's chamber, anyone with a memory in the last 16 quarters, campaign field, open story cast) hold a face while active. *Likely next* people get a face from spare capacity, in this fixed order: the player's home-state delegation, members of the player's own committees, campaign hopefuls, then the player's party caucus in a big chamber (everyone in a chamber of 160 seats or fewer). Only while the player holds office, and only while at least 40 faces remain castable, so every new meaningful encounter still gets a painting. Routine roll-call votes and notes do not count as dealings (a favor, slight, betrayal, agreement or any strong memory does).
2. **Everyone else** shows a directory nameplate (initials, party colour, seat). Nothing is drawn at random and nothing is allocated while rendering.
3. **Release and recycling.** A non-pinned face returns to the pool after 16 quarters out of the story (4 for seated-only people). A face a dealt-with person held can go to someone new only after **60 quarters (15 years)** and only at a different age stage (a same-stage reuse is penalised by 12 cost points). Seated-only faces wait 8 quarters (the player never dealt with them). A returning person is offered their own old face first.
4. **No twins.** A known person never receives a face another person holds.
5. **Deterministic.** No `rnd()`, no people created; choices use `pfCost` plus a hash of the id. Same seed gives identical `G.cast`; a saved game reloads the same faces (tests).
6. **Old saves.** A save with `G.pf75` and no `G.cast` is adopted: every known person keeps the face already shown (including legacy duplicates), everyone else keeps theirs until a newly cast person needs that face, then the holder shows a nameplate. Nothing is ever given a different face.
7. State is `G.cast` only (optional field, no `SAVE_VER` change).

Changed on purpose: pid75 rule 3 ("the map only grows") and rule 4 (gaps are coverage-filled) no longer apply to new games. `pid75Sync` still runs for the overlay and catalog import but sees an empty roster; `pid75Stats` reports from `castStats`.

## Measurements (`node tools/casting/measure.js --seeds=1,2,3 --quarters=60`, means over 3 seeds)
"Dealt with" = leaders, committee chairs, anyone with a memory in the last 16 quarters, campaign field, open story cast.
| Career, quarter 60 | Before: everyone painted / sharing a face | Before: dealt-with sharing | After: everyone painted | After: dealt-with painted / sharing |
|---|---|---|---|---|
| Ohio state house | 1619 / 1619 | 5 of 38 | 96 | 38 of 38 / 0 |
| Texas state house | 1595 / 1595 | 1 of 40 | 87 | 40 of 40 / 0 |
| Congress (U.S. House) | 1558 / 1558 | 6 of 41 | 106 | 41 of 41 / 0 |

Benchmark (`node --expose-gc tools/casting/bench.js --quarters=160`, output in `casting-1227/bench-160q.txt`): sync median 5 to 6 ms, p95 under 11 ms; `G.cast` 16 KB (state) to 36 KB (Congress) after 40 years. Castable faces never fell below 54 in the state career and 21 in a stress career where the player holds a U.S. House seat for all 40 years (pinned leaders reach 123). All dealt-with people were painted throughout.

## Timing
A dealing (`remember()`) casts the person at once, so the painting shows on the same screen. People who only sit in your chamber, and the quarter-end roster (leaders, chairs, campaign field, story cast), are cast at the explicit sync points (new game, quarter, load, filing). Rendering never casts.

## Nameplate
Directory style: party band (Dem, Rep, Ind) in the party colour, large serif initials, chamber and state-district (for example "U.S. House AL-2"). At 70 px or less the chamber line drops, at 55 px or less the seat drops, and under 36 px only initials with a party-coloured ring remain. Cards and dossiers fill the frame at 5:6.

## Also fixed
`ch80.css` hid every image in the People header, including the leader portraits in the strip (six empty circles in the base build too); it now hides only the scene paint.

## Uncatalogued identities
`cast301` to `cast312`: contact sheet and suggested catalog entries in the project files (`casting-1227/uncatalogued-12-*`). Not applied.

## Known limits
- A very long career pins every leader forever; at about 200 pinned people the pool would run short and the nameplate takes over for the least important. Watch `pinned` in `pid75Stats()`.
- A chamber larger than 160 seats (the U.S. House, New Hampshire) shows nameplates for members the player has not dealt with. That is the intended directory look.
- Legacy saves cannot be fully de-duplicated without changing faces already shown.
