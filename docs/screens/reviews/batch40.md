# Batch 40 — independent picture review (Office, Elections, People × 4 roles × 2 widths)

Judged only from the pictures in /tmp/rev40 against RUBRIC.md and the reference `standard/life-before-politics.png`.
Score per cell = worse of the two widths, first view weighted most. All 61 slices were looked at.

## Scores

| Role | Office | Elections | People |
|---|---|---|---|
| Legislator | 3.4 | 3.5 | 3.3 |
| Governor | 3.4 | 3.3 | 3.2 |
| President | 3.4 | 3.4 | 3.2 |
| Citizen | 3.3 | 3.4 | 3.1 |
| **Page overall** | **3.4** | **3.4** | **3.2** |

No cut-off text, broken layout or unreadable text was found at either width. What keeps the pages under 3.5 is mostly wording contradictions, a few cramped spots at 1280 and weak page endings.

---

## OFFICE

### Legislator — 3.4
**Best:** the first view. A "Waiting on you (6)" list with faces on the left and a paper-style request ("Silas Ibarra wants your endorsement") with three choices and their consequences on the right. It tells the player exactly what to do.

Faults
1. `legislator-Office-1280-part1`, paper card: the three choices ("Endorse Silas Ibarra", "Endorse Taylor Patel instead", "Stay out of it") are dark header strips with no button look; nothing says "click here". At 1280x720 only the headers sit above the fold, the consequences are below. Fix: add a visible "Choose" button or hover/pressed styling to each; tighten the intro paragraph so the cards rise. (−1)
2. `legislator-Office-1280-part2`, "The people who matter": same card spells "healthcare" ("best known here for work on healthcare") and "health care" ("furthest apart on health care"). Pick one. (−0.5)
3. Same card, Speaker row: "You and Ada agree on foreign policy and trade: alliances and trade with standards." A sentence fragment, and an odd topic for a state Speaker. Rewrite as a full sentence and prefer a state subject. (−0.5)
4. Three names for the same money: top bar "Office budget $61k", briefing "Office budget grows by $30k a quarter", Staff card row "Office fund". Use one name. (−0.5)
5. Hero, right: "APPROVAL POINTS SINCE LAST QUARTER ▼ −1" is small caps in a dark box and reads awkwardly. Say "Job approval: down 1 point this quarter". (−0.5)
6. `legislator-Office-1440-part1`: under the collapsed "Your work in motion" strip the right column is empty for about 170 px while the left column continues. Open the strip by default when there is room, or move the briefing up. (−0.5)
7. Briefing: "a rally costs $44k" appears with no context next to staff facts. Drop or explain. (−0.3)

### Governor — 3.4
**Best:** "Budget season: FY2028" paper with one clear button ("Open the budget desk") plus the "Running the state government" panel (Departments 7, Orders 0, Court cases 0) all above the fold at 1440.

Faults
1. `governor-Office-1280-part2`, "Staff and budget" → "Office fund: Grows $152k a quarter; salaries take $38k. Savings cover 7 more quarters." The fund grows faster than salaries drain it, so "cover 7 more quarters" contradicts the same line. Also called "Discretionary fund" in the top bar and briefing. Fix the sentence (e.g. "$114k a quarter is left after salaries") and use one name. (−1)
2. `governor-Office-1440-part1`, hero: only "Governor · Michigan." under the name; the right two thirds of the banner is a very dark painting with nothing in it (the legislator and president show an approval box there). Add the same status line and approval box. (−1)
3. "Your work in motion": "No bill of yours is moving." but the agenda card says a governor sends "requests" to the legislature. Use "No request of yours is moving." (−0.3)
4. "The people who matter", Tomas Jensen: "agree on foreign policy and trade: alliances and trade with standards." Same fragment as above, odd for state politics. (−0.5)
5. Budget paper: "each step is about 4% of an area's spending" is jargon before the player has seen the budget desk. Say "each change moves a department's budget by about 4%". (−0.3)
6. `governor-Office-1280-part2`: left column ends about 80 px above the right; small ragged gap before "In the papers". (−0.2)

### President — 3.4
**Best:** "An ally asks for help" — two advisers quoted side by side, then six choices with slot costs. The most game-like screen in the batch.

