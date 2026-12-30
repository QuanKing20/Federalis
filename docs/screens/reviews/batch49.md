# Batch 49: Elections and People, four roles, two sizes

Independent review from pictures only (`/tmp/rev48/`), scored against `RUBRIC.md` and the two standard pictures (private meeting, "Life before politics"). Score is the worse of 1440x900 and 1280x720. I looked at every Elections and People picture. The eight `*-Office-*` pictures in the folder were not part of the task and are not scored.

## Scores

| Page | Legislator | Governor | President | Citizen | Overall |
|---|---|---|---|---|---|
| Elections | 3.3 | 3.2 | 3.3 | 3.4 | **3.3** |
| People | 3.2 | 3.1 | 3.1 | 3.0 | **3.1** |

Neither page reaches the standard (3.5). Elections is close; People is a good, finished working table but has no moment on it that looks like the standard.

## Is anything broken, unreadable, contradictory or false-looking?

- **Broken:** nothing. No clipped text, no overlapping blocks, no dead-looking control at either size.
- **Unreadable:** nothing. The smallest text (road-ahead legend, "Withdrawing records that...", state calendar footnote) is small and dim but legible.
- **Contradictory:** nothing inside one career. Numbers I could check add up: 40.8 + 19.7 + 39.5 = 100 (president primary), 46 D + 53 R = 98 colleagues and you, 63 + 47 = 110, 260 + 175 = 435, timelines agree with the bottom bar.
- **False-looking (four items, none severe):**
  1. Citizen, age 29 in Q4 2027, is shown as "Cannot run yet" for U.S. Senate in 2028 ("From 2030, when you are old enough (30)"). A 29-year-old in late 2027 is 30 before the seat is taken in January 2029. A player who knows the rule will think the game is wrong.
  2. The sitting State Representative is told "Few voters know your name yet: 8% in your district", while the private citizen has 9% name recognition, and the same legislator polls 65.5%. An elected member less known than a citizen looks wrong.
  3. The U.S. House (president's People page) has committees named "Finance & Revenue" and "Labor & Human Services", the same names as the state houses. Those are state-style names.
  4. A state House Speaker is summarized as "Agree on foreign policy and trade" (legislator People). A state legislator's key common ground being foreign policy reads oddly.

---

## Elections

### Legislator: 3.3
**Best thing:** the head-to-head card ("You lead by 31.0 points", two portraits, honest "±6.0 points. It cannot see turnout or late deciders.") followed directly by four plan cards with Gain and Give up side by side. One look tells the player where they stand and what to do this quarter. This is close to the standard.

Faults:
- `legislator-Elections-1280-window.png`: the four "Choose this plan · 2 slots" buttons sit right on the bottom bar, half covered by its shadow, and "Why" is below. The main action is at the very edge of the first view. Cost: small to medium. Fix: at 720 height trim the card (drop one line of description or tighten the gap above the button) so the buttons clear the bar by a full row.
- `legislator-Elections-1440-part1.png`, top strip: "Few voters know your name yet: 8% in your district." against a 65.5% poll two inches below. False-looking (see above). Cost: medium, it undermines trust in the numbers. Fix: either a realistic incumbent figure, or say what it means ("8% can name you unprompted").
- `legislator-Elections-1440-part1.png` vs `-window.png`: the opening view starts below the identity strip, so the name-recognition line is never seen on opening. Cost: small. Fix: decide whether the strip matters; if yes show it, if no remove it.
- Plan cards: "Give up $10k" and "Give up 0.6 points" are the largest red numbers on the card and read like a charge, not a missed chance; the explanation "you could have raised" is the small grey line under it. Cost: small. Fix: label "Instead of" or "You pass up".
- `legislator-Elections-1440-part2.png`, "What is moving the race": a nearly flat line on a 30 to 70 axis with three points, then "Nothing you or your opponent did explains it". A large panel that says nothing happened. Cost: small. Fix: shrink to a one-line sparkline until there are four or more quarters or a real cause.
- Same picture, campaign trail: all three areas say "2% reached so far" and "brings reach to 42%" / "22%"; only the points differ. Six near-identical buttons. Cost: small. Fix: show only the differing number large, and state the shared reach once.
- `legislator-Elections-1280-part1.png`: the "Meet voters" card has a visible hollow under its text because its neighbors' captions wrap to three or four lines. Cost: tiny.

### Governor: 3.2
**Best thing:** "Your next step: Build for 2030, when your seat is next on the ballot." with one gold button and one alternative. It tells a governor with no race this year exactly why the page matters, and the road-ahead grid (correct two-term bar in 2034) backs it up.

Faults:
- `governor-Elections-1280-window.png` and `-1440-window.png`: the first view is two text panels and a dot grid; the only art is the tiny Michigan map. The Oval Office painting, the best-looking thing on the page, starts below the fold. Next to the standard this fold is plain. Cost: medium. Fix: put a painted strip (the governor's office) behind the header or the next-step card.
- `governor-Elections-1440-part1.png`: the next-step card has a wide empty middle between the text and the two buttons, and the title wraps to two short lines ("Build for 2030, when your / seat is next on the ballot.") although there is room for one. Cost: small.
- `governor-Elections-1440-part1.png`: a full-width, tall painting card for a single choice ("One office is open to you in 2028") pushes all the useful detail (primary estimate, viability) a whole screen down. Cost: small to medium. Fix: half-height card when there is only one office.
- `governor-Elections-1440-part2.png`: "Debates: third quarter" beside "decided by Q2 2028" and "November 7, 2028": three date styles in one calendar block. Cost: tiny.
- Same picture: "5 offices are not open to you in 2028" while the road-ahead grid lists three offices. A player may wonder which five. Cost: tiny (it has a "see why").
- Top bar and "Advance a quarter" are salmon-red for the governor (green for the legislator, gold for the president). If that is an office color, a red accent on a Democrat reads as a warning or as the other party. Cost: small. Fix: confirm it is intended; if it signals urgency, say so.

### President: 3.3
**Best thing:** the primary standing card with the split bar and the plain line "The other candidates share 39.5%, the dark part of the bar.", then the rivals list with real portraits, style and strengths. It feels like a real contested primary.

Faults:
- `president-Elections-1440-part2.png`, rivals: four rivals all read "Statewide figure from [state]" and three of four end "a statewide profile"; two share "Style: grassroots organization", two "hard-hitting attack campaign". Template is visible. Cost: medium for a page whose point is persons. Fix: give each their office or background ("Governor of Colorado", "Senator") and one distinguishing line.
- Plan cards, both sizes: "Give up $37.6 million" three times in the biggest red type on the page. Same wording problem as the legislator, louder at this scale. Cost: small to medium.
- `president-Elections-1440-window.png`: the line "Win over the party: no party leader is left to ask this quarter. Get to know them on the People page." is cut by the bottom bar on opening. Not a fault by itself (page scrolls), but it is the only plan the other roles have as a card and here it becomes a sentence. Cost: tiny.
- `president-Elections-1440-part3.png`: the road-ahead table has one row (President) under a full header, legend and map. Much frame for one row. Cost: small. Fix: collapse to a sentence for a president.
- `president-Elections-1440-part3.png`: "Battleground states" shows eight states between 50.0% and 52.4% in the same gold; nothing tells which are ahead or behind at a glance. Cost: small. Fix: a thin bar or color at 50.
- `president-Elections-1440-part2.png`: "Tour ... presence rises to 42" identical in all three place types (same as legislator). Cost: small.

### Citizen: 3.4
**Best thing:** "Collect 50 signatures to run for the state legislature" with the 0 / 50 bar, "You can finish this quarter: door to door three times (3 slots, free).", two live gold buttons and two honestly locked ones, and the grey Advance button with "Last quarter to file". This is the clearest "what do I do now" in the batch and holds fully at 1280x720.

Faults:
- `citizen-Elections-1440-part1.png`, road ahead, U.S. Senate row: grey "Cannot run yet" dot in 2028, "From 2030, when you are old enough (30)", for a 29-year-old. False-looking (see above). Cost: medium for trust. Fix: test age at the start of the term, or show the birthday rule in words.
- `citizen-Elections-1440-part2.png`: U.S. Senate and Governor cards use very dark pictures; next to the bright State Senate and U.S. House pictures they look unlit rather than deliberately disabled. Cost: small.
- `citizen-Elections-1440-part3.png`: "Constituency: The district next door (D+1), in Ohio: you would move there to run". A large consequence (moving) is in body text at the bottom; the headline at the top only says "run for the state legislature". Cost: small to medium. Fix: mention it in the next-step card.
- `citizen-Elections-1440-window.png`: "Petition firm $33k +60 ... Need $28k more" for a 50-signature target; a tile the player cannot use for a long time takes a quarter of the row. Cost: tiny.
- The fold has no art beyond the header blur; acceptable here because the task is so clear.

**Elections overall: 3.3.** Clear purpose in every role, honest numbers, good plan cards. Held below 3.5 by template wording (rivals, trail buttons), the plain governor fold, tight buttons at 1280, and two false-looking facts.

---

## People

Common to all four roles (counted once in the overall):
- First view at 1280x720 (`*-People-1280-window.png`): header, tab row, filter row and prompt row take the top half; five people are visible. Cost: medium. The "All relationships" dropdown and the "DEALINGS All / On record / None yet / Rivals" chips look like two filters for the same thing. Fix: merge them and put the prompt line in the header to win one or two rows.
- "People to start with" (the three or four cream cards, the warmest and most game-like part of the page) sits under the whole list (`*-part2-stand.png`). A new player never sees it on opening. Cost: medium. Fix: show it above the table until the player has dealt with a few people.
- "Interest groups": six of eight read "no view yet" with an empty bar in every role. Cost: small. Fix: list the ones with a view, and fold the rest into one line.
- "Constituents who wrote": one line and the word "waiting"; both careers show a "community-college student ... cares about education". Cost: small.
- Art: the top-row medallions and the row portraits are good, but the page is a table on a blurred hall. Compared with the private-meeting standard there is no focal person or picture.

### Legislator: 3.2
**Best thing:** the header row of six leaders with portraits and titles plus "98 colleagues and you · 46 D · 53 R", and the two prompts "Start with the Speaker" / "Find a mentor". The mentor block further down explains plainly what a mentor does and what it costs ("Ask to mentor you (1 slot)").

Faults:
- `legislator-People-1440-window.png`, row 1: "Agree on foreign policy and trade" for a state Speaker (false-looking, small).
- `legislator-People-1280-window.png`: "Mainstream Republicans" wraps to two lines in four of five rows, and "You and them" wraps too, so rows are tall and only five fit. Cost: small to medium.
- `legislator-People-1440-part2-stand.png`: "Thinks most like you: Felix Tran" is an initials tile in the most prominent card while the other two cards have portraits. Allowed by the brief for ordinary people, but in a featured slot it looks unfinished. Cost: small.
- `legislator-People-1440-part2-stand.png`: mentor candidates are text links with a party square, no faces, although two of them (Ibarra) have portraits elsewhere. Cost: small.

### Governor: 3.1
**Best thing:** the prompt changes to "The chairs decide if your requests are heard." with "See your cabinet", so the governor understands why legislators matter to them.

Faults:
- `governor-People-1440-window.png`: a governor's People page opens on the State House table exactly like a legislator's. The governor's own people (cabinet, aides: "Senior aides 2 of 4" in the top bar) are one button away and not shown. Cost: medium. Fix: a cabinet strip in the header, or open on it.
- `governor-People-1440-part2-stand.png`: "Hardest to win in your party: Joan Ruiz, You differ on taxation" while her row in the list says "Agree on public spending". Not a contradiction, but two opposite one-liners for one person with no hint that both are true. Cost: small. Fix: show both ("agree on spending, differ on taxation") in the card.
- Same picture: no "Working relationships" block at all for the governor, so the page below the list is only three cards, one letter and the interest groups. Thin. Cost: small.
- "Blue Dog Coalition" as a wing of a state House. Cost: tiny, reads as borrowed from Congress.

### President: 3.1
**Best thing:** "Closest so far: Avery Zimmer, They are cordial toward you" and "What this chamber remembers: Q2 2027 Avery Zimmer endorsed your campaign", with "Endorsed your campaign." under the Speaker's row. This is the one place in the batch where the page shows a history between you and a person.

Faults:
- `president-People-1440-window.png`, left panel: U.S. House committees "Finance & Revenue", "Labor & Human Services" (false-looking, see above). Cost: medium for a game that prides itself on real institutions. Fix: federal names.
- Same picture: tabs read "Ohio House, Ohio Senate, U.S. House, U.S. Senate" for a president in Washington, D.C.; other roles say "State House". Two state chambers first in the row for a president looks left over. Cost: small. Fix: U.S. chambers first, home state last, or a cabinet tab first.
- Same picture: "hospital administrator · Pennsylvania" wraps to three lines at 1440 while the 1280 version uses "CT, SC, CA" and fits. Cost: small. Fix: abbreviations at both sizes.
- `president-People-1440-part2-stand.png`: three of the four "start with" cards are initials tiles (TX-15, MO-7, CA-36). Allowed, but for a president's featured contacts it is the weakest-looking row on the page. Cost: small.
- As for the governor: the cabinet is behind a button.

### Citizen: 3.0
**Best thing:** the wording adapts honestly: "Allies in your own party make you a stronger candidate. Start with your party's leader", top bar "Party allies 0", and under interest groups "They judge you by laws, votes and promises, so most have no view until you hold office."

Faults:
- `citizen-People-1440-window.png`: four of the seven visible rows say "Agree on civil liberties", including a Freedom Caucus chair, and both `citizen-People-1440-part2-stand.png` cards ("Thinks most like you" and "Your best bridge to another party") say "You agree on civil liberties". Repetitive, and it makes Republicans from three different wings look the same to a Democrat. Cost: medium. Fix: pick each person's most distinctive issue, not the player's.
- Same pictures: all three "start with" cards are initials tiles, so the citizen's below-list section has no faces at all. Allowed individually; together the section looks unfinished. Cost: small to medium.
- `citizen-People-1440-window.png`: a private citizen opens on a 99-member chamber with committees and wings. The people a citizen actually has (1 volunteer, neighbors, the local party leader, the member who holds their district) are not on the first view. Cost: medium. Fix: open the citizen on "Outside the chambers" or a short "Your circle" strip.
- No "Working relationships" or "Constituents" block (correct for a citizen), which leaves the lower page with the same eight interest groups, six empty.

**People overall: 3.1.** A solid, readable, finished directory with good portraits and correct counts. It stays near 3 because every role gets nearly the same table, the best cards are hidden below it, the 1280 first view is half controls, and the one-line summaries repeat.

---

## Five changes that would raise People (the lower page) the most

1. **Bring "People to start with" above the list** (or into the header) until the player has dealt with several people, with portraits for those featured. It gives the first view a focal point closer to the standard.
2. **Make the opening role-specific:** citizen opens on their own circle (party leader, their district's member, volunteers); governor and president get a cabinet strip or tab first; the president's tabs lead with the U.S. chambers.
3. **Stop the one-line summaries repeating:** choose each person's most distinctive agreement or difference (citizen shows "civil liberties" six times), and when a card and a row give opposite lines for one person, show both.
4. **Win back the 1280 first view:** merge the "All relationships" dropdown with the "Dealings" chips, move the prompt and its buttons into the header, use short wing names or state abbreviations so rows stay one line. Target eight rows visible, not five.
5. **Fix what looks false or empty:** federal committee names for the U.S. House, no "foreign policy and trade" as a state legislator's headline issue, and fold the six "no view yet" interest groups into one line.

For Elections, the equivalent short list: fix the age-30 Senate dot and the 8% name line, rewrite the four "Statewide figure from..." rivals, relabel "Give up", give the governor's first view a painted strip, and lift the plan buttons clear of the bottom bar at 1280.
