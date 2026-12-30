# Batch 42 — Office, Elections, People × 4 roles × 2 widths (picture-only review)

Reviewer: fresh, independent; judged only from the pictures in `/tmp/rev42/` against `RUBRIC.md` and the reference `standard/life-before-politics.png`. All 86 screen pictures were looked at. Scores are the worse of the two widths, first view weighted most. Slice-edge cuts, the dark band above the bottom bar, initials tiles and portrait colors were not counted.

## Scores

| Role | Office | Elections | People |
|---|---|---|---|
| Legislator | 3.3 | 3.2 | 3.1 |
| Governor | 3.3 | 3.4 | 3.1 |
| President | 3.2 | 3.1 | 3.0 |
| Citizen | 3.4 | 3.5 | 3.1 |
| **Page overall** | **3.3** | **3.3** | **3.1** |

No broken screen, no text cut off inside a box, no unreadable text found at either width. What separates these from the 3.5+ reference is density at 1280x720, a few apparent contradictions between panels, and the People page being a plain table.

---

## OFFICE

### Legislator — 3.3
Best: the first view is a real desk. "Waiting on you 6" on the left, the open request on cream paper on the right, with three clearly different choices and named consequences ("Silas Ibarra will be a little cooler toward you").

Faults
1. `legislator-Office-1280-window`, paper card: the three option cards are about 190 px wide, so each description runs to 8 or 9 short lines ("They stand best among / the members here who / want the U.S. House…") and every consequence line (the ▲/▼ rows, "You give your word") is below the fold. The player must scroll to see what a choice costs. Fix: at this height shorten the option blurb to two lines or put consequences first. −0.2.
2. Same picture: the "Why it matters" paragraph that the 1440 window shows is gone at 1280x720, and the banner sub-line ("State Representative · Ohio. In your first year…") is gone too. Reasonable trade, but the lost sentence is the one that explains the stakes. −0.05.
3. `legislator-Office-1280-part2`, "Casework": "No case taken up yet · 1 still waiting", while "Waiting on you" in part 1 lists two constituent items ("Jerome Schmidt has been waiting on a rent-assistance application" and "Letter from Robin Thatcher of Pineport"). Reads as a miscount. Fix: count both, or word it "1 letter and 1 case waiting". −0.1.
4. `legislator-Office-1280-part2`/`part3`: "Your district: Elm Park" has no card frame while every neighbor ("Your agenda", "Your first term", "Staff and budget") is boxed. −0.05.
5. Surname repetition on one screen: "Casey Zimmer" and "Dwight Zimmer" in "The people who matter", "Mateo Zimmer" in "Recently", "Calvin Thatcher"/"Robin Thatcher" and "Silas Ibarra"/"Silas Jablonski" in the lists. Looks generated. Fix: avoid repeating a surname or first name among people shown together. −0.1.
6. Top bar: "Job approval 49%" next to "Name recognition 8%" (Political standing). Not wrong, but a player will ask who approved. A tooltip-level note ("among those who know you") would settle it. −0.05.

### Governor — 3.3
Best: `governor-Office-1440-window` — "Budget season: FY2028" on paper with one clear button, and under it "Running the state government" (Departments 7, Orders in force 0, Court cases 0, "Weakest department: State Department of Education at 55/100"). You know what the job is in one look.

Faults
1. `governor-Office-1280-part2`, "Casework": "No case taken up yet · 1 still waiting", but "Waiting on you" shows three constituent items ("Imani Brooks has been waiting on a disability benefit appeal", "Jordan Hayes asks your office to chase permits", "Letter from Stan Ibarra of Oakport"). Same miscount as the legislator, more visible. −0.1.
2. `governor-Office-1280-window`, paper card: the order changes to body → "Open the budget desk" button → "Why it matters", so the button sits in the middle of the text; at 1440 it is at the end. Fix: keep the button last (or drop "Why it matters" at this height as the legislator card does). −0.1.
3. `governor-Office-1440-window`: the paper card is short and has one button, leaving the right two thirds of its bottom row empty; "Decide before advancing" is a small outlined tag that looks like a button but is a label. Fix: style it as a plain deadline note like "2 quarters left". −0.1.
4. `governor-Office-1280-part2`: "Your constituency: all of Michigan" is frameless among boxed cards (same as legislator fault 4). −0.05.
5. `governor-Office-1280-part2`, "What voters remember": "You promised to focus on healthcare and did nothing this year (Q4 2027)" — the platform shown is "Education, healthcare", and the agenda lists both as "Not started"; only healthcare is blamed. Minor, but the identical sentence appears for all three office-holders. −0.05.
6. Left list at 1440 shows 7 of 8 items, at 1280 4.5 of 8; no hint that the list continues except the cut row. A thin "3 more" line would help. −0.05.