Faults
1. `president-Office-1280-part2`, "What voters remember": "Voters gave their new President the benefit of the doubt (Q1 2027)" while the calendar says the presidential primaries are Q2 2028 and the Elections page calls it a re-election. A president facing re-election in 2028 was not new in 2027. Fix the date or the wording. (−1)
2. Same picture, "Office fund: Grows $228k a quarter; salaries take $57k. Savings cover 7 more quarters." Same contradiction as the governor. (−0.7)
3. `president-Office-1280-part1`: at 1280x720 only the first row of choices is in view; "Consult the leaders of Congress first", "Ask for fresh intelligence" and "Wait and watch" are below the fold, and the cards have no button look. Shorten the intro or put the adviser quotes in one row with smaller padding. (−1)
4. Paper footer: "If you never answer, it counts as waiting." Vague. Say what happens ("…it is treated as Wait and watch"). (−0.3)
5. `president-Office-1280-part3`, Minority leader: "What Ada wants there: nationalist: protect industry, avoid entanglements." Double colon. (−0.3)
6. "Running the federal government" sits at the very bottom of the right column here but near the top for the governor. Keep one place. (−0.3)

### Citizen — 3.3
**Best:** "Where to start" card: cream "PETITION DRIVE — The ballot is not open to you yet — 0 of 50 signatures" with a gold "Collect signatures · 1 slot" button. One obvious next step.

Faults
1. `citizen-Office-1440-part1`, steps list: step 3 says "Filing for the 2028 election is open now" directly under a card saying "The ballot is not open to you yet". Reads as a contradiction. Say "Filing is open, but you need 50 signatures first." (−0.7)
2. Briefing: "It leans R+1 … which leans D+1." Unexplained shorthand. Say "leans Republican by 1 point". (−0.5)
3. Step markers run "✓, 2, 3, i". The "i" looks like a mistake; use 4. (−0.3)
4. "Your crew": one dense paragraph ("Neighborhood canvass, Finance committee, Press and letters, Coalition liaison wait for a leader. The first can step up once your volunteer organization reaches 3 (now 1)…"). Make it four short rows with a status each. (−0.5)
5. Hero banner is almost black on the right; the painted house is barely visible. Lighten the scene or add a status figure there. (−0.5)
6. `citizen-Office-1440-part1`: the left column stops about 70 px before the right, then roughly 200 px of empty page. (−0.3)
7. The briefing here is in a serif face; the other three roles use the sans face for the same box. (−0.2)

**Office overall: 3.4.** Changes that would raise it most
1. Make decision choices look like buttons and get all of them above the fold at 1280x720.
2. Fix the money sentence ("Grows $X … salaries take $Y. Savings cover 7 more quarters") and use one name for the fund everywhere.
3. Fix the timeline wording for the president ("new President … Q1 2027") and the citizen ("filing is open now" vs "ballot is not open to you yet").
4. Give the governor and citizen hero banners the same content and brightness as the legislator's.
5. Clean the "people who matter" sentences (fragment "alliances and trade with standards", double colons, healthcare/health care).

---

## ELECTIONS

### Legislator — 3.5
**Best:** head-to-head panel: two large portraits, "You lead by 31.0 points", 65.5% against 34.5%, the margin of error stated, then the Campaign → Primary → Debate → Election track and four plan cards.

Faults
1. `legislator-Elections-1280-part1`, plan cards: the Gain / Give up columns are narrow, so notes wrap to four short lines ("if Silas Ibarra backs you: about one meeting, then ask"; "worth +0.1 points if spent well"). Put the note under the pair at full card width. (−1)
2. Fourth plan "Win over the party" is offered while the bar above says "Nobody is running against you for the nomination". Explain why it still matters or replace it. (−0.5)
3. `legislator-Elections-1280-part2`, chart "What is moving the race": an almost flat line on a 30–70 axis in a small box; the number says more than the picture. Give it more height or drop the fill. (−0.3)
4. Very long page; "The road ahead" table only appears after about 2,200 px. Acceptable while campaigning, but a jump link would help. (−0.2)

### Governor — 3.3
**Best:** "YOUR NEXT STEP — You could run for president in 2028." with one gold button, then the ten-year "Road ahead" grid with the small Michigan map.

