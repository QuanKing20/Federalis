# Batch 47 — Elections and People, four roles, two sizes

Independent review from pictures only (/tmp/rev47). All 56 pictures were viewed, plus the two standard pictures (private meeting, Life before politics). Scale: RUBRIC.md, worse of the two sizes, first view weighted most.

## Scores

| Page | Legislator | Governor | President | Citizen | Overall |
|---|---|---|---|---|---|
| Elections | 3.4 | 3.2 | 3.2 | 3.4 | **3.3** |
| People | 3.3 | 3.2 | 3.0 | 3.1 | **3.1** |

Nothing is broken or unreadable on either page at either size. No text is cut off, no control looks dead. There is one real contradiction (citizen Elections, U.S. Senate age dots), one misleading-looking figure (president Elections, red "Give up $37.6 million" with $0 funds), one timing wording clash (president Elections, primaries "next quarter" vs "Q2 2028"), and one layout slip at 1280 (president People, fourth "stand" card drops onto a second row). Facts I could check look right: Ohio House 99, Michigan House 110, U.S. House 435, Ohio and Michigan Senate-seat years, governor years, 270 of 538, November 7, 2028.

Against the standard: Elections is close to it at the top of the page (head-to-head card, plan cards, citizen signature step, office picture cards) and falls below it lower down, where it turns into plain text tables. People is a well-made directory but is a table with small portraits and a text-only lower half; it does not reach the standard's "one strong picture, one clear choice" feel.

---

## Elections

### Legislator — 3.4
**Best:** the first view. "You lead by 31.0 points" between two portraits, the Campaign → Primary → Debate → Election track, and four plan cards each with Gain / Give up in plain words. The player knows where they stand and what to choose in one look, at both sizes.

Faults
1. `legislator-Elections-1440-part1.png` / `1280-part1.png`, top strip: "Few voters know your name yet: 8% in your district." directly above "You lead by 31.0 points … 65.5%". A sitting representative known to 8% but winning by 31 reads as false, even if the model allows it. Cost: medium (trust in the numbers). Fix: for an incumbent, word it as what it means ("Most voters choose the party here; only 8% know you by name") or do not lead the page with it when the race is safe.
2. `legislator-Elections-1280-window.png`: the four "Choose this plan · 2 slots" buttons sit exactly on the bottom bar, half covered (fully visible at 1440). It scrolls, so not broken, but the main action of the page is the one thing clipped at the smaller size. Cost: small-medium. Fix: at 720 high, shorten the cards (drop the two-line intro or the sub-lines under Gain/Give up) so the buttons clear the bar.
3. `legislator-Elections-1440-part1.png` y≈1050 and `1280-part1.png` y≈1065: a dark stub strip hangs under the "Choose a plan" panel before "Or choose each move yourself" (panel edge and a darker band do not line up). Cost: small, looks unfinished. Fix: remove the band or give the panel a clean bottom edge.
4. `legislator-Elections-1440-part2.png`, "What is moving the race": the chart sits in a flat grey box with an almost flat line and three ticks; plainest element on the page. Cost: small. Fix: match the panel color, mark the election date and the ±6 band.
5. Same picture, "Campaign log": "Q2 2027 the campaign for your seat in 2028 begins" starts lower-case. Cost: tiny. Fix: capital and period.
6. `legislator-Elections-1440-part2.png` Road ahead: the row is "STATE HOUSE OF REPRESENTATIVES" under the heading "You are running for a state legislative seat"; the citizen's same row is "STATE LEGISLATIVE SEAT". Cost: tiny. Fix: one name.
7. Campaign trail cards (`part2`): "2% reached so far" beside "Visit … brings reach to 42%". A single visit moving reach from 2% to 42% looks too easy / odd. Cost: small. Fix: check the number or explain it ("a visit reaches about 40% of the city precincts once").

### Governor — 3.2
**Best:** "YOUR NEXT STEP — Build for 2030, when your seat is next on the ballot." with one gold button, and the Road ahead grid right under it. An off-year page that still tells the player what to do. The Oval Office card is good art.