### President — 3.2
Best: `president-Office-1440-window` — "An ally asks for help" with two advisers quoted against each other (Vice President Cliff Hart vs National Security Adviser Leah Rossi) and six distinct responses, some costing "1 slot". This is the most game-like card in the batch.

Faults
1. `president-Office-1280-window`, left list: the column is narrower here than at 1440, so every item breaks into three or four lines ("Executive / before advancing / Budget season: / FY2028"; "Fill your cabinet: 7 / posts are empty"). Only four of six items are visible. Fix: keep the kicker and its "before advancing" on one line, or let the list keep its 340 px. −0.2.
2. Both windows: six option cards in two rows; the second row is cut by the fold at both sizes, and in `president-Office-1280-part1` the cards are narrow enough that consequences wrap badly ("Avery Zimmer / will be a / little warmer / toward you."). Fix: at 1280 use two columns of three, or one-line consequences. −0.15.
3. Option cards are uneven: "Deploy forces and ships", "Impose sanctions" and "Lead a diplomatic effort" have prose only, while "Consult the leaders of Congress first" and "Wait and watch" have ▲/▼ consequence rows. The three strongest actions show no stated effect on anyone. −0.1.
4. `president-Office-1280-part3`: "Running the federal government" has a white serif title on two lines while every other desk card ("Staff and budget", "Political standing") has a gold bold title; it also sits alone at the bottom of the right column. −0.1.
5. `president-Office-1280-part2`: "Your constituency: the whole nation" is frameless (same as the others). −0.05.
6. "What voters remember" says "The country closed ranks behind the President in a crisis (Q4 2027)" while the banner chip says "JOB APPROVAL DOWN SINCE LAST QUARTER −3" and the crisis on the desk is still unanswered. Reads oddly. −0.05.

### Citizen — 3.4
Best: `citizen-Office-1440-window` — "The ballot is not open to you yet · 0 of 50 signatures. This is the last quarter to file." with one gold button "Collect signatures · 1 slot". The clearest "what do I do next" in the batch, and "Steps to the ballot" backs it up.

Faults
1. `citizen-Office-1280-part1`, briefing: "Morgan Ellison (R) holds its seat, so you would run in the district next door, which leans Democratic by 1 point." Meanwhile "Getting started" says "Make your name in the district" and the paper says "You are a private citizen of Cedar Ridge". Running in a district you do not live in, stated in passing, is confusing. Fix: name the target district everywhere, or explain in one plain sentence. −0.15.
2. "Welcome to Ohio": "Nobody has heard of you yet." vs top bar "Name recognition 9%". −0.05.
3. `citizen-Office-1280-part1`/`part2`: the left column ends at the briefing while "Your crew" runs on alone on the right for about 250 px, leaving the left half empty. Fix: move "Your crew" under the briefing or let the briefing span. −0.1.
4. Top bar "Volunteers 1" vs "Volunteer organization … almost nothing" vs "reaches 3 (now 1)": three wordings for one number. −0.05.
5. `citizen-Office-1280-window`: "In the papers" and "Your path to the ballot" both start exactly at the fold; nothing wrong, but the right column's "Grassroots network" bars ("almost nothing", "0 colleagues") take prime space to say "zero". −0.05.