Faults
1. `governor-Elections-1440-part1` and `-part2`: "Not open to you in 2028" is five tiles laid out 3 + 2 with an empty sixth place; tiles have different text lengths. Use one compact list or a 5-across row. (−0.7)
2. `governor-Elections-1440-part2`, "Legal eligibility": "✓ Term limits none reached". Clumsy. Say "No term limit reached". (−0.3)
3. Lower half is a wall of small text: "What the office does", "Legal eligibility", "The race", "Calendar", "Political viability" and a long "Holding you back" paragraph, with no art. Collapse "What the office does" and "Legal eligibility" when everything passes. (−1)
4. "Political viability: Long shot" lists "Years in public office: less than 1 of 9" and "Laws you got enacted: 0 of 3" in red circles just above "None of it is required"; then the gold "Declare candidacy…" button invites the player anyway. Put the estimate ("between 9% and 23%") next to the button so the risk is seen before clicking. (−0.5)
5. Footnote "Michigan: lower house 2-year terms, elected every even-numbered year; …" is small and dim. (−0.2)
6. About 200 px of empty page after "Your record and the map" at both widths. (−0.3)

### President — 3.4
**Best:** same strong head-to-head ("You lead by 21.1 points", 40.8% vs 19.7%, "The other candidates share 39.5%, the dark part of the bar") and the painted city / suburbs / rural campaign trail cards.

Faults
1. `president-Elections-1440-part2`: "Endorsements worth 0.5 points in November" (part 3) and "helped by endorsements (0.6) … in points of your primary share" (part 2) give two different numbers for endorsements without saying one is the primary and one the general. Label both. (−0.5)
2. `president-Elections-1440-part2/3`, rivals list: each row has text on the left, a number and a tiny bar (about 65 px) at the far right and a wide empty middle. Widen the bar to fill the gap. (−0.5)
3. Three near-identical lines under each rival ("Style: grassroots organization", "Strengths: well funded, a statewide profile.") repeat for four rivals; the list is long and samey. Merge to one line each. (−0.5)
4. Top bar "Campaign funds $0" and "You have no campaign money yet" for a sitting president with a 21-point lead looks odd next to plan cards that speak of "$37.6 million". Not wrong, but worth one explaining line. (−0.3)
5. Four slices long; "Your campaign team", the re-election box, "The road ahead" and "Campaign file" trail at the end with little hierarchy. (−0.3)

### Citizen — 3.4
**Best:** "Collect 50 signatures to run for the state legislature" with 0 / 50, a segmented bar, "You can finish this quarter: door to door three times (3 slots, free)" and four method cards; the red "LAST QUARTER TO FILE" gives real urgency. The six painted office cards below are the best art in the batch.

Faults
1. `citizen-Elections-1440-part3` / `-1280-part3`, "Incumbent: Hannah Nakamura (Democratic, 5 years in office) · barred by the 8-year term limit, in office since 2021". In Q4 2027, "since 2021" is about 7 years, not 5. Fix the count. (−0.7)
2. `citizen-Elections-1440-part1`: the method cards (Door to door, Petition rally…) have no button or "Do this" label; only the first has a green fill. Add a button per card. (−0.5)
3. "YOUR NEXT STEP" here is thin, small and unbolded; on the governor page the same label is bold with a diamond. Use one style. (−0.3)
4. The "0%" ring repeats "0 / 50" and "50 still needed" beside it. Drop one. (−0.2)
5. `citizen-Elections-1440-part2`, detail panel: the right column opens with a lone line "Rivals: No named challengers are known yet." with no heading, opposite the "What the office does" heading on the left. Move it into "The race". (−0.3)
6. "A district near yours (D+1)" — unexplained shorthand; also "Democratic" here but "Democrat" elsewhere on the page. (−0.3)
7. Office cards at 1440: text blocks differ in length so the first row leaves blank cream space under "State legislative seat" and "U.S. House". (−0.2)

**Elections overall: 3.4.** Changes that would raise it most
1. Shorten the office detail panel (governor, citizen): collapse the passed legal checks and "What the office does", and show the win estimate beside "Declare candidacy…".
2. Give the plan-card notes full width so they stop wrapping into four-line slivers at 1280.
3. Fix the incumbent years ("5 years in office … since 2021") and label the two endorsement figures.
4. Tidy "Not open to you in 2028" into one compact row or list.
5. Make every action card (petition methods) look clickable, and unify the "YOUR NEXT STEP" label style.

---

## PEOPLE

### Legislator — 3.3
**Best:** the banner: "People", "98 colleagues", the 46 D · 53 R bar and six leaders with portraits and roles; then tabs, filters, a committee/wing sidebar and a clean list with "Start with the Speaker" and "Find a mentor".