Faults
1. `governor-Elections-1440-part2.png` / `1280-part2.png`, President section: the lower half of the page is a wall of text — a five-row "Not open to you in 2028" table, two bullet paragraphs, "The race", "Calendar", and a six-line viability list — all same size, no picture, no emphasis. This is where the page drops below the standard. Cost: medium. Fix: collapse "Not open to you in 2028" into one line with a "why" opener; turn the viability list into the same compact meter style used elsewhere; keep one headline number (9%–23% in the primary) large.
2. Filing deadline said three times: "Filing closes in 2 quarters (April 25, 2028)" in the next-step card, again under "One office is open to you in 2028", and again "Filing: open until April 25, 2028" in Calendar (`1440-part1`, `1440-part2`). Cost: small (repeated text). Fix: keep it in the next-step card and the Calendar.
3. "Raise money (1 slot)" appears twice, gold in the next-step card and plain in the President section (`1440-part1`, `1440-part2`), without saying whether it is the same money. Cost: small. Fix: one button, or label the second "Raise money for a presidential run".
4. `governor-Elections-1440-window.png`: the "Advance a quarter" button and the top-bar meters are salmon/pink for the governor (green for legislator, gold for president). Salmon reads as a warning. Cost: small. Fix: pick a role color that does not look like an alert, or keep one color for the advance button.
5. `governor-Elections-1280-window.png`: Road ahead grid is cut after the Governor row; President row and the legend are under the bar. Scrolls, minor.
6. `1440-part2`, "Holding you back: Laws you got enacted (0 of 3). Send the legislature a request and win the votes for it. … Also short: Party colleagues who back you, Standing with your party's leaders, Years in public office." A run-on list of capitalized labels. Cost: tiny. Fix: plain sentence.

### President — 3.2
**Best:** the primary card: "You lead by 21.1 points", with "The other candidates share 39.5%, the dark part of the bar." Explaining the bar in one line is exactly right. The rivals list with portraits and "Style / Strengths" lines gives the opponents character.

Faults
1. `president-Elections-1440-part1.png` (and window, both sizes): plan cards show "Give up **$37.6 million**" (and "$18.8 million") in large red while Campaign funds are $0. The small "you could have raised" underneath is easy to miss; at a glance three of four plans look like they cost $37.6 million the player does not have. Cost: medium (misleading at first look). Fix: label it "Not raised" or "Instead of raising", smaller and not red; keep red for money actually spent.
2. Timing clash, same picture: "The early states vote next quarter" (Q1 2028) vs track "Primary Q2 2028", bottom bar "Next: Your party's presidential primaries · Q2 2028", and "2 quarters to go until the last primaries". A player cannot tell whether voting starts next quarter or in two. Cost: medium. Fix: track label "Primaries Q1–Q2 2028", bottom bar "Next: first primaries · Q1 2028".
3. `president-Elections-1440-part2.png`, rivals: descriptors start lower-case and repeat — "statewide figure from Michigan / Colorado / Maryland / Virginia", "Strengths: well funded, a statewide profile." four times over. The player's own line "President, public school teacher before politics" is capitalized. Cost: small-medium (generic people). Fix: give the real office ("Governor of Colorado", "U.S. Senator from Maryland"), capitalize, vary strengths.
4. `1440-part2`: "presence 2 of 100" in Cities, Suburbs and Small towns for a sitting president with "97% name recognition nationwide" (part1). Looks contradictory without a word of explanation on the card. Cost: small. Fix: call it "campaign presence" on the card, or start an incumbent above 2.
5. `president-Elections-1440-part3.png`, Road ahead: one row, mostly empty panel; 2032 and 2036 are shown as "Barred by law" rings while the footer says "Eligibility is shown as of today" (today the president has not won a second term). Cost: small. Fix: for a president, replace the grid with one line ("One more term is allowed; 2028 is your last race").
6. `1440-part3`: "Everyone who would back you today has been asked. … You have four." sits under a header that says "nobody left to ask now" and the cut heading "Endorsements worth 0.5 points in November" — it never lists the four. Cost: small. Fix: name them.
7. `1440-part1` y≈1055: same dark stub strip under the plan panel as the legislator page.

### Citizen — 3.4
**Best:** the next-step card: "Collect 50 signatures to run for the state legislature", a 0 / 50 meter, "You can finish this quarter: door to door three times (3 slots, free).", and four ways to do it with the two affordable ones lit and the two locked ones saying exactly what is missing ("Needs 4 volunteers", "Need $28k more"). This matches the standard. The six office picture cards with status tags ("Signatures needed", "Cannot run yet", "Not on the ballot") are also strong.

Faults
1. **Contradiction.** `citizen-Elections-1440-part1.png` / `1280-part1.png`, Road ahead: U.S. Senate row says "Cannot run yet: you must be 30" with grey "Cannot run yet" dots in 2028, 2030, 2034 and 2036. The page says the player is 29 ("Age 29", part2), so they are over 30 by 2030. The President row right below does project age ("From 2036, when you are old enough (35)", gold ring in 2036). Two rows, two rules. Cost: medium (a factual-looking error on the career map). Fix: project age on the Senate row too ("From 2030, when you are 30") and color 2030+ as open after signatures.
2. `citizen-Elections-1440-part2.png`, "What the office does": "Confirm or override the governor through the chamber." Unclear and not quite right for a state house seat. Cost: small. Fix: "Vote to override the governor's vetoes."
3. Same picture, "Constituency: The district next door (D+1), in Ohio: you would move there to run" — "D+1" is jargon, and moving districts is a big fact buried in a table row. Cost: small. Fix: "leans Democratic by 1 point", and say the move in the next-step card.
4. `1440-part2` lower half: same text-table look as the governor's office section (smaller cost here because the top of the page is so strong).
5. `citizen-Elections-1440-part2.png`: the U.S. Senate office picture is a near-black room; weakest of the six pictures beside the bright State Senate chamber. Cost: tiny.

