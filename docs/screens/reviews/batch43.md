# Batch 43: Office, Elections, People (4 roles, 2 widths)

Independent review from pictures only (`/tmp/rev43/`), scored with `/home/user/tour/RUBRIC.md` against the reference `standard/life-before-politics.png`. Every picture was opened. Score per role is the worse of the two widths, first view weighted most. Listed context items (initials tiles, dark band above the bottom bar, grey placeholder lines, text cut at slice or window edges, portrait colors, first-year governor/President) are not counted.

## Scores

| Page | Legislator | Governor | President | Citizen | Overall |
|---|---|---|---|---|---|
| Office | 3.4 | 3.4 | 3.3 | 3.5 | **3.4** |
| Elections | 3.5 | 3.4 | 3.3 | 3.5 | **3.4** |
| People | 3.3 | 3.3 | 3.3 | 3.3 | **3.3** |

All twelve look like a finished game. Nothing is broken, and I found no cut-off text or factual contradiction that survived a second look. What is left is density, a few awkward phrases and some uneven layout.

---

## Office

### Legislator: 3.4
**Best:** the first view answers "what do I do now": the "Waiting on you" list beside one paper decision card ("Silas Ibarra wants your endorsement") with three options and named consequences.

Faults:
- `legislator-Office-1280-window`: the three option cards are cut by the bottom bar before any consequence line finishes, and "Why it matters" is not shown at this width. The player must scroll to see what each choice costs. Fix: tighter card padding at 720 high, or two-line option descriptions. −0.2
- `legislator-Office-1440-part2` / `1280-part2`, Desk file: "Your district: Elm Park" has no card frame while every neighbor has one, so it reads as a different component. Fix: same frame. −0.1
- Same slices, "Your agenda": "Draft a bill" sits alone on its own row under the intro, leaving a dead strip. Fix: put it on the heading row. −0.1
- `legislator-Office-1440-part3`, "In the papers": only two items, one of them "Welcome to Ohio" from Q1 2027 (three quarters old); the section looks thin at the end of the page. Fix: show the three newest, or drop the welcome item after the first quarter. −0.1
- `1440-part2`: the two Desk file columns end at different heights (left runs on with the district map while the right ends at "Staff and budget"). Nit. −0.1

### Governor: 3.4
**Best:** "Budget season: FY2028" card with one clear button, "Open the budget desk", and the "Running the state government" tiles (7 departments, all run by acting heads), which agree with "Fill your cabinet: 7 posts are empty".

Faults:
- `governor-Office-1280-window`: the "Running the state government" tiles are cut at the fold (numbers half hidden). Expected with scrolling, but the tile values are the point of the block. −0.1
- `governor-Office-1440-window` and `1280-window`: the "Decide before advancing" tag sits beside the title, lower than "2 quarters left" on the legislator and President cards, where it is on the kicker row. Fix: one position. −0.1
- `governor-Office-1280-part2`, "The people who matter", Speaker Pat Vasquez: "You both say we should have good policing and good rehabilitation both." The doubled "both" reads badly. Fix: "You both want good policing and good rehabilitation." −0.1
- Same slice: "legislature's" has a straight apostrophe where the rest of the page uses curly ones. Nit. −0.05
- Same slice: "Your constituency: all of Michigan" is unframed next to framed cards (same as the legislator). −0.1
- `1280-window`: banner drops the subtitle ("Governor · Michigan. In your first year…"), leaving only the name; the top bar also shows only "Governor". Acceptable, slightly bare. −0.05

### President: 3.3
**Best:** "An ally asks for help": two advisers quoted side by side, six distinct options, and the plain footer "4 schedule slots left this quarter. 1 other matter on your desk could use one."

Faults:
- `president-Office-1280-window`: the densest first view of the batch. Six option cards, the second row cut by the bar mid-sentence ("Avery Zimmer will be a little warmer toward"), and the left list wraps each item to three or four lines ("Executive / before advancing / Budget season: / FY2028"). Fix: at this height put "before advancing" on the kicker line and trim option text to two lines. −0.3
- `president-Office-1440-part1`: uneven option cards. Three show consequence lines (Consult, Wait and watch) and three show none (Deploy, Sanctions, Diplomatic effort), so it looks as if those cost nothing. Fix: one consequence line on each. −0.2
- Same card: "starts the 60-day clock" is unexplained on the card itself (the explanation is behind the closed "The law and why it matters"). Fix: "starts the 60-day War Powers clock". −0.1
- `president-Office-1440-part2`: "Your constituency: the whole nation" unframed, as in the other roles. −0.1

