# Batch 37

Fresh visual review of the k1 pictures in `/tmp/rev3` (first views at 1440x900 and 1280x720, plus the whole-page pictures cut into slices in `/tmp/rev3-crops`). Scored against `RUBRIC.md`, with "Life before politics" as the 3.5 to 4 standard. Each score is the worse of the two widths. Pictures only; no source code or earlier reports were read.

Not counted as faults, as instructed: initials tiles for members never dealt with, the dark band above the bottom bar in tall pictures, and content cut by the fold in a first view.

## Scores

| Page | Legislator | President | Governor | Citizen | Page score (lowest role) |
|---|---|---|---|---|---|
| Office | 3.2 | 3.1 | 3.2 | 3.0 | **3.0** |
| Elections | 3.2 | 2.8 | not supplied | 3.1 | **2.8** |
| People | 3.3 | 3.1 | 3.2 | not supplied | **3.1** |
| Stories | not supplied | not supplied | not supplied | 3.0 | **3.0** |

No role/page reaches 3.5. The first views are close to the standard almost everywhere (strong banners, painted portraits, clear decision card, good campaign-trail and office art). What holds every page under 3.5 is below the first view: facts that disagree with each other, the same fact said three to seven times, dense paragraphs where a short list would do, and plain text tables in the lower half.

Nothing was broken, clipped or unreadable at either width. 1280 was never materially worse than 1440; it only wraps more.

## Faults that recur on several pages (fix once, raises many scores)

1. **Money is shown in "points".** Elections plan cards, all roles: "Raise money: Gain +0.1 points if spent well / Give up 0.6 points from meeting voters", while the other three cards give up dollars. A newcomer expects raising money to gain dollars. Smallest change: show "Gain about $10k" on the Raise money card and put the points in the "Why".
2. **Two different "Raise money" and "Meet voters" buttons on one page.** Header buttons "Raise money (1 slot)" and "Meet voters", and plan cards "Raise money / Meet voters · 2 slots". Smallest change: remove the two header buttons, or label them "Quick: one round of calls (1 slot)".
3. **"Recently" shows a task title as if it were news.** President and governor Office: "Name your Secretary of Education / Name your Education Director. Acting officials still run the posts...". Smallest change: word it as an outcome ("You left Education without a nominee").
4. **Vague outcome lines on decision options.** "Moves the matter on to its next stage", "Sets something in motion. What comes of it shows in later quarters." Smallest change: name the next stage in a few words.
5. **Holes at the bottom of two-column areas.** Office (left column ends about 300 px before the right), People (below "Working relationships"), Elections ("Campaign log" with one line beside a tall chart; "The record you run on" beside the map). Smallest change: move one card across, or let the short card stretch.
6. **Everyone has "6 years".** People, all roles: nearly every leader and most members show the same length of service. Reads as placeholder data. Smallest change: vary it, or show the year first elected.
7. **The "Relationship" column says "No dealings yet" on every row**, and the header already says "You have not dealt with any of them yet". Smallest change: leave the cell blank (or a faint dash) until there is a dealing.
8. **Advance button changes colour by role** (green legislator, gold president, salmon governor, grey citizen) with no key. Smallest change: one colour, or a tooltip that says what the colour means.

## Office

### Legislator 3.2
- Decision card, first option: "They are first in line here for the U.S. House: a long shot." First in line and long shot read as opposites. Say "first in line among local Democrats, but the seat is a long shot".
- "Why it matters" second sentence ("A seat has to come open or be worth a fight first, so some who ask never reach the ballot") is hard to follow. Rewrite as "Many who ask never end up running."
- "No bill of yours is moving yet" in the banner, then "No bill of yours addresses this yet" twice in Your agenda, then "no bill has passed or failed yet". Four times on one page. Keep the banner line, shorten the agenda rows to "Not started".
- "Let one go" button is shown with 0 of 4 staff. Hide it until someone is hired.
- District map picture does not fill its frame: a dark empty band about 75 px wide on its right (both widths).
- Speaker line: "You and Ada agree on foreign policy and trade: alliances and trade with standards" is an odd first fact about a state Speaker. Prefer a state topic.
- "Constituent · before advancing" on the last waiting item is cryptic. Say "answer before you advance".
- Empty band about 180 px tall to the right of "Recently", under the closed "Your work in motion" bar.
- "Employers want about as many workers as usual" (In the papers) is awkward. "Hiring is steady."

