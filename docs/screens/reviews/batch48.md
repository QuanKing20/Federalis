# Batch 48 — Elections and People, four roles, two sizes

Reviewer: fresh, pictures only (no code, no other reports). Scale: RUBRIC.md, worse of the two sizes.
Standard compared against: `standard/private-meeting.png`, `standard/life-before-politics.png`.
All 54 pictures in /tmp/rev47 were opened (`citizen-People-1440-part2-stand.png` and `...part3-bottom.png` are the same file, byte for byte).

## Plain answer first

- **Broken:** nothing. No dead-looking control, no wrong page, no cut-off content at either size.
- **Unreadable:** nothing. Smallest text (timeline legend, fine print under "Withdraw") is still legible at 1280.
- **Contradictory:** one real case, citizen Elections, U.S. Senate (below). Two soft ones (president's timeline, mentor wording).
- **False-looking:** three small ones: citizen People says "Laws you pass, votes you cast"; U.S. House committees carry state-style names; a president is offered "State House / State Senate" tabs with no state.
- Facts I could check from the pictures are right: electoral votes of all eight battleground states, Ohio and Michigan U.S. Senate years, governor years, Ohio's 99 and Michigan's 110 House seats, primary shares summing to 100.0, "$28k more" = $33k − $5k, Ohio filing and primary dates.

## Scores

| Page | Legislator | Governor | President | Citizen | Overall |
|---|---|---|---|---|---|
| Elections | 3.5 | 3.4 | 3.4 | 3.4 | **3.4** |
| People | 3.4 | 3.3 | 3.3 | 3.2 | **3.3** |

Both pages look finished and belong to the same game as the standard. Neither reaches it fully: Elections is close (art, hierarchy, honest numbers); People is a well-made directory but its lower half is plainer and a few sentences do not fit the role.

---

## ELECTIONS

### Legislator — 3.5
**Best:** the fold (`legislator-Elections-1440-window.png`). Two portraits, "You lead by 31.0 points", the margin of error in words, the four-step calendar, then four plan cards each with Gain / Give up. A player knows where they stand and what to do in one look. Matches the standard.

Faults:
1. `legislator-Elections-1440-part1.png`, top strip: "Few voters know your name yet: 8% in your district." directly above "You lead by 31.0 points … 65.5%", for a sitting State Representative. Looks false at first sight (the reason, the district's lean, is three lines lower). Cost: small doubt about the numbers. Fix: join them, e.g. "Only 8% know your name; the district's lean is carrying you."
2. `legislator-Elections-1280-window.png`: the four "Choose this plan" buttons sit half under the bottom bar; at 1440 they are fully visible. Cost: small, the page scrolls. Fix: trim about 30 px (the card padding above the buttons) at 1280.
3. `legislator-Elections-1440-part2.png`, "The polls and what moves them": the right column ends after one log line ("Q2 2027 the campaign for your seat in 2028 begins", no capital letter) and the chart is a nearly flat line on a 30–70 axis. Cost: the one open panel is the dullest part of the page. Fix: capitalise the log line; tighten the axis to the data.
4. Same picture, "Rural areas": "Canvass under 0.1 points" is offered as an equal button beside moves worth 0.5. Cost: tiny. Fix: mark it "hardly worth a slot".
5. `...-part2.png` timeline: the row is "STATE HOUSE OF REPRESENTATIVES" while the headline above says "state legislative seat" and the status strip "state legislative race". Cost: tiny wording inconsistency. Fix: one name.

### Governor — 3.4
**Best:** "YOUR NEXT STEP — Build for 2030, when your seat is next on the ballot." with two clear buttons, and the painted Oval Office card for the one office open in 2028 (`governor-Elections-1440-part1.png`). The viability checklist ("2 of 6 in place", "Holding you back: Laws you got enacted") is honest and tells the player what to do.

Faults:
1. `governor-Elections-1440-window.png` / `-1280-window.png`: the same sentence twice in a row: headline "Build for 2030, when your seat is next on the ballot." and, right under it, "Your seat is next on the ballot in 2030". "Filing closes in 2 quarters (April 25, 2028)" also appears twice on part1, and "Raise money (1 slot)" twice on the page. Cost: the first screen reads repetitive. Fix: retitle the timeline "The next ten years" and keep the filing date once.
2. `governor-Elections-1440-part2.png`, Calendar: "Filing: open until April 25, 2028" beside "Your party's primaries: decided by Q2 2028" and "Your first contest is the Democratic primary, in 2 quarters". Filing closing in the quarter the primaries end looks odd. Cost: small doubt. Fix: show the date of the first primary.
3. Same picture: "Potential opponents" lists three (D) and three (R) in one grid under a party-primary paragraph. Cost: small; unclear who is faced when. Fix: two short rows, "In your primary" and "Likely in November".
4. Same picture: "Outlook: Competitive — … your own standing: long shot." Two verdicts in one line. Fix: "The country is closely divided. You are a long shot."
5. `governor-Elections-1280-part2.png`: the page ends with about 150 px of nothing after "Your record and the map". Not a fault by your list, noted only.

### President — 3.4
**Best:** the three-part bar (`president-Elections-1440-window.png`) with "The other candidates share 39.5%, the dark part of the bar." It adds up with the rivals table (16.3 + 13.7 + 9.5), and the battleground tiles with correct electoral votes look like a real campaign desk.

Faults:
1. `president-Elections-1440-part3.png`, The Road Ahead: 2032 and 2036 are drawn as "Barred by law" under "You hold this office; a President can win it twice", while the legend says "Eligibility is shown as of today". As of today (first term) 2032 is barred only if 2028 is won. Cost: small contradiction. Fix: "2032: barred if you win in 2028", or a different mark.
2. Same picture: a ten-year grid with a single row, and "Look at another office" offered to a sitting president. Cost: the block looks empty and the button is odd. Fix: collapse it to one line for a president.
3. `president-Elections-1440-part2.png`, rivals table: four rivals each "Statewide figure from …", two "Style: grassroots organization", two "Style: hard-hitting attack campaign", four "well funded". Cost: rivals read as one template; in the standard every person has a distinct voice. Fix: one distinguishing fact each (office held, signature issue).
4. `president-Elections-1440-part1.png`: "Win over the party: no party leader is left to ask this quarter." sits loose under the card legend in body text with a link. Cost: small, looks like a leftover. Fix: make it a fourth-row note inside the card frame or a greyed fifth card.
5. `president-Elections-1440-part2.png`: header says "Rivals and endorsements — nobody left to ask now", then "Everyone who would back you today has been asked." and (part3) "You have four." Three sentences for one fact. Fix: "4 endorsements; nobody else would back you today."

### Citizen — 3.4
**Best:** the best fold of the batch at both sizes (`citizen-Elections-1280-window.png`): "Collect 50 signatures to run for the state legislature", "0 / 50", "You can finish this quarter: door to door three times (3 slots, free).", two live buttons, two locked ones with the reason ("Needs 4 volunteers", "Need $28k more"). The six painted office cards (`citizen-Elections-1440-part2.png`) are at the standard. The fold alone is 3.7; the fault below pulls the page down.

Faults:
1. **Contradiction.** `citizen-Elections-1440-part1.png` timeline row "U.S. SENATE — From 2028, when you are old enough (30)" with 2028 marked "Open once you pay or collect signatures"; `citizen-Elections-1440-part2.png` card "U.S. Senate — Cannot run yet — You must be 30 to run for U.S. Senate". Same page, same year, opposite answers. Cost: the player cannot tell whether the Senate is possible in 2028. Fix: make both say the same thing (if the age is reached before the term starts, the card should say "Open: you turn 30 before the term begins").
2. `citizen-Elections-1440-part3.png`: "Constituency: The district next door (D+1), in Ohio: you would move there to run" while Legal eligibility says "resident of the state and district". Cost: puzzling; why not my own district? "D+1" is jargon. Fix: one sentence of reason ("Your own district's seat is not open; the one next door is") and "leans Democratic by 1 point".
3. `citizen-Elections-1440-part2.png`: the first card is "State legislative seat" next to "State Senate"; the legislator's page calls the same thing "State House of Representatives". Cost: small confusion. Fix: "State House".
4. `citizen-Elections-1440-part1.png`: "Petition firm … +60 … Save time but lose favorability." does not say how much. Cost: tiny. Fix: give the size.

**Elections overall: 3.4.** Strong folds in all four roles, real art, numbers that add up. Held under 3.5 by the Senate contradiction, repeated sentences on the governor's fold, template rivals, and plain lower sections.

---

## PEOPLE

Shared by all four roles (counted once in the overall):
- A. `*-People-*-part3-bottom.png`, Interest groups: "leans your way" (Labor Federation) has its marker at the centre, looking the same as "no view yet"; "supports you" (Teachers' Union) is a small green block just right of centre. Cost: the bar adds nothing to the words. Fix: move the marker by the real amount, or drop the bar when it is under a visible step.
- B. Header strip order "Finance, Labor, Education, Health" differs from the list under "Leadership first" (legislator: Finance, Health, Education, Labor; governor: Health, Finance, Labor, Education; citizen: Infrastructure, Housing, Labor, Education). Cost: small; the eye looks for the same order. Fix: one fixed chair order.
- C. At 1280 the fold shows five people (`*-People-1280-window.png`); header, tabs and filters take about 295 px. Cost: small. Fix: put the filter row on the tab row, or shrink the banner by 30 px at this height.
- D. The lower half (People to start with, Interest groups) is tidy but plain next to the standard; cards say only "You agree on public spending / Open their file" with no person's voice.

### Legislator — 3.4
**Best:** the table (`legislator-People-1440-window.png`): portrait, name, former job, party, role chip, wing, and a plain "Agree on taxation / Differ on wages and unions" for all 98 colleagues, with "Start with the Speaker" and "Find a mentor" above. Clear purpose, readable at both sizes.

Faults:
1. `legislator-People-1440-part2-stand.png`, Working relationships: "Mentor: none. … They want to see you deliver first." followed by four "Ask to mentor you (1 slot)" buttons. Cost: reads as "asking will fail", yet the buttons invite it. Fix: say the odds ("Asking now costs a slot and may be refused until you pass a bill").
2. Same picture, "Constituents who wrote": the button "Answer on your desk" sits above the list, and the row ends in a bare "waiting". Cost: small; the action is not attached to the person. Fix: put "Answer" on the row.
3. `legislator-People-1440-window.png`: "Agree on foreign policy and trade" as the one fact about an Ohio State House Speaker. Cost: small, looks off for a state chamber. Fix: prefer a state issue when the person is a state official.
4. Same picture: Dwight Osei and Harold Osei are both "district aide", both Mainstream Republicans, both chairs (names are not mine to judge; the identical job is). Cost: tiny. Fix: vary the former job among leaders.

### Governor — 3.3
**Best:** role-fit top line "The chairs decide if your requests are heard." with "Start with the Speaker" and "See your cabinet" (`governor-People-1440-window.png`).

Faults:
1. `governor-People-1440-part2-stand.png`: "Hardest to win in your party — Joan Ruiz — You differ on taxation", while her row in the list (`...-window.png`) shows a green dot "Agree on public spending". Cost: small mixed signal. Fix: in the list show the issue that defines the relationship, or both.
2. Below the list a governor gets only three cards, one waiting letter and the interest groups; nothing on the cabinet, legislative leaders' standing with the governor, or other governors (`governor-People-1440-part3-bottom.png`). Cost: the page feels like the legislator's page with one panel removed. Fix: a "Your administration" strip of four cabinet faces with one line each.
3. Shared faults A to D.

### President — 3.3
**Best:** "Closest so far — Avery Zimmer — cordial" plus "What this chamber remembers: Q2 2027 Avery Zimmer endorsed your campaign", and the row note "Endorsed your campaign." (`president-People-1440-part2-stand.png`, `...-window.png`). The page shows a relationship with a past.

Faults:
1. `president-People-1440-window.png`: tabs "State House" and "State Senate" for a President in Washington, D.C., with no state named. Cost: looks like a leftover. Fix: hide them or label them with the home state.
2. Same picture: U.S. House committees "Finance & Revenue", "Labor & Human Services", the same names as in the Ohio and Michigan houses. Cost: false-looking to anyone who knows Congress. Fix: federal names (Ways and Means, Education and Workforce, Energy and Commerce …).
3. `president-People-1280-window.png`: "nurse practitioner · Connecticut" wraps to two lines and the first row carries a third ("Endorsed your campaign."), so row heights differ (about 95 px against 58 px); at 1440 "hospital administrator ·" wraps into the bottom bar. The Speaker and the Minority leader are both "nurse practitioner". Cost: the list looks uneven. Fix: state on the right as a small tag, one line per row.
4. `president-People-1440-part2-stand.png`: "cordial" alone, lower case, where the other cards have a sentence. Fix: "Cordial: endorsed your campaign".
5. Shared faults A to D.

### Citizen — 3.2
**Best:** the right framing for someone with no office: "Allies in your own party make you a stronger candidate." and "Start with your party's leader" (`citizen-People-1440-window.png`); "Show the other 39 — Or search by name above." is a clean end to the list.

Faults:
1. `citizen-People-1440-part2-stand.png`, Interest groups: "Laws you pass, votes you cast and promises you keep on these move them." A private citizen passes no laws and casts no votes. Cost: false for this role. Fix: "What you organize, say and promise moves them."
2. Same picture, top edge: the table header (Name / Party / Role / Wing / You and them) is half hidden under the top bar and printed over the last row ("Role" on "Works on healthcare", "Wing" on "Mainstream Republicans"). Cost: a messy strip whenever the list is scrolled to its end. Fix: pin the header fully below the top bar with a solid background.
3. Same picture, People to start with: two of three cards give the same reason, "You agree on civil liberties". Cost: small. Fix: pick different issues for the two cards.
4. The citizen has no dealings with anyone and nothing on the page says how to get a first meeting beyond one button; the Elections page says "a meeting takes a schedule slot until they trust you". Cost: small. Fix: repeat that one line here.
5. Shared faults A to D.

**People overall: 3.3.** A good, readable directory with real state in every row and correct chamber sizes. Below the standard because the lower half is plain, three sentences do not fit the role, and the one drawn measure (interest-group bar) does not show what its label says.

---

## Five changes that would raise People (the lower page) the most

1. **Make every sentence fit the role.** Citizen: replace "Laws you pass, votes you cast…"; President: hide or name the state tabs and give Congress federal committee names; Legislator: reconcile "They want to see you deliver first" with the four "Ask to mentor you" buttons.
2. **Make the interest-group bar tell the truth.** "leans your way" must sit visibly right of centre, "supports you" further; otherwise remove the bar.
3. **Give the lower half a voice.** In "People to start with", add one line in the person's own words or one concrete fact (a bill, a district) and put the action on the card ("Ask for a meeting · 1 slot"), as the private-meeting standard does.
4. **Even out the list.** One line per row at both sizes (state as a tag), one fixed order of chairs in the strip and the list, a varied former job among the leaders, and a table header that pins cleanly under the top bar.
5. **Add what the office adds.** Governor and President: a short "Your administration" strip of cabinet faces; put "Answer" on the constituent's row; at 1280 merge the filter row into the tab row so seven people show instead of five.