### Citizen: 3.5
**Best:** `citizen-Office-1440-window`: "The ballot is not open to you yet · 0 of 50 signatures. This is the last quarter to file." with the gold "Collect signatures · 1 slot" button. One obvious next move; the four "Steps to the ballot" back it up.

Faults:
- `citizen-Office-1440-part1`: three buttons lead to much the same place ("Collect signatures · 1 slot", "See your choices", "Open the Elections tab"). Fix: keep the gold one and one secondary. −0.1
- Same slice, "Grassroots network": the "Party allies" bar is almost invisible at zero (very dim track). Fix: lighter track. −0.1
- Same slice: the briefing body is set in the serif face, while the other three roles' briefings are sans. Nit. −0.05
- `citizen-Office-1280-window`: "Volunteer organization" wraps to two lines and the bar is short; fine, but cramped. −0.05

### Office overall: 3.4
Changes that would raise it most:
1. At 1280×720, make the decision card fit: consequences of at least the first row of options visible above the bar (legislator, President).
2. Give every President option a consequence line.
3. Frame the "Your district / Your constituency" block like its neighbors, and move "Draft a bill" / "Write a request" onto the heading row.
4. Keep "In the papers" to current items, three across.
5. Fix the "good policing and good rehabilitation both" sentence and name the "60-day clock".

---

## Elections

### Legislator: 3.5
**Best:** the head-to-head bar "You lead by 31.0 points" with "Polling estimate, ±6.0 points. It cannot see turnout or late deciders.", then four plan cards with "Gain" and "Give up" in the same units. Fits at 1280 with the buttons visible.

Faults:
- `legislator-Elections-1280-part2`, Campaign trail tiles: "2% reached so far" next to "Visit … brings reach to 42%". A jump from 2 to 42 in one visit looks like a mistake even if it is intended. Fix: say "reach 2% → 42%" or explain the unit. −0.1
- Same slice, "What is moving the race": "Change: +3.1" over a chart line that looks flat (axis 30 to 70). Fix: tighter axis. −0.1
- `legislator-Elections-1440-part1`: "Nobody is running against you for the nomination" sits above a plan called "Win over the party". Not wrong, but a player may wonder why. One clause would settle it. −0.1
- Page is long (about 2,650 px) with "The polls and what moves them" open by default. −0.1

### Governor: 3.4
**Best:** "You could run for president in 2028." with "Look at the race for president" and the honest "Your term runs until the 2030 election, so you can also wait and build a war chest."

Faults:
- `governor-Elections-1440-part1`: "Not open to you in 2028" heading is jammed against the bottom of the President card with almost no gap. −0.1
- Same slice: the single office card stretches one Oval Office painting across the full width, a thin letterbox crop. Fix: cap the card width or use a side-by-side layout when there is only one. −0.1
- `governor-Elections-1440-part2`: the President detail is a wall of small text; "Your party's primary … you would get between 9% and 23%." and two long bullets sit above the two-column facts. Fix: lift the 9–23% estimate into a figure. −0.2
- `governor-Elections-1280-window`: the calendar grid is cut at the President row at the fold. Minor. −0.1
- Same slice: in "Political viability", four of six lines are "0 of N"; discouraging but true. No charge.

### President: 3.3
**Best:** `president-Elections-1440-window`: "You lead by 21.1 points", with "The other candidates share 39.5%, the dark part of the bar." It explains its own chart.

