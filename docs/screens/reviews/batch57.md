# Batch 57 review: People page and Stories first day

Judged from the pictures only, against RUBRIC.md and the two standard pictures (life-before-politics, private-meeting). Score is the worse of the two sizes.

## People page: overall 3.3 (does not reach 3.5)

| Job | Score |
|---|---|
| Legislator | 3.2 |
| Governor | 3.3 |
| President | 3.3 |
| Citizen | 3.4 |

**Good:** Clear, finished directory. The three or four cream "who matters to you" cards give an immediate starting point, every leader and chair is painted, party colors read at a glance, "You and them" column says something real per person, and the interest-group art is charming. Nothing is broken or cut off at either size.

**Faults, most important first**

1. **No hero face; the best art is shown at stamp size.** Every painted portrait on the page is about 40-55 px (all `*-People-*-window.png`: the cream cards at top and every table row). In both standard pictures a large poster portrait carries the screen. Here the page reads as a well-made table, not as a room full of people. This is the main gap to 3.5.
2. **Controls take too much of the first view at 1280.** `legislator-People-1280-window.png`, `governor-…`, `president-…`, `citizen-People-1280-window.png`: title strip, cards, tab row and filter row use the top ~345 px; only five people fit before the bottom bar. The two control rows hold 5 tabs, a search box, 1-2 action buttons, 3 dropdowns, "Clear filters" and 4 history chips: busy. "Clear filters" is shown as a full button when no filter is set (middle of the filter row, all window pictures).
3. **Mentor section mixes one painted face with three initial tiles.** `legislator-People-1440-part2-stand.png` and `legislator-People-1280-part2-stand.png`, "Working relationships": Silas Ibarra painted, OW / TM / TP as letters, and the same "Ask to mentor you (1 slot)" button four times. Initials are allowed for ordinary members, but here they are the only four people in the panel, so it looks unfinished. Same at the end of the list in `governor-People-1440-part2-stand.png` (AS, NR, DR), `president-People-1440-part2-stand.png` (LT, PR), `citizen-People-1440-part2-stand.png` (RM, MI, RK, FK): less harmful there.
4. **Repeated names make people hard to tell apart.** `legislator-People-1440-window.png`: Dwight Osei and Harold Osei on adjacent rows, both Republican chairs, plus Boris Zielinski (card) and Boris Pruitt (row). `governor-People-1440-window.png`: Morgan Holloway and Morgan Sandoval, Boris Alvarez, Joan Ruiz. `president-People-1440-window.png` / part2: Luis Barlow and Luis Thatcher, Omar Thatcher, Priya Ulrich and Priya Ruiz. `citizen-People-1440-window.png` / part2: Chris Hughes and Chris Tran (left rail), Raul Mahoney and Raul Keane. The name pool looks small.
5. **Wing column wording.** At 1440 "Mainstream  Republicans" / "Moderate  Republicans" / "Mainstream  Democrats" show an odd wide gap between the two words (Wing column, all 1440 window pictures). At 1280 the party word is dropped, so a Republican and a Democrat both read "Mainstream" (`citizen-People-1280-window.png` rows 2, 4, 5; `president-People-1280-window.png` rows 1-2).
6. **Line under the name is inconsistent.** Most rows give a job ("Farm co-op manager"), a few give "6 years in office" / "5 years in office" / "2 years in office" instead (`legislator-People-1440-window.png` Harold Osei, Mateo Castillo; `governor-…-window.png` Morgan Sandoval). Governor and president rows say "Former teacher", legislator and citizen rows say "Farm co-op manager" with no "Former".
7. **Interest groups panel is flat and identical for every job.** All `*-part3-bottom.png`: six of eight rows say "no view yet" with no bar, and the same two groups support the player whether citizen or president. It is honest, but it is the weakest-looking panel and the same picture four times.
8. **Tight spot.** `president-People-1440-window.png`, row Luis Barlow: "PA · Former hospital administrator" runs right up against the blue D badge (about x 740, y 757).
9. Matter of taste: only "Role" is underlined with an arrow in the table header, so the other headers look unsortable. Blurred background strips show between the panels further down (`*-part2-stand.png`, around y 300 and 380) and look a little untidy. Top cards lose their quote at 1280 (acceptable trade).

**What would get it to 3.5:** (a) make the faces bigger: larger portraits in the top cards (at least ~90 px tall, poster style with name plate) and a slightly larger row portrait; (b) merge the two control rows into one at 1280 and hide "Clear filters" until a filter is on, so 7+ people show in the first view; (c) in the mentor panel offer only painted people, or show the initial tiles in a plainer list form; (d) fix the Wing wording (one clean label at both sizes) and the mixed sub-lines; (e) stop same-surname and same-first-name people landing among the leaders of one chamber.

## Stories page, first day: overall 3.4 (legislator and president reach 3.5; citizen does not)

| Job | Score |
|---|---|
| Legislator | 3.6 |
| President | 3.6 |
| Citizen | 3.2 |

**Good:** Legislator and president have a proper empty state: plain headline, one gold button that says what to do next, and three large poster illustrations of what is coming. It looks like a finished game at both sizes. Citizen starts with two real stories, a deadline and honest forecasts.

**Faults, most important first**

1. **Citizen page is a wall of small text.** `citizen-Stories-1280-first-day.png`: the first view is a four-line paragraph, a facts line, then three option cards each with 4-6 lines of body text that are cut by the bottom bar before any card finishes; no option can be read whole without scrolling. `citizen-Stories-1440-first-day.png`: same density, and the three cards are different heights, leaving a ragged hole under the middle and right cards (about x 640-1390, y 720-800) and an empty third slot in the second row.
2. **Citizen: the action is the smallest thing on the card.** Both citizen pictures: "Choose ›" is a small outlined pill in each card's corner, while in the legislator/president version the next step is a big gold button. There is no single obvious main action.
3. **Citizen: small art.** `citizen-Stories-*-first-day.png`: the "Volunteer here" picture is about 200 px wide beside a long paragraph, much weaker than the big scene cards the other two jobs get.
4. **Citizen wording.** "Your organization grows." (middle card) is vague next to the precise numbers elsewhere; "Choices open to you 13" with five visible cards and no hint where the rest are; "YOUR CHOICE" tag top right is unexplained.
5. **Sidebar disagrees with the page.** `citizen-Stories-*-first-day.png`: page says "Need your answer 2", Stories in the left menu has no number, Office shows 2. Small.
6. **Legislator / president: blank band under the panel at 1440** (`legislator-Stories-1440-first-day.png`, `president-Stories-1440-first-day.png`, y 735-850) and a plain "Stories" title with no banner art, unlike People. Minor.
7. Matter of taste: for a president, "A bridge or tunnel is failing" feels small beside "A governor wants an answer"; the dark room photo behind the panel is murky.

**What would get citizen (and so the page) to 3.5:** cut each option card to a title, the slot cost, one line of result and one effect, with the rest behind "more effects"; make cards equal height; make "Choose" a full-width button at the foot of each card; give the story picture the same size as the scene cards on the other jobs.