Faults
1. `legislator-People-1280-part1`, banner: role captions wrap unevenly ("Minority / leader", "Chair, / Finance", "Chair, / Education") next to one-line ones. Shorten ("Finance chair") or fix a two-line height. (−0.5)
2. Same picture, filter row: "Clear filters" touches the "DEALINGS" label with no gap. Add spacing or move "Clear filters" to the end. (−0.5)
3. Same picture, row Leah Bennett: the standing chip "Chair, Labor & Human Services" wraps into a two-line box, taller than its neighbors. Abbreviate ("Chair, Labor"), as the banner already does. (−0.3)
4. `legislator-People-1440-part1`: wide empty gap between "Standing" and "Wing"; only "Standing" is underlined in the header, so it is unclear which columns sort. (−0.3)
5. `legislator-People-1440-part2`, "Working relationships": four mentor rows all end "· could go either way". Repetitive; vary by person or show it once. (−0.5)
6. "Interest groups": seven of eight rows are a tiny grey bar and "neutral". Low information for the space. (−0.3)
7. Same picture: after the two bottom cards there is roughly 500 px of empty dark page before the bottom bar (more than the known thin band). If real, end the page sooner. (−0.5)

### Governor — 3.2
**Best:** same solid directory; "110 members", 63 D · 47 R.

Faults (in addition to items 1–4, 6, 7 above, which repeat here)
1. `governor-People-1440-part2`, "Working relationships": only two short paragraphs ("You are in your first year of public office." and "Record of working across party lines: none yet…"), leaving the left column empty beside a much taller right column. Fill with the governor's key people (Speaker, minority leader, cabinet) or merge the card. (−0.7)
2. A governor gets the same first view as a backbencher: nothing about the cabinet posts ("7 posts are empty" on Office) or who decides the governor's requests. Add an "Outside the chambers"/cabinet shortcut in the banner. (−0.5)

### President — 3.2
**Best:** the "Relationship" column appears ("Cordial +2 · 1 dealing") and the summary strip "Closest so far / Alliances / Rivalries" plus "What this chamber remembers".

Faults
1. `president-People-1280-part1`: with five columns the table is tight; Wing names wrap ("Mainstream / Democrats") and the "–" of the Relationship column sits right against them ("Progressive Caucus –"). Three standing chips wrap to two lines. Shorten wing names or drop the job line at this width. (−1)
2. Same picture, Avery Zimmer row: the small relationship bar sits on the header rule above "Cordial +2", looking detached from its row. Move it under the text. (−0.3)
3. `president-People-1440-part2`, "Working relationships": "You are in your first year of public office." for a President whose own Elections page says "RE-ELECTION CAMPAIGN OPEN". Contradiction. (−0.7)
4. The Relationship column is a column of dashes for all but one row. Show it only as a chip on rows that have a dealing. (−0.3)
5. Empty page tail as for the legislator. (−0.3)

### Citizen — 3.1
**Best:** the same clear directory, so a citizen can already see who runs the State House.

Faults
1. `citizen-People-1440-part2`: the page ends with a single half-width "Interest groups" card; the right half is empty, then a long empty tail. Add a "Who can help you get on the ballot" card (party allies 0, volunteers 1) or make the card full width. (−1)
2. `citizen-People-1440-part1`: "Open a row to read their file and ask for a meeting." and "Start with the Speaker" are the same prompts an office holder gets. Nothing says why a private citizen with "Party allies 0" should meet these people, though the Elections page says to "Meet fellow members of your party in the People tab". Put that advice here and offer "Start with your party's leader". (−0.7)
3. Banner caption and chip wrapping, filter-row crowding at 1280 as for the legislator. (−0.5)

**People overall: 3.2.** Changes that would raise it most
1. Fix the bottom of the page for every role: balanced cards (no half-empty row), real content in "Working relationships", and no long empty tail.
2. Fit the 1280 layout: fixed-height banner captions, a gap before "DEALINGS", short chip and wing names, more room for the five-column table.
3. Make the page speak to the role: cabinet and legislative leaders for governor and president, party allies and a first contact for the citizen.
4. Remove the wrong "first year of public office" line for the president and the repeated "could go either way".
5. Replace the dash-filled Relationship column and the all-"neutral" interest-group bars with something that only shows when there is news.