Faults:
- The page is four slices (about 4,000 px at 1440) with "The polls and what moves them" and "Rivals and endorsements" both open. Fix: open one, close the rest. −0.2
- `president-Elections-1440-part1`: "Win over the party: nobody more can be won over this quarter." "nobody more" is awkward. Fix: "no one else can be won over this quarter." −0.1
- `president-Elections-1440-part2`: "Since last quarter you were helped by endorsements (0.6), what your rivals did (4.4); hurt by record in office (0.4), in points of your primary share." Hard to parse; "helped by what your rivals did" needs a word of explanation. −0.1
- `president-Elections-1440-part2`/`part3`, rival rows: the share bar is a tiny stub at the far right with a wide empty middle; the eye cannot connect name to number. Fix: wider bars next to the name. −0.1
- `president-Elections-1440-part3`, Battleground states: eight tiles in rows of five and three, leaving a gap. Fix: four and four. −0.05
- Same slice: "Rivals and endorsements" header says "nobody left to ask now" and the body repeats "No one else to ask right now." Repetition. −0.05

### Citizen: 3.5
**Best:** `citizen-Elections-1280-window`: the whole petition step fits the first view: "Collect 50 signatures to run for the state legislature", "0 / 50", and "You can finish this quarter: door to door three times (3 slots, free)."

Faults:
- `citizen-Elections-1280-part2`, office cards: "0 of 50 signatures. Open this office to collect them." but the detail below says "Collect them at the top of this page." Two different instructions. Fix: one wording. −0.1
- Same slice: "State legislative seat" wraps to two lines at 1280, so its badge and text sit lower than the two cards beside it. −0.1
- `citizen-Elections-1440-part2`, Legal eligibility: "Candidate petition signatures 0 / 50 signatures". Word repeated. −0.05
- `citizen-Elections-1440-part1`, petition options: "Volunteer teams" and "Petition firm" look almost as active as the two live cards; only the missing button says they are unavailable. Fix: dim them more. −0.1

### Elections overall: 3.4
Changes that would raise it most:
1. Shorten the President page: one section open by default.
2. Make the governor's President detail scannable (estimate as a figure, bullets shorter).
3. One petition instruction on the citizen page; fix the wrapped card title at 1280.
4. Clarify "2% reached so far" versus "brings reach to 42%".
5. Wording: "nobody more", the "helped by … what your rivals did" sentence.

---

## People

All four roles share one layout, so most faults are shared.

**Best (all):** the hero strip with the six people who run the chamber, and a role-aware prompt over the table: "Start with the Speaker" / "Find a mentor" (legislator), "See your cabinet" (governor, President), "Allies in your own party make you a stronger candidate. Start with your party's leader" (citizen).

Shared faults:
- `*-People-*-window`, left rail: "COMMITTEES 33 EACH" (37, 145 in the others) is cryptic. Fix: "33 members each". −0.1
- Table header: the column called "Standing" holds jobs ("Speaker", "Chair, Finance", "Works on housing"), not standing with the player. Fix: rename to "Role", or show the relationship. −0.15
- The "Wing" column is followed by a wide empty area on every row, and with no dealings there is no relationship information at all in the first view; the table reads as a plain directory. Fix: a fifth column ("With you: no dealings yet"), or widen name and role. −0.2
- `*-People-1280-window`: the hero drops the sentence "You have not dealt with any of them yet." and leader titles wrap unevenly ("Minority / leader", "Chair, / Finance" beside one-line "Speaker"). Only four and a half rows are visible. −0.15
- Hero shows six leaders while the rail says "All leaders and chairs 8". Small mismatch. −0.05

Per role:
- **Legislator 3.3.** `legislator-People-1440-part2-bottom`, "Working relationships": the four mentor candidates are packed with no divider, so "Progressive Caucus, community banker" runs straight into "Thea Mbeki". Fix: row gap or rule. −0.1
- **Governor 3.3.** No extra faults. Bottom view is tidy.
- **President 3.3.** The bottom view is the richest: "Closest so far · Avery Zimmer · cordial · +2", "What this chamber remembers". The bare "+2" has no unit. −0.05
- **Citizen 3.3.** Bottom view has only "Interest groups" under the table, seven of eight "neutral"; thin but honest.

### People overall: 3.3
Changes that would raise it most:
1. Add a "with you" column, or use the empty right side of each row, so the list is about relationships.
2. Rename "Standing" to match what it shows.
3. At 1280, keep the "You have not dealt with any of them yet." line and stop leader titles wrapping.
4. Spell out "33 members each".
5. Space the mentor rows.