---

## People

Shared by all four roles (counted once in each score):
- **Filters look like text boxes.** "All parties", "All relationships", "Leadership first" (every `*-People-*-window.png`) are plain rectangles with no arrow, sitting next to a real search field. A player cannot tell they are menus. Cost: medium. Fix: add a caret and a label ("Party", "Relationship", "Sort").
- **Two filters for the same thing.** "All relationships" and the "DEALINGS All / On record / None yet / Rivals" chips on the same row. Cost: small-medium (clutter, unclear). Fix: keep one.
- **"Clear filters"** is a full bright button when nothing is filtered. Cost: small. Fix: show only when a filter is on.
- **Few rows at first view at 1280**: header, tabs and filter rows take 300 px, leaving 5 people visible (`*-People-1280-window.png`); 7–8 at 1440. Cost: small-medium for a directory of 99–435 people. Fix: merge the tab row and filter row at 1280, or shrink the "People" header band.
- **Lower half is text only.** "Interest groups" (`*-part3-bottom.png`): six of eight say "no view yet", no icons, no hint what earns a view, nothing to click. The two meters ("supports you", "leans your way") are tiny bars with no ends labeled; "supports you" shows a mark barely off center. Cost: medium (the page ends flat, and identically in all four roles). Fix: small emblem per group, labeled meter ends (Opposes — Supports), and one line on how to move it ("File a housing bill to get the Realtors' attention").
- **"Constituents who wrote"**: one grey line with "waiting" at the far right and the "Answer on your desk" button floating above it, not on the row (`legislator-People-1440-part3-bottom.png`, `governor-People-1280-part3-bottom.png`). Cost: small. Fix: button on the row; show what they wrote about.
- "Role" column header is underlined like a link while the others are not (all window pictures). Cost: tiny. Fix: show a sort arrow instead.
- "Blue Dog Coalition" as a wing of a state house (`legislator-People-1440-part2-stand.png` rail, `governor-People-1440-window.png` Speaker row). It is a U.S. House caucus name; in Ohio or Michigan it looks imported. Cost: tiny-small. Fix: "Moderate Democrats" at state level.

### Legislator — 3.3
**Best:** the header: "98 colleagues and you", the 46 D · 53 R bar, and six leader portraits with their jobs; then "Open a row to read their file and ask for a meeting." with "Start with the Speaker" and "Find a mentor". Clear what the page is for and where to begin. The "Working relationships" panel with four "Ask to mentor you (1 slot)" buttons gives the page a real action.

Faults (beyond the shared ones)
1. `legislator-People-1440-window.png`: "You and them" shows one topic per person ("Differ on wages and unions"). Good, but with every row "not dealt with yet" the column is the only relationship signal and there is no standing meter like the private-meeting standard has ("Leaning Yea" bar). Cost: small. Fix: small warm/cold mark once dealings exist (may already appear; not visible in these pictures).
2. `legislator-People-1280-part2-stand.png`: mentor candidates wrap to two lines each ("Progressive Caucus, community / banker") and the "Record of working across party lines" sentence runs under the bar. Scrolls; small.

### Governor — 3.2
**Best:** role-aware prompt: "The chairs decide if your requests are heard." with "Start with the Speaker" and "See your cabinet". Header reads "110 members" (not "colleagues"), correct for a governor.