### President 3.1
- "A rally costs $15.3 million" beside "Discretionary fund $399k, grows by $228k a quarter" (Briefing). The cost is about forty times the fund shown, with no word on what pays for it. Say "from campaign funds" or drop it here.
- Decision card: tag "2 quarters left" but the footer says "The crisis stays on your desk. If you never answer, it counts as waiting." These disagree; and one option is already "Wait and watch". State what happens when the two quarters run out.
- Option cards name "Avery Zimmer" and "Ada Novak" with no title. Add "Speaker", "Senate Majority Leader".
- "4 schedule slots left this quarter. 1 other matter on your desk could use one." is the smallest type on the card and sits jammed above "The law:". Give it a line of space.
- "Casework: Nobody has written to the office yet this term" and "Your office comes with 3 staff ... Hire a staffer ($19k/qtr)" are legislator-sized for a President. Hide the casework card when empty; call the staff "senior aides" as the top bar does (top bar says "Senior aides 3 of 4", card says "3 of 4 staff").
- "7 departments without a confirmed head" (banner) and "Fill your cabinet: 7 posts are empty" (list): fine once, said twice in the first view.
- At 1280 the list items wrap as "Executive / before advancing / Budget season: FY2028": the "before advancing" tag takes its own line. Keep it on the label line.
- Bottom-left hole under "The people who matter".

### Governor 3.2
- "Agencies 7 / 7 without a confirmed head" tile: the big 7 reads as the count of agencies. Show "0 of 7 confirmed". The seven vacancies are stated four times on the page (banner, waiting list, tile, papers).
- "Waiting for a nomination: State Department of Education, State Department of Health and Human Services" names two of the seven. Add "and 5 more".
- Constituency: "Competitive: evenly split (your party's ground)". Evenly split and your party's ground disagree. Drop the bracket.
- "You and Tomas agree on foreign policy and trade" is irrelevant for a governor. Use a state issue.
- "Member · Tomas Jensen: One of the members open to you so far" while People says no dealings with anyone. Say "likely to be open to you".
- Bottom-left hole under "The people who matter" (about 300 px).

### Citizen 3.0
- **Contradiction:** "The seat belongs to someone else" (Getting started) and "the seat belongs to Morgan Ellison (R)" (Welcome to Ohio), but the Briefing says "the seat is open this cycle".
- **Confusing:** Briefing says your district "leans Republican by 1 point; it is against your party", then "The seat your party would run you for in 2028 is a district near yours (D+1)". The player cannot tell which district they are running in. One plain sentence is needed.
- "0 of 50 signatures" and "last quarter to file" each appear three times (Petition drive, Your path to the ballot, Briefing). "The next election is Q4 2028" also three times (banner, briefing, bottom bar).
- Bottom bar says "Desk clear" while the page says this is the last quarter to file with 0 of 50 signatures. The one urgent thing in the game is not shown as urgent. Show "1 deadline this quarter".
- Five buttons with no clear first one: "Open your desk", "Read briefing", "Collect ballot signatures", "Build local relationships", "Open the Elections tab"; two are gold. Make only "Collect ballot signatures" gold.
- The page is called "Office" and says "You hold no office"; "Your desk", "Open your desk" and "Desk clear" use desk in three senses.
- "Volunteers 1" (top bar) beside "Volunteer organization: almost nothing" and "reaches 3 (now 1)": three wordings for one number.
- "Your district" card is two thin sentences; "Composition and income shape what your neighbors ask of you" is filler. Reuse the legislator's district card (lean bar, economy, concerns).
- Paper headlines here are white bold; in the other roles they are gold serif.

