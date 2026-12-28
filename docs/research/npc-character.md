# How politicians deal with the player (temperaments)

The seven temperaments are fiction: a game device, not a claim about how many real legislators are of each kind. What is taken from the literature is only the premise that members want different things and rely on different people. Sources opened 2026-12-28.

## Sources and what each supports
| Source | Finding used | Where |
|---|---|---|
| [Review of Fenno, *Congressmen in Committees*](https://www.millerpolitics.com/FennoReview.htm) | Members pursue "one or more of three goals: reelection, power within the chamber, and good public policy" | Home first (reelection at home), Climber (advancement), True believer (policy) want different things for the same vote |
| [*Is Position-Taking Contagious?*, American Political Science Review (abstract)](https://www.cambridge.org/core/journals/american-political-science-review/article/abs/is-positiontaking-contagious-evidence-of-cuetaking-from-two-field-experiments-in-a-state-legislature/1D1EF9146CF63241501C5E45B0FE6EA6) | "Cue-taking influences a large percentage of policy positions and occurs late in the policymaking process"; legislators take cues from trusted, like-minded colleagues | Party loyalist waits for the leader |

Not verified and not relied on: Barber's four legislator types (*The Lawmakers*, 1965). No page that was opened describes them.

## Rules (`desktop-preview/src/character.js`, tests in `tests/character.test.js`)
A temperament is the strongest of four traits every person already has (ambition, party loyalty, integrity, risk appetite) with a small fixed lean per person. Nothing is rolled and no save version changes. It is written to the person (`m.chr`) the first time something memorable passes between them and the player, so it stays put afterwards.

| Kind | Price of a promise | Pressed for an answer | Memory | Takes the promise back when |
|---|---|---|---|---|
| Keeps their word | None, but refuses anyone who breaks promises; never trades votes; never defects | Resents it | A broken word lasts 2.5 times as long | You break your word to anyone |
| Dealmaker | An IOU (called in later on a bill they back) or a swap | Names the price again | Slights fade in half the time | You vote against their bill |
| Fighter | Hold the text as it stands | Respects it and answers | Slights hit harder and fade in a third of the time | The bill is amended |
| Party loyalist | Their leader on board | Points to the leader | Votes last 1.5 times as long | Their leader turns against it |
| Climber | A joint announcement (1 slot, co-sponsor) | Says yes only to a winning count | Good and bad both fade faster | The floor count is well short |
| True believer | Their issue in the bill, or your Yea on the next bill on it | Yes only on their issue | Their issue counts double, the rest less | You vote against their issue |
| Home first | Something for the district in the bill | Does not like to be rushed | Kindness lasts twice as long | The district's part is taken out |

A shaky supporter warns the player first (at most three open warnings, once per promise). The same test the roll call uses (`chBreaks`) decides who is shaky, so a promise that would fail on the floor is announced while there is still a quarter to act; a promise broken within the quarter it was made is explained in their words right after the vote. A promise the player has settled (`b.cmt` = 2) holds against pressure from the member's own side. Putting it right costs a slot, an IOU or an amendment; silence or "Let them go" ends the promise without counting as a betrayal by either side. The kind is hidden until the player has dealt with the person about twice (or a mentor names them): never met shows nothing, once shows a hint in their own words, and the biography stays silent until the kind is known. After a no, the meeting says what would have worked.

## Between politicians, and over the years (`desktop-preview/src/dealings.js`, tests in `tests/dealings.test.js`)
- **Votes.** When a sponsor asks a colleague, the kind shifts the answer (`dlWill`) and the notebook says why. Loyalists follow a leader who has taken a side, on the player's bills too (`dlFollow`). Climbers leave a bill whose count is short; the sponsor keeps a grudge and may come to the player for a vote, offering one back or a favor (`dlBail`, `dlGap`).
- **Favors.** A person of their word always honors a favor; a climber often does not on a losing bill; dealmakers call theirs in most readily.
- **Leadership fights** (`dlTally`, used in every chamber). Loyalists stand by the sitting leader, a dealmaker protects whoever owes them, a person of their word punishes a leader who broke theirs, climbers wait and join whoever is ahead. In the player's caucus the player can count first, for a slot.
- **Allies and rivals.** At most one ally and one rival act each quarter, each about once a year, each kind in its own way. An ally wins one real undecided vote or clears one promised against the player; a dealmaker's help is owed back. A rival turns votes, colleagues or the press, or outbids the player for a promised vote, which can be matched. A mentor points out one colleague of their own kind at each meeting.
- **In their words.** Allies, rivals and members whose history with the player decided their vote name the thing the player did, from the strongest memory still alive.
- **New members.** One colleague of a kind not yet met stops by each quarter for up to two years. Meeting them is free.

## Goodbyes (`desktop-preview/src/farewell.js`, tests in `tests/farewell.test.js`)
- **Why.** Three scripted ten-year careers (Ohio, seeds 4, 9, 21) named 301 to 331 people each; 173 to 204 were named once. People with up to 17 shared memories left office without a word to the player.
- **Who comes.** Only someone with at least two shared events beyond roll calls and hearsay (one for a mentor or a person the player mentors, one for an official the player dismissed). A death always comes first and has no limit. Otherwise two people come in a quarter: a friend who finds no room waits up to four quarters and then comes back for the last of their boxes, and a grudge without room is let go (simplification, so that an election does not fill the inbox). Only the player’s own government leaves the memory of being dismissed by the player. They name the earliest and the weightiest event, each with its year, from stored memories.
- **What is settled.** A favor the player owes passes to a colleague who stays, or is refused at a price. A favor owed to the player is spent on two introductions. A promise to finish their work (`k:"legacy"` in `G.dl`) is kept only by a law of the player's own on that subject within twelve quarters, and broken like any other private promise. An enemy can be offered a hand or told off.
- **Afterward.** A letter, only when something true can be said (an introduction that worked or failed, a law, lost office); an offer to speak in a campaign, with the weight of any colleague's endorsement; a public attack by someone who was told off; a note when they return to office. A death brings a funeral.
- **What they do next** is invented and does not touch the simulation. Nobody becomes a lobbyist: many states make former legislators wait (one year in 26 states, two in ten, no real ban in about ten, by NCSL's count as reported by [MultiState, January 30, 2019](https://www.multistate.us/insider/2019/1/30/state-revolving-doors-where-they-exist-and-what-they-might-mean), opened December 28, 2026; dated, so used only as the reason to leave lobbying out).
- **Deliberate simplifications.** People leave with their party's nearest colleague as the friend they recommend; a letter is the only contact outside campaigns; three later lives per kind of person. These keep every line tied to something the game knows.

## Friends in high places (`desktop-preview/src/highoffice.js`, tests in `tests/highoffice.test.js`)
- **Why.** In four scripted 14-year careers nobody the player had a history with became governor or President, while former Presidents became governor in three of the four.
- **Former Presidents.** None has become a governor. Wikipedia, [List of former presidents of the United States who ran for office](https://en.wikipedia.org/wiki/List_of_former_presidents_of_the_United_States_who_ran_for_office), opened December 28, 2026: John Quincy Adams ran for governor of Massachusetts in 1833 and lost; no other former President is listed as trying. Checked a second way against [List of presidents by other offices held](https://en.wikipedia.org/wiki/List_of_presidents_of_the_United_States_by_other_offices_held), opened the same day: every governorship on its list was held before that person became President. The test is "no former President becomes a governor's candidate". The law allows it; the game leaves it out (`hopefuls`). A former President who already governs in an older save stays, and is named as one. A sitting governor who was once President still faces a full field and the term limit: in 16 test careers of 16 quarters they kept the office in 6, against 8 under the old rule.
- **Legislators do become governors.** Louis Jacobson, "Experience preferred," *State Legislatures*, January 2016 ([vLex copy](https://law-journals-books.vlex.com/vid/experience-preferred-legislative-experience-637040389), opened December 28, 2026): about half of recent governors had served in a state legislature, 21 of 50 at the time. In 12 unplayed game worlds of 12 years, 6 of 16 new governors had, so the general field was left alone.
- **The run.** Once per governor's election, the most ambitious colleague of the player's party who has a friendly history with the player (`gbHist`) asks for backing, unless their party's own governor is running again. A yes takes a slot, puts them in the field and adds what `endorsers()` gives a colleague's word (0.4), or a chamber leader's (0.8) if the player leads their caucus. Campaigning beside the friend costs three slots instead of one and adds another 0.4. In 57 test races: no backing, 7 nominated and 2 elected; entered in the race with no endorsement, 8 and 3; at 0.4, 11 and 3; at 0.8, 22 and 9; at 1.2, 27 and 10.
- **When the friend loses.** The slots are gone. If someone else in the party won the nomination and the office, that governor remembers it at once (weight 7) and names only the highest price for a signature for up to four years, or until the player goes to see them and makes peace. A winner from the other party barely minds (1.5).
- **The call.** A new governor or President with a real history with the player gets in touch once, in the voice of their kind, and names the two things that mattered most.
- **The doors.** A visit raises public pressure on one issue (`G.sal`, the same number a rally moves). A name put forward is remembered by that colleague. A favor is an ordinary favor in `G.dl`, spent through the existing request for a signature (`signAsk`): the executive signs a bill up to 0.6 past their own line. A grudge leaves only the amendment that moves the bill furthest.
- **Deliberate simplifications.** The advisory council is invented and has no powers, so that no member gives up a seat and no state's rule on holding two offices is claimed. One request per new executive keeps the inbox quiet. How far a friend stretches is the game's own design; no source was opened for it.

## Grudges and greetings (2026-12-28)
- **A grudge is a pattern.** One serious slight fades as each kind's note says. A third serious wrong (-4 or worse) within four years makes the slights last: half-life 7.5 years for someone who keeps their word, 6 for a climber, 4.5 for a fighter or a party loyalist. A dealmaker, a true believer and someone who puts home first let them go as before. Four slights of -8, now, then two and four years on: fighter -48, -35, -26; climber -35, -28, -22; home first -29, -18, -11. A campaign rivalry lapses above -20 (`rivalLapse`). These numbers are the game's own design; no source was opened for them.
- **Greetings.** The first-meeting lines are said once. Later meetings open with something new on the record (time gone by, your newest law, how many of your bills they voted for), each said once, or with one of five lines for the mood between you.

## Deliberate simplifications
- One temperament per person, for the whole career. Real people mix motives; a single clear one is what a player can learn.
- The rules in the next section are the game's own design. No source was opened for how leadership votes or favors divide by personality, so none is claimed.
- Only the wording and the terms differ; whether someone likes a bill still comes from the vote model `V()`, with no bonus for temperament.
- A person the player mentors takes what the player does at its plain weight, so the protégé story still turns on the player's choices.

## Measured (2026-12-28)
- All chambers of four new careers (Ohio, Texas, California, Vermont): every kind is 11% to 17% of members. At least six kinds sit in the player's own chamber.
- Four scripted 11-year legislative careers (Ohio, California, Texas, Vermont): 152 to 175 meetings each, 1 to 9 warnings, every IOU either settled or still open.
- Is one kind simply best? 48 scripted careers of 24 quarters (`node tools/character/balance.js 48 24`; eight states, both parties, half the players careful and half careless):

```
all careers: 48 careers of 24 quarters; kinds met in year one: 6.2; laws per career 0.90
kind       met  promise/met  voted: kept  broke  unwarned  took back  no vote yet  turned a No (of met)  slots/meeting  IOU  cause  brought others  amend
keeper     699        55%       168  100%    0%       0       9%         47%       16% (39/248)                1.00        0     0          0        230
dealer     449        76%       149   90%   10%      14       7%         49%       17% (27/161)                1.05      301     0          0         38
fighter    691        71%       206   92%    8%      16       6%         52%       11% (26/245)                1.04        0     0          0         33
loyalist   602        51%       137   90%   10%      13       4%         52%        7% (16/229)                1.04        0     0          0         23
climber    597        51%       125   95%    5%       6       5%         54%        2% (5/220)                 1.45        0     0        242         15
crusader   637        64%       187   93%    7%      12       4%         50%       17% (38/225)                1.03        0   290          0         71
homebody   544        56%       158   96%    4%       5       2%         46%       16% (32/200)                1.04        0     0          0        263
```

  No kind leads on everything. People who keep their word never break a promise but give one in only half the meetings and leave when the player breaks theirs. Dealmakers say yes most often and leave a debt each time. Loyalists are the poorest to meet one by one, and come free, about four votes a career, once their leader is won. Climbers cost half a slot more and bring a second vote in about 40% of meetings. "Unwarned" breaks happen when the vote comes in the same quarter as the promise; they are explained afterward.
- New players: 48 first terms in friendly states, half of them only ever asking and half accepting the price named. Nobody went a year without a yes. Asking alone got 259 promises in 768 meetings, paying the price 628 in 674. Six or seven kinds were met in the first year.

## Names and the front page (2026-12-28)
- New people never take a full name already in the game, nor the player's surname (`newName`, `freeName` in `util.js`): the first name stays and the surname moves to the next free one. 63 first names by 70 surnames give 4,410 names; a career holds roughly 750 people at the start and more later. Nobody in a save is renamed. In new careers floor leaders, the governor, the President and department heads do not share a surname either.
- Deliberate simplification: real chambers do have members who share a surname. The game avoids it among leaders because a reader cannot tell a coincidence from a mistake.
- A news item stores the id of the person it is about (`pid`). Older items are matched by name and show no face when the name fits two people. Tests: `tests/news-person-1228.test.js`, `tests/leaders-surname-1227.test.js`.

## In confidence (2026-12-28)

`src/confide.js`, state `G.cn` (optional, no migration). A few times in a career a long-standing colleague tells the player something outside politics.

- **Who.** A sitting member of any chamber the player shares or shared a history with: at least three shared events, the first at least four years old, on good terms (12 or more), not a rival. One matter per person, ever. At most four in a career, two years apart, about one chance in eight a quarter once somebody qualifies. In eight scripted careers of 16 years there were one to four, the first in the fifth year or later.
- **What.** A parent's death (35 to 66), an illness (50 and over), a marriage ending (42 to 66), a child's graduation (42 to 64). These are invented for the character and follow only from their age.
- **Choices.** Be there (one schedule slot), or one of three free things to say: listen, take the work off their mind, or talk about something else. Each kind of person needs one of them, and their own words hint at which. A well-meant wrong word is taken kindly. Silence is noticed.
- **What it leaves.** No weight in any memory, so Trust, votes, prices, endorsements and press do not move (tested). It is said back once at the next meeting, on their last day, and when the player loses office: the first person at the door is one the player was there for.
- **No exploit.** There is no option to use or repeat what was said, no reward to collect, and nobody can be asked for a confidence.

- **How an illness ends (added after review, 2026-12-28).** It used to end well every time. Now 29.5% end badly, because five-year relative survival for all cancers together is 70.5% (National Cancer Institute, SEER Cancer Stat Facts, https://seer.cancer.gov/statfacts/html/all.html, 2016-2022 cases, opened 2026-12-28). Which it is follows from the person and the quarter they spoke, never from what the player does. Someone who will not recover tells the player first (if the player was there for them), does not run again, and dies at home at least half a year after leaving. The public reason is only that they are going home to be with family, and the family writes to the player. Someone who got no answer leaves without telling the player why.
- **Wording.** The card no longer says that it has to be this quarter, and the choices name the day given up instead of a slot. The Handbook still says that it takes one slot.

Simplifications: one survival figure is used for every illness in the texts, the heart conditions included, and for every age and stage, because the game stores no diagnosis. The time from the news to a death is a game choice, so that the person can finish the term and say goodbye. The illness does not keep the member from voting, because the game has no leave of absence. Staff, executives and family do not confide.

## Asked again (2026-12-28, after review)

- A refusal on a second and later visit about the same bill keeps its reason and says it in other words, with an opening that shows they were asked before and how many times (`vxStill`, `VXSTILL`, `VXREASON` in voices.js). No pair repeats within twenty visits. A change that would not win them over is explained twice, then left to the list of changes on the card.
- A broken promise is thrown at the player once, as before, and then comes back only when a promise is on the table: when the player asks this person for a firm commitment, or offers one of their own (`vxMoment`). Each of the two happens once for one broken promise, and only from someone it was made to or who heard about it.
- A visit about a bill that has ended says what became of it and costs no slot (`billGone` in office.js).

Tests: `tests/asked-again-1228.test.js`, `tests/confide.test.js`.

## Reading everything people say (2026-12-28)

`src/voices.js`, state `G.vx` (which lines a kind has used), `m.vxu`, `m.tl`, `m.vxb`, `m.ak` on a person and `c.pm`, `c.ck` on a constituent. All optional; no migration.

**Method.** Three scripted careers of 64 quarters (Ohio, staying in the State House; Texas, trying for governor; Washington, trying for Congress) wrote down every line said to the player, in order. The transcripts were read, and the same three careers were played again after the change. The script meets the same few people far more often than most players would, so the counts are a worst case.

**The ten worst, and what was done.**

1. *One line for every occasion.* A no, a maybe, a refusal to stay quiet, a thank-you, a reply to pressure: each kind of person had a single line for each. They now have three or four, and a person uses all of them before repeating one (`vxTurn`).
2. *The same story at every meeting.* People opened each meeting with one of three memories, for years. A story is now told once and comes round again after four years. Small courtesies and roll calls are no longer told as stories.
3. *One goodbye for everybody.* Twenty-three people said "I stood with you to pass" the same law. Each kind now tells a shared law its own way, and what only the two of you did comes first.
4. *"Put me in front of a room."* Sixteen former colleagues made the same campaign offer, up to 22 times in a career. At most two offer in one campaign, in their own words, and someone who has done it before says so.
5. *Asking as if for the first time.* A colleague who had been refused, helped or let down asked again without a word about it. They now bring it up once (`vxAgain`).
6. *Forgetting the last meeting.* Asked about the same bill quarter after quarter, nobody mentioned it. They now say so, and notice when the bill has changed.
7. *"Your record on keeping commitments worries me."* Fifteen people said this. They now name the promise that was broken, in their own voice. Doubts about the money and the count are voiced too.
8. *Asked twice for a promise already made.* A favor could be called in on a bill the player had already promised to support. It no longer can, and neither can an ordinary request.
9. *Constituents who forget the reply.* A resident who had been promised action wrote the same letter again. They now say what became of the promise, once, and there are more ways to end a letter.
10. *One reason for wavering and one for helping.* "It was good for both of us", "My people have run the numbers". Each kind has three or more of each.

Also: "My side hasn't forgotten that I heard that you broke your word" is now said directly; a member turned away as a pupil does not ask again; a request to campaign together is spoken in the person's own words and comes from the same person at most once in three years.

**What stays repeated.** Bill and law names; greetings, which already had five per kind; and the lines the player says. Nothing here changes a vote, a price or Trust. No real-world rule or number is used.

## Acting differently (2026-12-28)

**Question.** Do the seven kinds act differently, or only talk differently? Three scripted careers of 64 quarters (Ohio, Texas, Washington; the same ones as above) recorded what about 3,900 politicians did. Rates per person over 64 quarters in office, before any change:

| Kind | Votes against own party, % of party-line votes | Favors traded with colleagues | Bills sponsored | In a race against the player | Retired |
|---|---|---|---|---|---|
| Keeps their word | 10.3 | 0.24 | 0.37 | 0.01 | 0.60 |
| Dealmaker | 9.9 | 0.25 | 0.39 | 0.03 | 0.60 |
| Fighter | 11.5 | 0.26 | 0.27 | 0.02 | 0.64 |
| Party loyalist | 9.4 | 0.18 | 0.29 | 0.02 | 0.67 |
| Climber | 11.8 | 0.28 | 0.60 | 0.05 | 0.57 |
| True believer | 9.8 | 0.23 | 0.24 | 0.03 | 0.67 |
| Home first | 10.3 | 0.30 | 0.14 | 0.02 | 0.78 |

A party-line vote is one where most Democrats and most Republicans took opposite sides.

**The three biggest gaps.**

1. *Loyalty did not show in votes.* Members of the lowest and the highest stored party loyalty broke with their party equally often (10.0% and 10.1%). Only ideology mattered. **Closed**, below.
2. *Trading votes.* People who keep their word "never trade votes" with the player, yet trade favors with colleagues as often as dealmakers do. **Closed**, below.
3. *Leaving.* Every kind retires at much the same rate, apart from home first, and nobody leaves for a reason of their own. **Closed**, below.

Also seen: no politician leaks to the press in the game, so that comparison could not be made. Endorsements of the player were too few to compare (8).

**What changed.** On another politician's bill a member is pulled toward the side their party leader is on, by how loyal they are; someone who answers to nobody is pulled the other way (`ptyLine` and the "party line" term in `V()`, office.js). It appears among the reasons for a vote. It does not act on the player's own bills, where the leader's word already moves loyalists. Party loyalists now break on 6.4% of party-line votes and true believers on 16.8%; all politicians together went from 10.5% to 11.5%.

**Trading votes.** Someone who keeps their word now gives a colleague a vote only when the bill is close to their own view, and nothing is owed for it (`gaveWord`, world.js); they do not offer favors for votes either. Sponsors with a favor to offer go to dealmakers first. In the three careers, favors sold per person over 64 quarters: dealmakers 0.69, true believers 0.24, climbers 0.19, others 0.13 or less, people of their word none.

**Leaving.** Each kind has its own reason (`mdLeave`, mind.js), read by retirement and by whether an incumbent runs again: a person of their word reaches the 8 to 16 years they told voters they would serve; a loyalist or a dealmaker finds their party in the minority; a fighter holds a safe seat; a climber is past 58 with no higher office; a true believer has seen a law on their cause; someone who puts home first wants to live there again. The news and their goodbye give the reason. Retirements over 64 quarters now run from 0.52 (climber) to 0.87 (keeps their word); before, 0.57 to 0.78.

**Real range.** Brookings, *Vital Statistics on Congress*, [Table 8-4](https://www.brookings.edu/wp-content/uploads/2024/11/8-4-Full.pdf), opened December 28, 2026: from 1993 to 2022 the average member voted with their party on 81% to 99% of party unity votes, across both parties and chambers. In the three careers Democrats average 89% and Republicans 87%. No range was recorded in the game before this. Test: `tests/party-line-1228.test.js`.

**Side effects checked.** 48 worlds of ten years each: 778 laws by other politicians after the change, 747 before; 5,014 bills passed a chamber against 4,934 (measured for the first change alone). What it did to turnover, and a mistake in how years of service were counted, are in npc-electoral-calibration.md ("Correction: years of service").

**Simplifications.** The same range is used for state legislatures, because no source for all states was found. How hard loyalty pulls (0.6 and 1.4) is the game's own tuning to stay in the range, not a measured value. The reasons for leaving and how much each one counts are invented; no source was opened for how retirements divide by personality.

## What people say between the big moments (2026-12-28)
A ten-year career was read as a list of dealings: 106 visits, calls and mentor talks said nothing at all, and only 4 were private meetings. So five people were clear afterward and the rest were names.
- **Visits, calls, mentor talks** (`vxVisit`, voices.js). The person says one thing the game has on record, in the voice of their kind: the memory of the player that weighs most, their own live bill, the job they want, the job they had, the cause they came for, or where they stand on something that matters to them (`VXVIEW`). Each comes up once in four years, and one law is one story. With nothing left a visit stays quiet. A sentence about somebody's own life belongs to the first person who says it (`vxMine`, `G.vx.$o`): in the replay seven people had told the same story, two of them in one phone call. The words for stating a view rest for two years after anybody uses them (`vxRest`). A mentor looks at the player's own bill and names the colleague closest to coming over (`VXWATCH`, `dlUndecided`), then talks about the work (`VXMENTOR`); the hint about how a colleague deals is spoken three times and told in passing after that. It changes words only: time, relationships and memories are the same with and without it.
- **The Office card** (`officePeopleH`, screens.js) tells the memory that weighs most (`vxWeigh`), not the newest courtesy. The Speaker and the member carrying the player's bill in the other chamber get how they deal, once the player has learned it, and one thing the two agree on (`chShared`, from the stored beliefs). The coolest colleague says what is wrong with the player's bill (`objOf`); if there is no bill in the chamber, or they are for it, the card says where the two are furthest apart.
- **First meetings.** Eight greetings for each kind, and none is used twice in a career (`vxNew`, `G.vx.$`); after that people give their name and cause. A job story is told once. Seven ways to arrive, six ways for a fighter to win an argument.
*Simplification:* the lines are written, not generated, so somebody met very often will in the end run out of new things to say. The people and what they say are invented; nothing here is a real-world claim.
Tests: `tests/visit-words-1228.test.js`, `tests/office-people-1228.test.js`, `tests/first-words-1228.test.js`.

## One line, one name (2026-12-28; `desktop-preview/src/living.js`, tests in `tests/living-1228.test.js`)
Nothing here copies a real rule or a real person. The nicknames, habits and job details are invented; no outside source is claimed.
- **The line about you** is the person's weightiest memory of the player, written out. Votes are counted, not repeated. In a list of the whole chamber a vote tally shows only for somebody who voted for at least three of the player's bills from the other party, or against one from the player's own party; otherwise nearly every row said the same thing. Files, meetings and leaders' cards show the tally always. Nobody without history gets a line.
- **Nicknames** come from counts the game keeps (`LVRULE`): party-line votes broken, laws carried, bills held in committee, promises to them broken, favors, a return to office. Thresholds were set by running three 56-quarter careers with an idle player until about one to four people in a chamber held a name at a time. They are never random. "Straight" is not given when four or more people qualify.
- **What they want** appears only after the player has heard it from them (`m.wnt`) or already knows it by the game's older rules.
- **Biographies** keep every fact the older ones had (job, town, first year in office, wing, district concern) and vary the rest. The text depends on the person's id and name only, so it never changes in a career.
- **Old promises** need 12 quarters, and one can come up in 6 quarters. The speech follows the recorded outcome (open, broken or kept).

Deliberate simplifications: party-line breaks and bills held in committee are counted from the version that added this, so in an older career those names take time to be earned. A name, once earned, stays with that person even if they behave differently later. A habit is shown, never acted on.
- **Views are spoken as sentences.** `POL` labels are for screens. When a person says where they stand (a visit, or about a bill) the words come from `POLSAY` in beliefs.js through `stSay`, always "we should ...". Reviewed by reading all 14 subjects. New subjects need five sentences there.
- **He or she.** The game writes its sentences with "they". On a person's own card, row, file, meeting panel and Office entry `heT`/`heH` print them with the word the biography uses, verbs included; a nickname's reason is stored that way for the papers. Words inside quotation marks are left alone, because "they" there is somebody else. Letters and notices that may name several people keep "they" (deliberate: a wrong guess would be worse).
- **Habits** are given out once (`m.hbt`), when the player and the person have first dealt, always the one fewest people in that chamber have. 86 exist, so nobody in a chamber shares one before all are used. New ones go at the end of the list, or existing careers change.
- **Years in office** are years served. The year of the first win is kept in `m.fw` when somebody leaves, so time away no longer moves it; careers saved earlier read the gap from the person's record, which holds the last eight entries.
- **A face with the name.** Somebody with a nickname is cast like a person the player deals with, while more than the reserve of paintings that suit them is free (`castKnown`).