Faults (beyond the shared ones)
1. `governor-People-1440-part2-stand.png`: below the list the governor gets only the three "stand" cards, one constituent line and the interest groups. No "Working relationships"-type panel, so the page has no action below the table at all. Cost: medium. Fix: a governor panel here (legislative leaders' standing with you, cabinet at a glance).
2. Same picture: "Stan Ibarra community-college student, Oakport · cares about education" is the same sentence shape as the legislator's "Robin Thatcher community-college student, Pineport · cares about education". For a governor a single letter-writer listed under People feels thin. Cost: small.
3. Salmon accent on the active menu item and Advance button (same note as Elections).

### President — 3.0
**Best:** the page opens on the U.S. House (435 members, 260 D · 175 R) and the first row carries real history: "Avery Zimmer … Endorsed your campaign.", echoed below in "What this chamber remembers — Q2 2027 Avery Zimmer endorsed your campaign" and "Closest so far: Avery Zimmer, cordial".

Faults (beyond the shared ones)
1. **Layout slip at 1280.** `president-People-1280-part2-stand.png`: with four "stand" cards, "Furthest from you in your party" drops to a second row and its heading sits tight under "Avery Zimmer / cordial" with almost no gap, so it reads as part of the first card. At 1440 (`1440-part2-stand.png`) the same heading wraps to two lines and the four cards are uneven. Cost: medium (cramped at one size). Fix: 2×2 grid at 1280, or shorter headings ("Furthest in your party").
2. `president-People-1440-part2-stand.png`, top: a second, half-cut table header ("Name / Party / Role / Wing / You and them", letters sliced) and a sliced button outline show between the top bar and "Show the other 375". Same sliver in `citizen-People-1440-part2-stand.png` (cut button outline above the header, cut portrait tile under it). Cost: small, but it looks like a glitch. Fix: give the sticky header a solid background and stop it at the end of the list.
3. `president-People-1440-window.png`: rows have uneven heights — "Luis Barlow / hospital administrator ·" wraps and loses its state to a third line; Zimmer's row has an extra "Endorsed your campaign." line. Cost: small. Fix: allow the job · state line more width or drop the job at this width.
4. Same picture: Speaker and Minority leader are both "nurse practitioner"; three of the next four are "· California". Cost: tiny (sameness).
5. `president-People-1280-part3-bottom.png`: interest groups are the state-flavored set ("Seniors' Alliance — lower property taxes", "Tenants Union — rent limits") with the same two standings as the state legislator. For a president this looks copied rather than national. Cost: small-medium. Fix: national wording or national groups at federal level.
6. No starter button besides "See your cabinet" (other roles get "Start with the Speaker"). Tiny.

### Citizen — 3.1
**Best:** the prompt is written for someone with no office: "Allies in your own party make you a stronger candidate." with "Start with your party's leader" — it ties straight to "Party colleagues who back you: 0 of 3" on the Elections page.

Faults (beyond the shared ones)
1. `citizen-People-1440-part2-stand.png` / `1280-part2-stand.png`: all three stand cards give the same reason — "You agree on civil liberties", "You agree on civil liberties", "You differ on civil liberties" — and all three are initials tiles. The panel says almost nothing. Cost: medium. Fix: pick a different topic per card when one is available; prefer people with portraits for these three slots.
2. Below the list a citizen has nothing to do: no mentor panel, no constituents, only the interest-group table with no action (`citizen-People-1280-part3-bottom.png`). The Elections page tells the citizen to "Meet fellow members of your party in the People tab"; the People page does not show who those three should be. Cost: medium. Fix: a short "People who could back your run" panel with a meet button and the cost (1 slot).
3. `citizen-People-1440-part2-stand.png`: cut sliver under the sticky header (see president fault 2).
4. Top bar says "Party allies 0" while the header says "You have not dealt with any of them yet." Consistent, but nothing explains "ally". Tiny.

---

## Is anything broken, unreadable, contradictory or false-looking?
- Broken: no.
- Unreadable: no. Smallest text (legend under Road ahead, state calendar footnote, "Polling estimate, ±6.0 points…") is small but legible at both sizes.
- Contradictory: yes, one — citizen Elections, U.S. Senate row greyed "must be 30" through 2036 for a 29-year-old, while the President row projects age.
- Unclear timing: president Elections — "early states vote next quarter" vs "Primary Q2 2028" vs "Next: … primaries · Q2 2028".
- False-looking: president Elections — red "Give up $37.6 million" with $0 in the bank; legislator Elections — "8% know your name" over a 31-point lead; president Elections — "presence 2 of 100" beside 97% name recognition; legislator Elections — one visit moves reach 2% → 42%.
- Visual glitches: half-cut sticky header and button outline (president and citizen People, 1440 part2); dark stub strip under the plan panel (legislator and president Elections part1).

## Five changes that would raise People (the lower page) the most
1. Give every role an action panel below the list, as the legislator already has with mentors: governor (leaders and cabinet), president (congressional leaders), citizen ("People who could back your run", meet for 1 slot).
2. Rebuild "Interest groups": emblem per group, a labeled Opposes–Supports meter, and one line saying what would win each group; national wording at federal level.
3. Make the filter row honest and smaller: carets and labels on the three menus, drop one of the two relationship filters, hide "Clear filters" when unused, and merge tabs and filters into one row at 1280 so more than five people show.
4. Fix the "stand" cards: 2×2 or shorter headings so the fourth card does not drop and collide at 1280; never repeat the same topic on all three cards; prefer people with portraits.
5. Solid sticky table header that ends with the list (removes the cut header/button slivers), and even row heights (job · state on one line).