## Elections

### Legislator 3.2
- Faults 1 and 2 above.
- "65.5%" appears three times (hero, Where you stand, chart) and the chart box stacks "Polling estimate / 65.5 / Q4 2027 / Change: +3.1" as four loose lines. Put them on one line.
- "Campaign log" has one line and then about 250 px of nothing beside the chart.
- "Win over the party" card: "if Silas Ibarra backs you: about one meeting, then ask" is cramped into a narrow column (five lines at 1280).
- Road ahead: President is "Open to you" for a first-year state representative with 8% recognition, while the U.S. House needs signatures. True by law perhaps, but it looks like an error; add "legally open; a very long shot".
- "A field team keeps an area working for two quarters: $33k (you need $33k more)" repeats the number. "You have $0 of the $33k."

### President 2.8
- **Contradiction:** "Endorsements: Four have endorsed you" and "Up to five colleagues count", but the Campaign log lists six endorsements. The header also says "nobody left to ask now" and the plan area says "no party leader is open to you this quarter. Get to know them on the People page".
- **Contradiction in time:** "2 quarters to go until the primary" (hero and kicker) and "The early states vote next quarter" (plan heading and log).
- **Wrong-looking labels:** the sitting President is listed as "public school teacher · statewide figure"; rivals for President are "county accountant · CO · statewide figure". Endorsers are "(Senior colleague)" and a "State House minority leader". Use current titles ("President", "Governor of Colorado", "U.S. Senator").
- **Chart and caption do not match:** under "General election · your party's projection, 292 EV" sits a chart "Polling for November in your home state, Ohio, 40.2", and under that "Since last quarter: endorsements +0.6 · record in office −0.4 · your rivals' campaigns +4.4 (points of your primary share)". Three different measures in one block; and "+4.4" from rivals reads as a gain for you.
- Campaign trail shows "2% reached so far" and "Visit +0.5 points" in "City precincts / Suburbs / Rural areas", the same as a state house race, for a President with 97% name recognition. Looks copied from the small race.
- "Campaign funds $0" for a sitting President leading by 21 points, with nine battleground rows that say "$84.4 million to advertise" under "You have no campaign money yet, so ads here have to wait". Nine dead rows; collapse them until there is money.
- Rivals table: a "Party" column that is "D" on every row of a Democratic primary; the share bars are about 65 px wide at the far right with a wide empty gap between text and numbers. Drop the column and widen the bars.
- "Weak point unknown (town halls or a pollster reveal it)" repeated on all four rivals. Say it once under the table.
- Battleground list is plain text ("Wisconsin 50.0% · 10 EV") with no bar and no word on whose 50.0% it is.
- Plan cards are unequal: one is "1 slot", three are "2 slots"; fault 1 applies ("+1.9 points if saved for late ads").
- "Campaign log" leaves about 250 px empty beneath it.

### Citizen 3.1
The first view (signature drive with four costed choices and "You can finish this quarter: door to door three times") is the best screen in the batch, about 3.6. The rest pulls it down.
- The 50-signature rule is stated about seven times: hero, two Road ahead rows, three office cards ("0 of 50 signatures. Open this office to collect them."), "Before you can file", and Legal eligibility. Keep it in the hero and on the chosen office only.
- **Contradiction:** "Each schedule slot brings in about 23 valid signatures ... your volunteers and staff add about 63 more each quarter on their own". With one volunteer, 63 on their own against 23 for your own effort makes the drive look pointless; and the hero says "Do this before you advance".
- **Contradiction across pages:** here the incumbent is "Hannah Nakamura (Democratic) ... barred by the term limit, so the seat is open"; the Office page says the seat belongs to Morgan Ellison (R).
- "Outlook: Competitive — the electorate leans toward your party (D+1) ... your own standing: long shot" beside "Political viability: Long shot": said twice.
- Raw units in labels: "Name recognition (% of voters) 9 / 25", "Campaign funds (thousands of dollars) 5 / 10". Write "9% of 25%", "$5k of $10k". The red rings in front have no key.
- Check marks are drawn as "√" (a square-root sign). Use a real check mark.
- Right column of the office detail starts with an unheaded paragraph ("Nothing here is required...") and "Holding you back" is one dense seven-line paragraph. Give it a heading and make it a list.
- "Where the votes are" is a national partisan map on a state-legislature page for a private citizen; it has nothing to do with this race. Show the district or state here.
- "The record you run on" ends about 230 px above the map's bottom. "Health care" here, "healthcare" on the Office page. "Campaign Commitment" is in title case.

