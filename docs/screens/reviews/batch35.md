# Batch 35 — fresh visual review (pictures only)

Reviewer saw only the pictures in /tmp/rev (first views at 1440 and 1280, whole pages at 1280, cut into strips in /tmp/rev-crops) and the reference "Life before politics". No code or earlier report was read. Scores are 0–4 in steps of 0.1, the worse of the two sizes. In every case 1280x720 was the worse or equal size; no page was broken at 1440.

## Scores per role and page

| Page | Legislator | President | Governor | Citizen | **Page score (lowest)** |
|---|---|---|---|---|---|
| Executive | 3.3 | 3.3 | 3.3 | – | **3.3** |
| Stories | 3.6 | 3.6 | – | 3.4 | **3.4** |
| Laws | 3.5 | – | – | 3.5 | **3.5** |
| History | 3.6 | – | – | 3.6 | **3.6** |
| Office | 3.4 | 3.3 | 3.4 | 3.3 | **3.3** |
| Elections | 3.4 | 3.2 | – | 3.0 | **3.0** |
| Chamber | 3.5 | 3.5 | 3.5 | – | **3.5** |
| People | 3.4 | 3.1 | – | – | **3.1** |

Pages at goal: Laws, History, Chamber. Under goal: Executive, Stories (citizen only), Office, Elections, People.

General remark: the first views are strong almost everywhere (clear title, painted backdrop, one obvious next action). Nearly every lost point is further down the page: wrong or contradictory facts, text written for a different office, repeated lines, and a few 1280 wrapping faults.

## Faults on everything under 3.5

### Executive — 3.3 (legislator 3.3, president 3.3, governor 3.3)
- **Broken word in a card title (1280).** Cabinet card "Transportation" is split as "Transportati / on" (legislator first view, top-right card; same card in the cabinet grid lower on the president and governor pages). Fix: stop mid-word breaking in the card title and let the title use the full card width (put it above the portrait, or drop the size one step at this width).
- **Uneven cabinet cards (legislator, 1280).** Party badge sits beside the name on some cards (Housing, Justice) and on its own line on others (Education, Labor); the Lieutenant Governor card has a large hole in the middle with "How that works" at the bottom. Fix: always put the badge on the same line position; fill the Lieutenant Governor card to the same pattern as the others.
- **Grey silhouette heads (president, governor).** Posts held by an acting official show a flat grey silhouette beside painted portraits, which looks unfinished. Fix: give acting officials a painted portrait, or a designed "Acting" seal tile.
- Smallest change to reach 3.5: fix the "Transportati on" split and the badge placement.

### Stories — 3.4 (citizen 3.4; legislator and president 3.6)
- **Citizen, corner badge "NO PLAN"** (top right of the story panel): reads like an error, not a status. Fix: "No deadline" or "Not started".
- **Citizen, "Who is in it":** a reporter is shown as "Toward you: hostile" although the page says nobody knows you yet. Fix: show "Has not met you" until there is a real dealing.
- **Citizen, bottom of the panel (1280 and 1440):** "What is at stake" is one long paragraph squeezed in a narrow left column while the right half of the panel is blank. Fix: let that paragraph run the full panel width, or break it into a short list.
- Smallest change to reach 3.5: reword the badge and widen the "What is at stake" text.

### Office — 3.3 (legislator 3.4, president 3.3, governor 3.4, citizen 3.3)
- **President: Casework card says "Nobody has written to the office yet this term"**, while the People page lists nine constituents "waiting". Contradiction. Fix: one count, used by both.
- **President: "Staff and budget"** line "+$228k a quarter · salaries $57k · 7 quarters of payroll in the bank" is bookkeeping shorthand; "3 of 4 staff" is tiny with a "?" hanging off-line beside it. Same tiny "0 of 4 staff ?" line on the legislator page. Fix: one plain sentence ("Your fund grows by $228k a quarter after $57k in salaries") and set the staff count at body size with the "?" aligned.
- **All office-holders: "Recently" list** (bottom right) is set much smaller than everything else on the page, and the column under it is empty for a long stretch beside the left column. Fix: body-size text; move "Recently" up or balance the two columns.
- **All roles: the career strip** ("NOW … ELECTION DAY 2028") is a full-width box that is almost entirely empty line. Fix: halve its height or fold it into the header.
- **President and governor: initials circles** ("IZ", "LM") stand next to painted portraits in "The people who matter". Fix: painted portrait for everyone shown there.
- **Legislator: Casework** says "1 still waiting" while the "Waiting on you" list shows two constituent items. Fix: same count.
- **Citizen (1280): "Your platform" row** wraps to "Education, healthcare · 2 of / 3". Fix: keep "2 of 3" together (no-wrap) or shorten the label.
- **Citizen: three overlapping calls to action** stacked in the left column (Open your desk, Read briefing, Collect ballot signatures, Open the Elections tab), and the line "Hover a bar for what it measures" tells the player how to use the interface. Fix: one primary button per card; replace the hover instruction with the meaning itself.
- **Citizen: facts disagree with the Elections page** (see Elections).
- Smallest change to reach 3.5: fix the casework contradiction, the staff line and the "Recently" text size; fix the citizen "2 of 3" wrap.