### Office overall — 3.3
Changes that would raise it most
1. Make the decision card fit 1280x720: short option blurbs, consequences visible without scrolling, and the president's waiting list not wrapping to four lines.
2. Fix the "Casework … 1 still waiting" count so it agrees with the constituent items on the desk.
3. Clear up the citizen's "district next door" so one district name is used throughout.
4. Give every option card a stated consequence (president's three strongest options have none), and keep the button last on the governor's card at 1280.
5. Consistency polish: frame the constituency/district panel, match "Running the federal government" to the other card titles, stop repeating surnames among people shown together.

---

## ELECTIONS

### Legislator — 3.2
Best: the head-to-head strip — two portraits, "You lead by 31.0 points", the bar, and the honest caveat "Polling estimate, ±6.0 points. It cannot see turnout or late deciders." Then four plan cards with Gain / Give up side by side.

Faults
1. `legislator-Elections-1440-window`: the name banner plus the tall head-to-head panel push the plan cards down so the "Choose this plan · 2 slots" buttons are hidden behind the bottom bar. The page's main action is not on the first view at the larger size, while at 1280 (compact strip) it is. Fix: use the compact strip at 1440 too, or trim 60 px. −0.2.
2. Both windows, plan cards: the small bars under each "Gain" (solid green, part-filled, or hatched) have no label or legend. A player cannot tell what they measure. Fix: label them ("chance it pays off") or remove. −0.1.
3. "Raise money: Gain $10k worth +0.1 points if spent well · Give up 0.6 points from meeting voters" — the plan reads as strictly worse than its neighbors without saying why you would pick it. One line ("money buys ads later") would fix it. −0.05.
4. `legislator-Elections-1280-part2`, "What is moving the race": the chart is a nearly flat line with "Change: +3.1" and the explanation "Nothing you or your opponent did explains it". Honest, but the chart adds nothing and its y-axis (30–70) hides the change. −0.1.
5. Banner "8% NAME RECOGNITION" directly above "65.5%" with a 31-point lead. Understandable (safe district) and the page says so lower down, but nothing near the top connects the two numbers. −0.05.
6. `legislator-Elections-1280-part2`: "Campaign log" has a single line "Q2 2027 the campaign for your seat in 2028 begins" (lower-case start) beside a tall box; the left chart column leaves a blank area under it. −0.05.

### Governor — 3.4
Best: `governor-Elections-1440-window` — "You could run for president in 2028." with "Your term runs until the 2030 election, so you can also wait and build a war chest. Filing closes in 2 quarters (April 25, 2028)." Two buttons, then the ten-year road-ahead grid with a legend. Clear, calm, complete.

Faults
1. `governor-Elections-1280-window`: the headline wraps to two lines ("You could run for / president in 2028.") because the two buttons take the right half; the President row of the grid is cut by the fold. Small. −0.05.
2. `governor-Elections-1280-part1`: the heading "Not open to you in 2028" sits tight under the painted President card with almost no gap, and is styled as a gold heading without the divider the other headings have. −0.05.
3. `governor-Elections-1280-part2`, President panel: "Declare candidacy…", "Sound out party leaders (1 slot)", "Raise money (1 slot)" — "Raise money (1 slot)" also sits at the top of the page; and the advice bullets are small dense text under the buttons. −0.05.
4. Same panel: "Political viability: Long shot" list mixes "○" rows and "✓" rows with the scale given as "0 of 10", "less than 1 of 9" — readable, but six rows of "x of y" with no bar is dry next to the rest of the page. −0.05.
5. The tag on the only open office reads "Long shot" in a grey pill — easy to miss given it is the key judgment. −0.05.

### President — 3.1
Best: `president-Elections-1280-part2` — "GENERAL ELECTION · YOUR PARTY'S PROJECTION 292 EV · 104 EV in toss-up states · 270 to win", "Where the primary is decided" (Record in office +8.3, Party standing +6.3, Organization +1.3) and the battleground tiles. Real campaign texture.

Faults
1. Both windows: the "Choose this plan" buttons are cut by the bottom bar at 1440 (half a button shows) and entirely below the fold at 1280. The main action is never fully on the first view. Fix as for the legislator. −0.2.
2. Plan cards: "Give up $37.6 million you could have raised" on three of four cards, while "Campaign funds $0" in the top bar. The same big red number repeated three times dominates the cards and the choice reads as "everything costs $37.6 million". Fix: show the opportunity cost once, above the cards. −0.15.
3. `president-Elections-1280-part3`, rivals for the presidential nomination: "statewide figure from Michigan · real-estate broker", "county accountant", "retired firefighter", "nurse practitioner", and three of four share "Strengths: well funded, a statewide profile." Thin and repetitive for a presidential primary field. Fix: show the office each holds (governor, senator) and vary the strengths. −0.15.
4. `president-Elections-1280-part1`: "Win over the party: no party leader is open to you this quarter. Get to know them on the People page." while the campaign log two panels down lists six endorsements including "Ada Novak (U.S. Senate Majority Leader) endorses you". Probably "already endorsed", but it reads as "they are closed to you". Fix: "every party leader you can ask has already endorsed you". −0.1.
5. "RE-ELECTION: WHAT TO WATCH … Laws that work and kept deals lift it; failed bills and fights pull it down." — a President "files" nothing; fine here, but the legislator sentence "File a bill or hold a town hall" is reused in spirit ("Send a request, sign an order…") and is a long unbroken paragraph. −0.05.
6. `president-Elections-1440-part4`: the road-ahead grid has one row (President) with ten year columns — a large table for one dot and two "barred" circles. −0.05.
7. Unlabeled bars under "Gain", as legislator fault 2. −0.1.

### Citizen — 3.5
Best: `citizen-Elections-1440-window` — "Collect 50 signatures to run for the state legislature", "0 / 50", "You have 4 schedule slots, $5k and 1 volunteer", then the sentence that does the arithmetic for the player: "You can finish this quarter: door to door three times (3 slots, free)." Four method cards with clear locked states ("Needs 4 volunteers", "Need $28k more"). This matches the reference standard.

Faults
1. Method cards: "+23" and directly under it "23 total" (and "+32" / "32 total") — the second line repeats the first at zero progress. Hide it until there is a running total. −0.05.
2. "Petition firm … +60" is in white while the other gains are green, and "Volunteer teams" shows "Locked" where the others show a number — fine, but the gain for volunteer teams is never stated. −0.05.
3. `citizen-Elections-1280-part2`, office cards: three cards carry the same sentence "0 of 50 signatures. Open this office to collect them." and "State legislative seat" wraps to two lines against its "Signatures needed" tag, pushing that card's text lower than its neighbors. −0.1.
4. `citizen-Elections-1280-part2`: the selected office's detail repeats "Before you can file: 50 more signatures. Collect them at the top of this page." — a third statement of the same fact on one page (top panel, card, detail). Acceptable as a pointer; slightly repetitive. −0.05.
5. `citizen-Elections-1280-part3`, "The race": "Constituency: A district near yours (D+1)" — same "next door" confusion as the Office briefing. −0.1.

### Elections overall — 3.3
Changes that would raise it most
1. Get the "Choose this plan" buttons onto the first view at both sizes for anyone with a live campaign (legislator at 1440, president at both).
2. Label or remove the small bars under "Gain"; state the opportunity cost once rather than "$37.6 million" three times.
3. Make the presidential field believable: offices held, varied strengths.
4. Reword "no party leader is open to you this quarter" so it does not contradict six endorsements.
5. Name the citizen's actual target district instead of "a district near yours".

---

## PEOPLE

Shared layout: banner with seat split and six leader portraits, chamber tabs, filters, left index (leadership, committees, wings), table.

### Legislator — 3.1
Best: the leaders row in the banner and the plain prompt "Open a row to read their file and ask for a meeting." with "Start with the Speaker" and "Find a mentor".

Faults
1. `legislator-People-1280-window`: banner, tabs, filter row, count line and prompt take about 420 of 720 px; only four people show. Fix: at this height merge the count into the prompt line and shrink the banner to one row. −0.2.
2. Every member in view reads "· 6 years" (all eight leaders and the next rows; `legislator-People-1280-part1`). Identical tenure down the column looks generated. −0.15.
3. Banner: "98 colleagues" with "46 D · 53 R" — that is 99. Presumably the 46 includes you, but as written the numbers do not add up. Fix: "45 D · 53 R" or "99 seats". −0.1.
4. The page is a plain table: Standing for most rows is "3 committees" / "4 committees", Wing is text; nothing shows what a member cares about or how they see you until a row is opened. A one-line "cares about" or a small disposition mark would give a reason to scan. −0.2.
5. `legislator-People-1280-window`: leader captions wrap unevenly ("Minority / leader", "Chair, / Finance", "Chair, / Education" on two lines; "Speaker", "Chair, Labor", "Chair, Health" on one). −0.05.
6. Two "Osei" chairs (Dwight Osei, Harold Osei), both "district aide · 6 years", need "D. Osei"/"H. Osei" in the banner. −0.05.
7. `legislator-People-1440-part2-bottom`, interest groups: seven of eight "neutral" with identical empty bars. Accurate for a new member, but flat. −0.05.

### Governor — 3.1
Best: the prompt is role-aware — "The chairs decide if your requests are heard." with "Start with the Speaker" and "See your cabinet".

Faults
1. `governor-People-1280-window`: four rows visible, as above. −0.2.
2. Uniform "· 6 years" (two say 5) down the list. −0.15.
3. Plain table, as legislator fault 4. −0.2.
4. `governor-People-1280-part2-bottom` and `1440-part2-bottom`: the left index is cut where the table box ends — "Mainstream Republicans" fades out at 1280 and a ghosted "CAUCUSES" sliver shows at 1440. Fix: end the index cleanly with the box. −0.1.
5. "Constituents who wrote" lists only "Stan Ibarra … waiting" while the desk also has Imani Brooks and Jordan Hayes waiting. Possibly by design (letters only), but it reads as incomplete. −0.05.
6. Leader captions wrap unevenly at 1280. −0.05.

### President — 3.0
Best: the one person the President has dealt with is shown properly — "Avery Zimmer … Cordial +2 · 1 dealing · Endorsed your campaign." — and the bottom has "Closest so far / Alliances / Rivalries" and "What this chamber remembers".

Faults
1. `president-People-1280-window`: four rows visible. −0.2.
2. `president-People-1280-window`/`part1`: with the extra "Relationship" column the table is tight at 1280 — "Chair, Infrastructure" breaks into a two-line tag in an oversized box, and "Mainstream Democrats"/"Mainstream Republicans" wrap to two lines, so row heights and tag sizes are uneven. Fix: shorten to "Chair · Infrastructure" on one line or narrow the Name column. −0.15.
3. The "Relationship" column is "–" on every row but one. Fix: show it only when filled, or write "no dealings" once. −0.1.
4. `president-People-1280-part2-bottom`: the sticky header row ("Name Party Standing Wing Relationship") hangs at the end of the table box with no rows under it, and the index beside it is cut mid-item ("Democrats 115" clipped under the top bar, "Mainstream 82" faded). −0.1.
5. Uniform "· 6 years"; U.S. House leaders are "nurse practitioner", "radio host", "real-estate broker". Fine as former jobs, but nothing says where they are from — for Congress the state is the first thing a player wants. −0.15.
6. Plain table, as above. −0.15.
7. "See your cabinet" is the only prompt button; no "Start with the Speaker" as the governor has. −0.05.

### Citizen — 3.1
Best: the prompt fits the role — "Allies in your own party make you a stronger candidate." with "Start with your party's leader".

Faults
1. `citizen-People-1280-window`: four rows visible. −0.2.
2. Uniform "· 6 years". −0.15.
3. Plain table, and for a citizen it is least clear why 99 legislators matter; the one useful sentence is the prompt. A short "people in your party who could back you" strip above the table would serve this role better. −0.2.
4. `citizen-People-1440-part2-bottom`: ghosted "CAUCUSES" sliver under the index; `citizen-People-1280-part2-bottom`: "Moderate Republicans 18" fades out. −0.1.
5. Interest groups: "Teachers' Union supports you" for a private citizen nobody has heard of ("Name recognition 9%"). No reason given. −0.05.
6. Leader captions wrap unevenly at 1280. −0.05.

### People overall — 3.1
Changes that would raise it most
1. Cut the header stack at 1280x720 so at least six or seven people show on the first view.
2. Give each row one human fact beyond job and wing (what they care about, their state for Congress, how they see you) so the list is worth scanning; drop the mostly-empty "Relationship" dashes.
3. Vary tenure so the column is not "6 years" throughout.
4. Fix the 1280 table wrapping (president's "Chair, Infrastructure" tag and two-line wings) and the cut index / orphan sticky header at the page end.
5. Make "98 colleagues · 46 D · 53 R" add up.