## People

### Legislator 3.3
- Faults 6 and 7 above.
- Column headings sit on two baselines: "Party" and "Wing" are a few pixels higher than "Name", "Standing" and "Relationship" (both widths).
- One member sits on "5 committees", several on 4, in a chamber with six committees of 33.
- "Wing" is not explained for a newcomer. Add a tooltip or call it "Faction".
- "Caucuses 0: No caucuses have formed yet" in the side list is smaller type than the rest of that panel.

### President 3.1
- **Contradiction:** Avery Zimmer's row says "Neutral +2 · 1 dealing"; the card below says "Closest so far: Avery Zimmer, cordial · +2"; Office says "His view of you: cordial".
- That relationship cell is jammed: a hairline meter with "Neutral +2 1 dealing" run together beneath it. Separate with a dot and give the meter height.
- "Endorsed your campaign." hangs under Zimmer's row as loose text and makes that row taller than the others.
- "Service record: 0.8 years in public office in all" under a President. The card is titled "Working relationships" but holds only the service record and a cross-party note.
- The President's People page opens on the U.S. House with committees of 145 members each; no cabinet, Vice President or aides in the first view. Lead with the people a President deals with.
- "Constituents who wrote: Nobody has written to you yet" is a legislator's card. Hide when empty.
- Interest-group meters are about 85 px wide with a 6 px marker; "supports you" is barely different from "neutral". Widen them.
- Hole under "Working relationships" (about 250 px).

### Governor 3.2
- Faults 6 and 7 above.
- Summary strip is three empty cells side by side: "No record yet", "Alliances: None", "Rivalries: None". Merge into one line until something exists.
- "Working relationships" card is nearly empty and leaves a hole of about 330 px beneath it at both widths.
- "Service record: 0.8 years in public office in all" under a governor.
- Card headings carry two rules close together (under "Working relationships", "Interest groups", "Constituents who wrote"). Keep one.
- Same interest-group meter size as above.

## Stories

### Citizen 3.0
- "What is at stake" is one eleven-line sentence, and it talks about "committee work", "chairing" and "a board seat ... if the agency fails", none of which a private citizen has met yet. Make it four short lines ("Volunteering builds...", "A local project builds...").
- Top right says "1 open to you, nothing due" and the petition item is tagged "To read", while Elections says "LAST QUARTER TO FILE". The deadline is missing from the page meant to show what is developing.
- "Getting started · Your state" over a story about the district.
- "The story so far" has one entry, leaving about 200 px empty beside the long right column.
- "Elsewhere 4": plant closings in Nebraska, Illinois, Maine and Hawaii for an Ohio citizen. Noise at this stage; collapse by default.
- The title "Developing situations" floats on a heavily blurred photograph with no banner frame or kicker, unlike Office, Elections and People. Use the same banner.
- No art in the main panel; below the two closed bars the page is empty.

## Smallest set of changes to reach 3.5

1. Fix the contradictions listed in bold (citizen seat and district, president endorsement count and primary timing, Zimmer neutral/cordial, president titles).
2. Say each fact once per page (signature rule, vacancies, no bill moving, polling number).
3. Show money as dollars on the Raise money card and remove the duplicate header buttons.
4. Role-fit the President's Elections and People pages (titles, campaign trail scale, cabinet first, hide casework).
5. Close the bottom holes and turn the three dense paragraphs (citizen "What is at stake", "Holding you back", president chart caption) into short lists.