### Elections — 3.0 (legislator 3.4, president 3.2, citizen 3.0)
- **Citizen: the district lean contradicts itself.** "The race" box: "Constituency: Cedar Ridge, R+1", and the very next line "the electorate leans toward your party (D+1)" (player is a Democrat). The Office briefing says it "leans Republican by 1 point; it is against your party." Fix: one number, one sentence, everywhere.
- **Citizen: the incumbent contradicts itself.** Elections says "Incumbent: Hannah Nakamura (Democratic, 5 years in office) · barred by the term limit, so the seat is open"; the Office paper says "the seat belongs to Morgan Ellison (R)". Fix: name the same person on both pages.
- **Citizen: large blank block** in the left column under "Legal eligibility" while the right column runs on through "The race" and "Calendar". Fix: move "The race" or "Calendar" into the left column.
- **Citizen: awkward eligibility lines** — "Resident of Ohio met — Your character is a lifelong resident of Ohio", "Minimum age 29 / 18". Fix: "Lives in Ohio: yes", "Age 29 (minimum 18)".
- **President: campaign log repeats the same sentence three times** ("Quinn Quigley answers your publicity with a press tour", Q2, Q3, Q4). Fix: vary the line or merge into one entry "three quarters running".
- **President: chart under the national primary standing is labelled "Polling in Ohio 40.2"** while the headline above it says 40.8% — a state chart in a presidential race with a different figure and no explanation. Fix: chart the national primary share, or title it clearly as one state.
- **President: battleground buttons (Ads / Attack) are all greyed with no reason shown** (funds are $0), and the "Win over the party" plan card is empty with a disabled button. Fix: print the reason on the row ("Needs $… — raise money first").
- **President and legislator: "You are filed for it at the deadline without doing anything."** Clumsy. Fix: "You are entered automatically at the deadline."
- **Legislator: the same fact twice in the first view** — "Nobody has filed against you for the nomination" under the bar and the headline "Nobody is running against you for the nomination" directly below. Fix: drop the sentence under the bar.
- Smallest change to reach 3.5: make the citizen lean and incumbent agree across pages and fill the blank column; de-duplicate the president log and label the chart; remove the legislator repeat.

### People — 3.1 (legislator 3.4, president 3.1)
- **President: the bottom-left panel is written for a new legislator.** "Mentor: none. A senior member of your party can teach you how the chamber works and vouch for you, and will speak for you if you run for higher office", and "0.8 years in your current stint, which sets your seniority". Wrong content for a President. Fix: hide Mentor and seniority for executive offices.
- **President: "Constituents who wrote" lists nine people as "waiting"**, against the Office page's "Nobody has written". Fix: same source as Office casework.
- **President: relationship cell "Neutral +2 · 1 on record"** (first row) is cramped shorthand under a thin bar. Fix: "Neutral · 1 dealing".
- **Both roles: square initials tiles** (two letters on a flat colour) appear in the list among painted portraits lower on the page. Fix: painted portraits for all rows.
- **Both roles: a very long page** (over 5,000 px) with empty space beside the lower panels. Fix: page the list or cap it with "Show more".
- Smallest change to reach 3.5: remove the Mentor/seniority text for executives, reconcile the constituent count, and replace the initials tiles.

## Pages at 3.5 or more — small nits only
- **Laws 3.5:** "Start with this bill" looks like a text link rather than a button; initials tiles ("YY", "TT") among portraits in "Closest to becoming law".
- **Chamber 3.5:** all six committee cards show the identical split (e.g. "D 15 · R 18", "D 87 · R 58"), which reads as copied; "Caucuses" is an empty stub card; "Who leads" has three cards and a hole at 1280.
- **History 3.6, Stories (legislator, president) 3.6:** nothing worth fixing.

## Ten faults most worth fixing (all pages)
1. Citizen Elections/Office: district lean stated three ways (R+1, "toward your party (D+1)", "leans Republican… against your party").
2. Citizen Elections/Office: two different incumbents for the same seat (Hannah Nakamura, D, term-limited vs Morgan Ellison, R).
3. President People: Mentor and seniority text meant for a new legislator shown to a President.
4. President Office vs People: "Nobody has written to the office" against nine constituents "waiting" (and legislator "1 still waiting" against two on the desk).
5. Executive, all roles at 1280: card title split "Transportati / on".
6. President Elections: the same campaign-log sentence three times.
7. President Elections: greyed Ads/Attack buttons and an empty disabled plan card with no stated reason; chart "Polling in Ohio 40.2" under a 40.8% national figure.
8. Initials tiles and grey silhouettes beside painted portraits (People lists, Office "people who matter", Executive acting heads, Laws bill list).
9. Office, all roles: tiny "Recently" text, tiny "n of 4 staff ?" line, bookkeeping shorthand in "Staff and budget", and the mostly empty career strip.
10. Citizen pages: blank half-panels (Elections under "Legal eligibility", Stories beside "What is at stake"), the "2 of / 3" wrap at 1280, and the "NO PLAN" badge.
