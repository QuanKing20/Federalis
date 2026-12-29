# Screen checklist

This file is made by `node tools/qa/screens/checklist.js` from `docs/screens/checklist.json`. Change the JSON, not this file.

**Done: 112 of 218 screens.** Photographed and scored: 186. Known but not photographed yet: 32. The game is not finished while any screen is open.

Scores: 4 polished, 3 good, 2 usable but weak, 1 poor, 0 broken. The score is for the worse of 1440x900 and 1280x720. "First" is the score before any work. "Final" comes from a fresh reviewer who did not do the work. A screen is done only with an after picture and a final score of 3 or more, also when its first score was already 3.

Now: 0 screens score below 1, 1 from 1 to 1.5, 50 from 2 to 2.5, 135 at 3 or more.

Pictures were taken through the real launcher. The new-career steps were clicked through by a script pressing the shipped buttons. The other careers were started by a script and moved forward with the game's own advance button; governor, president and U.S. senator were also put in office by the script. No whole career has been played by hand for this list yet. The Portrait to Review steps of a new career are being reworked in another piece of work and are only scored here.

## Next three

1. **Older layouts: Menu and bars, Dispatch** (1.5). The opened side menu lies on top of the page and covers the portrait, the player's name in the top bar and the start of every item in the Waiting on you list.
2. **Start: Settings, "Other page layouts" open** (2). At 1280x720 the Back button lies over the Settings heading as the page scrolls, so the two collide.
3. **Pop-ups: Your own file, as a legislator** (2). The player's own page is the emptiest one: a broken sentence ('public school teacher. liberal in the Mainstream Democrats.') and two career lines, then a third or more of the panel is blank.

## Start

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Title, no saved career | [before](screens/before/start-title-new.webp) | 3.5 | – | The Settings link in the bottom left uses a flame icon, which does not suggest settings. | to do |
| Title, with a saved career | [before](screens/before/start-title-career.webp) | 3.5 | – | The Settings link in the bottom left uses a flame icon, which does not suggest settings. | to do |
| Settings | [before](screens/before/start-settings.webp) | 2.5 | – | At 1280x720 the Back button sits on top of the panel's gold edge and crowds the heading, and it touches the panel corner at 1440. | to do |
| Settings, "Other page layouts" open | [before](screens/before/start-settings-layouts.webp) | 2 | – | At 1280x720 the Back button lies over the Settings heading as the page scrolls, so the two collide. | to do |
| Load career, nothing saved | [before](screens/before/start-load-empty.webp) | 2.5 | – | With no saves the page is just four empty rows; nothing says there are no careers yet and there is no button to start one. | to do |
| Load career, with saves | [before](screens/before/start-load-slots.webp) | 2.5 | – | At 1280x720 the Export and Import buttons are cut to thin outlines at the bottom edge, with no text visible. | to do |
| Load career, a file that cannot be read | [before](screens/before/start-import-error.webp) · [after](screens/after/start-import-error.webp) | 1 | 3 | The error now stands at the top in a red box: which file, that the open career is safe, what to choose, and a button for it. Save times show the hour. Left over: in a low window the last slot is cut. | done |
| Question before loading over a running career | [before](screens/before/start-confirm-load.webp) | 2.5 | – | The three-line explanation about autosave slot A and free slots is hard to follow, just when the player needs a clear warning. | to do |
| Question before starting over a running career | [before](screens/before/start-confirm-replace.webp) | 2.5 | – | The three-line explanation about autosave slot A and free slots is confusing: it says the career goes away and also that it is kept automatically. | to do |
| New career, reuse your last character or start fresh | [before](screens/before/start-new-choice.webp) | 3.5 | – | At 1440x900 there is a wide empty gap between the two main choices and the row of ready-made people. | to do |
| "Saving your career" waiting screen | [before](screens/before/start-busy.webp) · [after](screens/after/start-busy.webp) | 1.5 | 3.5 | The room behind, your poster, one plain sentence and a bar that moves. Left over: the build number still shows in the corner. | done |
| Goodbye screen | [before](screens/before/start-goodbye.webp) · [after](screens/after/start-goodbye.webp) | 2 | 3.5 | Shows who you were and that the career is kept. | done |
| Designs window (Alt+G) | [before](screens/before/start-designs.webp) · [after](screens/after/start-designs.webp) | 0.5 | 3 | Rewritten in plain words, every choice explained, all choices kept. Left over: no small pictures of each choice, and nothing shows which quick choice is active. | done |
| Delete a kept career | none | – | – |  | not photographed yet |
| Save failed, or no room left | none | – | – |  | not photographed yet |

## New career

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Step 1, Portrait | [before](screens/before/create-1-portrait.webp) | 3.5 | – | At 1280x720 the Pick for me button drops onto a line of its own, which costs height and leaves only about two rows of faces in view. | to do |
| Step 2, Identity | [before](screens/before/create-2-identity.webp) | 3.5 | – | At 1440x900 there is a wide empty gap between the row of ages and the bottom strip. | to do |
| Step 3, Politics | [before](screens/before/create-3-politics.webp) | 3 | – | At 1280x720 the second row of political identities is entirely hidden, so Blue Dog, Reform Democrat and Your own mix are easy to miss. | to do |
| Step 4, Background | [before](screens/before/create-4-background.webp) | 2.5 | – | The campaign promises, a second decision on this step, are hidden below the fold: only a faded sliver of the heading shows at 1440 and nothing at 1280. | to do |
| Step 5, Home state | [before](screens/before/create-5-state.webp) | 2.5 | – | At 1280x720 the map is cut in half and the state list and seat choice are out of sight, so the main task of picking a state looks broken off. | to do |
| Step 6, Review | [before](screens/before/create-6-review.webp) | 3 | – | The five-step bars under each belief have no labels at either end, so the player cannot tell what the position means. | to do |
| First day in office | [before](screens/before/arrival-first-day.webp) | 2.5 | – | The Welcome briefing takes nearly the whole first view, so at 1280x720 the desk below it (Waiting on you, the work you can start) is cut off after two lines. | to do |

## Laws

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| First quarter, no laws yet | [before](screens/before/empty-laws.webp) · [after](screens/after/empty-laws.webp) | 2 | 3 | The bill count is right and the label list is folded away. | done |
| Citizen | [before](screens/before/laws-citizen.webp) · [after](screens/after/laws-citizen.webp) | 2 | 3 | Plain empty state, then bills on the way and rules in force. | done |
| Legislator | [before](screens/before/laws-legislator.webp) · [after](screens/after/laws-legislator.webp) | 2 | 3 | Plain empty state first, then bills on the way and rules in force. | done |
| President | [before](screens/before/laws-president.webp) · [after](screens/after/laws-president.webp) | 1.5 | 3 | Now about the United States, with the bills before Congress. | done |
| After one term | [before](screens/before/laws-later.webp) | 3 | – | The law shown first is a poor example, with little to say, while the two laws being challenged in court get no lead or link at the top. | to do |
| Year 4 | [before](screens/before/laws-year4.webp) | 2.5 | – | The long table leaves the right side empty for more than half the page, about 1,200 pixels, under a short detail panel. | to do |

## History

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| First quarter, nothing recorded yet | [before](screens/before/empty-history.webp) | 3 | – | At 1280x720 the four action buttons (Draft a bill and so on) are below the fold. | to do |
| Citizen | [before](screens/before/history-citizen.webp) · [after](screens/after/history-citizen.webp) | 2 | 3 | A private citizen is offered Draft a bill. | done |
| Legislator | [before](screens/before/history-legislator.webp) · [after](screens/after/history-legislator.webp) | 3 | 3 | Two paper cards are half blank. | done |
| Governor | [before](screens/before/history-governor.webp) · [after](screens/after/history-governor.webp) | 3 | 3 | Two paper cards are half blank. | done |
| President | [before](screens/before/history-president.webp) · [after](screens/after/history-president.webp) | 3 | 3 | Says "the legislature" to a President. | done |
| Former official | [before](screens/before/history-former.webp) · [after](screens/after/history-former.webp) | 2.5 | 3 | A former official is offered Draft a bill. | done |
| After one term | [before](screens/before/history-after-term.webp) · [after](screens/after/history-after-term.webp) | 2.5 | 3 | The action buttons sit far below the text. | done |
| Year 4 | [before](screens/before/history-year4.webp) · [after](screens/after/history-year4.webp) | 2.5 | 3 | One chart label is a three-line block. | done |
| The world | [before](screens/before/history-world.webp) | 2 | 2 | The filter form takes the first view; developer wording | to do |

## Drafting

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| First quarter | [before](screens/before/empty-draft.webp) · [after](screens/after/empty-draft.webp) | 2 | 3 | Three ready bills with faces and one button each. | done |
| Citizen (practice desk) | [before](screens/before/draft-citizen.webp) | 2.5 | – | At 1280x720 the text box where you write is below the fold, and the right third of the window is empty because the help panels have moved out of view. | to do |
| Legislator | [before](screens/before/draft-legislator.webp) | 2.5 | – | At 1280x720 all three 'Use this bill' buttons are below the bottom bar, so the main action is not visible. | to do |
| Governor | [before](screens/before/draft-governor.webp) · [after](screens/after/draft-governor.webp) | 2 | 3 | Three ready bills with real vote counts. | done |
| President | [before](screens/before/draft-president.webp) · [after](screens/after/draft-president.webp) | 2 | 3 | Three ready bills with real vote counts in Congress. | done |
| After "Use this bill" | [before](screens/before/draft-loaded.webp) · [after](screens/after/draft-loaded.webp) | 1.5 | 3 | The bill opens in view with one gold button for the next step. | done |
| Analysis | [before](screens/before/draft-analysis.webp) · [after](screens/after/draft-analysis.webp) | 2 | 3 | Price, vote count and the next button come first. | done |
| Final check before filing | [before](screens/before/draft-filing-sheet.webp) · [after](screens/after/draft-filing-sheet.webp) | 2 | 3.5 | The last check opens at the top with the filing button in view. | done |
| Text the desk cannot use | [before](screens/before/draft-rejected-text.webp) | 2 | – | The rejection is easy to miss: at 1440x900 it is a plain white line near the bottom of a side panel, and at 1280x720 it is not in view at all except for a grayed-out button. | to do |
| Empty page | [before](screens/before/draft-blank.webp) | 2.5 | – | At 1280x720 all three 'Use this bill' buttons are below the bottom bar and the first card's vote count is cut, so the main action is not visible. | to do |

## Guide

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| First page | [before](screens/before/guide-index.webp) | 3 | – | At 1280x720 the second row of question cards is cut at the bottom edge and the last two topic groups in the left list are hidden with no scroll hint. | to do |
| Opened from a screen | [before](screens/before/guide-for-screen.webp) | 2.5 | – | At 1280x720 the left topic list shows no sign of which page is open: the open 'Screen by screen > Office' entry is below the visible list and nothing hints that the list scrolls. | to do |
| A long topic | [before](screens/before/guide-long-topic.webp) | 2.5 | – | The walkthrough opens as six closed bars with no explanation showing, so the page looks empty and the player must click six times to read it. | to do |
| Search with a result | [before](screens/before/guide-search.webp) · [after](screens/after/guide-search.webp) | 2 | 3 | The hit is marked in the list and in the topic. | done |
| Search with no result | [before](screens/before/guide-search-empty.webp) | 2.5 | – | The no-match state is three small lines above a long empty column, and the suggested words are plain text instead of buttons. | to do |

## Election night

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| State race, before the first votes | [before](screens/before/night-opening.webp) · [after](screens/after/night-opening.webp) | 2 | 3 | Faces, one bar, buttons in view. | done |
| State race, half counted | [before](screens/before/night-midway.webp) · [after](screens/after/night-midway.webp) | 2 | 3 | Faces, one bar, buttons in view. | done |
| State race, won | [before](screens/before/night-result.webp) · [after](screens/after/night-result.webp) | 3 | 3 | Winner, shares and what comes next. | done |
| State race, lost | [before](screens/before/night-result-lost.webp) | 3.5 | – | The poll explanation is small and dense: it says 4.8 points behind but lists changes that total only 3.3. | to do |
| Presidential race, start | [before](screens/before/night-president-opening.webp) · [after](screens/after/night-president-opening.webp) | 2 | 3 | Every listed call adds up to the totals. | done |
| Presidential race, half counted | [before](screens/before/night-president-midway.webp) · [after](screens/after/night-president-midway.webp) | 2 | 3 | The race to 270 reads at a glance. | done |
| Presidential race, result | [before](screens/before/night-president-result.webp) · [after](screens/after/night-president-result.webp) | 2 | 3 | Electoral votes, closest states and what comes next. | done |
| Primary night | none | – | – |  | not photographed yet |
| Winning the presidency | none | – | – |  | not photographed yet |

## Pop-ups

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Warning before you advance with open requests | [before](screens/before/pop-advance-warning.webp) · [after](screens/after/pop-advance-warning.webp) | 2 | 3 | Names the matters and says plainly what happens to each. | done |
| Your own file, as a citizen | [before](screens/before/pop-citizen-dossier.webp) · [after](screens/after/pop-citizen-dossier.webp) | 1.5 | 3 | Says who you are, what you believe, what you promised and what to do next; nobody who never held a seat is called elected. Left over: party and wing are said twice at the top. | done |
| Your own file, as a legislator | [before](screens/before/pop-own-dossier.webp) | 2 | – | The player's own page is the emptiest one: a broken sentence ('public school teacher. liberal in the Mainstream Democrats.') and two career lines, then a third or more of the panel is blank. | to do |
| A colleague's file | [before](screens/before/pop-colleague-dossier.webp) | 3 | – | What the player can do is at the bottom, below the first view at both sizes, and its button shortens the bill name to 'Build 500 homes over 3 years at $2' ($200,000). | to do |
| File of someone in another office | [before](screens/before/pop-other-dossier.webp) | 2.5 | – | With no portrait, the person is shown as an initials card ('IM' over a state shape), which looks like a placeholder beside the painted colleagues. | to do |
| Big moment: defeat | [before](screens/before/pop-moment-defeat.webp) | 2.5 | – | 'Your term ends at the oath in January' is out of date: the screen behind already says Q1 2029 and 'Former official'. | to do |
| Big moment: a law signed | [before](screens/before/pop-moment-law.webp) | 3.5 | – | The text under the big title is thin: one short line on what changes and one name for who helped. | to do |
| Short notice in the corner | [before](screens/before/pop-notice.webp) | 3 | – | The notice is a plain black box with no icon or portrait, and 'They will remember it' does not say whether that is good or bad. | to do |
| Quarter report | [before](screens/before/pop-quarter-report.webp) | 3 | – | 'You open a campaign for the legislature' is stated under 'Your campaign' with no date, cost or next step. | to do |
| Quarter report after losing | [before](screens/before/pop-quarter-report-loss.webp) | 2.5 | – | At 1280x720 the line '2 decisions are waiting on your desk' is hidden behind the button row, with no sign that there is more to read. | to do |
| Save & load panel | [before](screens/before/pop-save-load.webp) | 3 | – | The three empty slots come first and the only real save, the autosave, is at the bottom. | to do |
| Big moment: sworn in | none | – | – |  | not photographed yet |
| Big moment: your bill passes a chamber | none | – | – |  | not photographed yet |
| Big moment: vetoed | none | – | – |  | not photographed yet |
| Big moment: removed from office | none | – | – |  | not photographed yet |
| Big moment: losing a primary | none | – | – |  | not photographed yet |
| Big moment: term limit reached | none | – | – |  | not photographed yet |
| Big moment: a project finished | none | – | – |  | not photographed yet |
| Receipt after a decision | none | – | – |  | not photographed yet |
| Help bubble when you point at something | none | – | – |  | not photographed yet |
| File of a judge | none | – | – |  | not photographed yet |
| File of a department head | none | – | – |  | not photographed yet |
| A bill's history | none | – | – |  | not photographed yet |

## Office

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/office-citizen.webp) · [after](screens/after/office-citizen.webp) | 2.5 | 3 | The platform box can be blank. | done |
| Community organizer | [before](screens/before/office-organizer.webp) · [after](screens/after/office-organizer.webp) | 2.5 | 3 | "No one runs it yet" appears four times. | done |
| Legislator, first quarter | [before](screens/before/office-first-quarter.webp) · [after](screens/after/office-first-quarter.webp) | 3 | 3 | The fourth card drops alone onto a second row at 1280 | done |
| Legislator, first year | [before](screens/before/office-legislator.webp) · [after](screens/after/office-legislator.webp) | 2.5 | 3 | The left list is long | done |
| Legislator, year 4 | [before](screens/before/office-year4.webp) · [after](screens/after/office-year4.webp) | 3 | 3 | Header is crowded at 1280 | done |
| U.S. senator | [before](screens/before/office-senator.webp) · [after](screens/after/office-senator.webp) | 2.5 | 3 | The answers start at the fold at 1280 | done |
| Governor | [before](screens/before/office-governor.webp) | 2.5 | 3 | Score again once PR 1052 joins | to do |
| Governor, a bill to sign | [before](screens/before/office-governor-bill-waiting.webp) | 2.5 | 2.5 | The waiting bill is fifth in the list; score again after PR 1052 | to do |
| Governor, a busy quarter | [before](screens/before/office-governor-later.webp) | 2.5 | 2.5 | Two waiting bills are fifth and sixth; score again after PR 1052 | to do |
| President | [before](screens/before/office-president.webp) | 2.5 | 3 | Score again once PR 1052 joins | to do |
| President, a bill to sign | [before](screens/before/office-president-bill-waiting.webp) | 2.5 | 2.5 | The waiting bill is seventh; score again after PR 1052 | to do |
| President, a busy quarter | [before](screens/before/office-president-later.webp) | 2.5 | 2.5 | Counts disagree, 14 and 13; score again after PR 1052 | to do |
| Former official | [before](screens/before/office-former.webp) · [after](screens/after/office-former.webp) | 2.5 | 3 | The locked run card does not look locked | done |
| A request told in confidence | none | – | – |  | not photographed yet |
| A roll call you must vote on | none | – | – |  | not photographed yet |

## Stories

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/stories-citizen.webp) · [after](screens/after/stories-citizen.webp) | 2.5 | 2.5 | 13 options in a ragged grid; four near-identical plant stories | to do |
| Community organizer | [before](screens/before/stories-organizer.webp) · [after](screens/after/stories-organizer.webp) | 2 | 3 | Blank right half beside two options | done |
| Legislator | [before](screens/before/stories-legislator.webp) · [after](screens/after/stories-legislator.webp) | 2 | 3 | Empty hole under a locked option | done |
| Right after a choice | [before](screens/before/stories-after-choice.webp) · [after](screens/after/stories-after-choice.webp) | 3 | 3 | The next card starts right at the fold | done |
| Legislator, year 4 | [before](screens/before/stories-year4.webp) · [after](screens/after/stories-year4.webp) | 2.5 | 3 | Second card is cut by the fold at 1280 | done |
| U.S. senator | [before](screens/before/stories-senator.webp) · [after](screens/after/stories-senator.webp) | 2.5 | 3 | Empty hole under a locked option | done |
| Governor | [before](screens/before/stories-governor.webp) · [after](screens/after/stories-governor.webp) | 2 | 3 | Option boxes have uneven heights | done |
| President | [before](screens/before/stories-president.webp) · [after](screens/after/stories-president.webp) | 2.5 | 3 | Cost tags differ between options | done |
| Former official | [before](screens/before/stories-former.webp) · [after](screens/after/stories-former.webp) | 2.5 | 3 | Finished stories still tagged Developing. | done |

## Executive

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Seen by a citizen | [before](screens/before/executive-citizen.webp) · [after](screens/after/executive-citizen.webp) | 3 | 3 | Party badges wrap unevenly at 1280 | done |
| Seen by a legislator | [before](screens/before/executive-legislator.webp) · [after](screens/after/executive-legislator.webp) | 3 | 3 | Party badges wrap unevenly at 1280 | done |
| Governor | [before](screens/before/executive-governor.webp) · [after](screens/after/executive-governor.webp) | 2.5 | 3 | One open decision fills the window at 1280 | done |
| Governor, bills to sign | [before](screens/before/executive-governor-bill-waiting.webp) · [after](screens/after/executive-governor-bill-waiting.webp) | 3 | 3.5 | The sponsor shows initials instead of a portrait | done |
| Governor, every section open | [before](screens/before/executive-governor-all-open.webp) · [after](screens/after/executive-governor-all-open.webp) | 2.5 | 3 | Some dollar figures lack commas. | done |
| President | [before](screens/before/executive-president.webp) · [after](screens/after/executive-president.webp) | 2.5 | 3 | Option cards differ in height. | done |
| President, bills to sign | [before](screens/before/executive-president-bill-waiting.webp) · [after](screens/after/executive-president-bill-waiting.webp) | 3 | 3 | The next section is cut by the bottom bar at 1280 | done |
| President, every section open | [before](screens/before/executive-president-all-open.webp) · [after](screens/after/executive-president-all-open.webp) | 2 | 3 | "A balanced proposal" sits above a deficit figure. | done |
| Choosing a department head | none | – | – |  | not photographed yet |
| Budget sent, passed or refused | none | – | – |  | not photographed yet |
| A crisis | none | – | – |  | not photographed yet |
| Impeachment | none | – | – |  | not photographed yet |

## People

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/people-citizen.webp) · [after](screens/after/people-citizen.webp) | 2 | 3 | The relationship column says "No dealings yet" on every row. | done |
| Legislator | [before](screens/before/people-legislator.webp) · [after](screens/after/people-legislator.webp) | 2.5 | 3 | Only about four rows show at 1280 | done |
| President | [before](screens/before/people-president.webp) · [after](screens/after/people-president.webp) | 1.5 | 3 | Relationship words wrap at 1280. | done |
| State Senate list | [before](screens/before/people-senate.webp) · [after](screens/after/people-senate.webp) | 2 | 3 | The relationship column says "No dealings yet" on every row. | done |
| Former officials and candidates | [before](screens/before/people-former.webp) | 2 | 2.5 | Lower half is empty; the bars have no label | to do |
| Search with no match | [before](screens/before/people-no-match.webp) · [after](screens/after/people-no-match.webp) | 2.5 | 3 | Large blank area beside the empty result | done |
| Year 4 | [before](screens/before/people-year4.webp) · [after](screens/after/people-year4.webp) | 1.5 | 3 | Most rows read Neutral 0. | done |

## Elections

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/elections-citizen.webp) · [after](screens/after/elections-citizen.webp) | 2 | 3 | The countdown gives no exact date | done |
| Community organizer | [before](screens/before/elections-organizer.webp) · [after](screens/after/elections-organizer.webp) | 2 | 3 | The countdown gives no exact date | done |
| Legislator | [before](screens/before/elections-legislator.webp) · [after](screens/after/elections-legislator.webp) | 2.5 | 3 | The primary countdown is shown twice | done |
| Primary campaign | [before](screens/before/elections-primary.webp) | 2.5 | – | Campaign actions are all below the fold; at 1280 the first view ends on a collapsed 'review filing, switch office or withdraw' bar. | to do |
| General election campaign | [before](screens/before/elections-general.webp) | 2.5 | – | The election is one quarter away, yet every campaign action is below the fold; at 1280 the first view ends on a collapsed 'switch office or withdraw' bar. | to do |
| After election night | [before](screens/before/elections-after-night.webp) | 3 | – | The last line, 'Your record and your promises are on the table again; the next race starts from here', is vague and does not tell the player what to do next. | to do |
| Exploring another office | [before](screens/before/elections-other-office.webp) | 2 | – | After asking to explore another office, the choices are barely in view: at 1440 the cards are cut in half and at 1280 not one card can be seen. | to do |
| Withdraw question | [before](screens/before/elections-withdraw.webp) · [after](screens/after/elections-withdraw.webp) | 1.5 | 3 | The card under the question repeats part of it | done |
| U.S. senator | [before](screens/before/elections-senator.webp) · [after](screens/after/elections-senator.webp) | 2 | 3 | The primary countdown is shown twice | done |
| Governor | [before](screens/before/elections-governor.webp) · [after](screens/after/elections-governor.webp) | 2 | 3 | Most of the office table is below the fold at 1280 | done |
| President | [before](screens/before/elections-president.webp) · [after](screens/after/elections-president.webp) | 2 | 3 | The campaign trail starts at the fold | done |
| Former official | [before](screens/before/elections-former.webp) | 2 | – | Nothing in the first view can be acted on: it is a banner and an eligibility table, and the gold petition button is at the very bottom of a page nearly four screens long. | to do |
| Question before you declare for an office | none | – | – |  | not photographed yet |
| Petition drive in progress | none | – | – |  | not photographed yet |
| Runoff or special election | none | – | – |  | not photographed yet |

## Chamber

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/legislature-citizen.webp) | 3 | – | Large empty holes in the middle of the page: nothing under Leadership and below THE CHAMBER while the right column runs on for about 400 more pixels. | to do |
| Community organizer | [before](screens/before/legislature-organizer.webp) | 3 | – | Large empty holes in the middle of the page: nothing under Leadership and below THE CHAMBER while the right column runs on for about 400 more pixels. | to do |
| Legislator | [before](screens/before/legislature-legislator.webp) · [after](screens/after/legislature-legislator.webp) | 3 | 3 | A Speaker can also chair a committee. | done |
| Legislator, year 4 | [before](screens/before/legislature-year4.webp) · [after](screens/after/legislature-year4.webp) | 2.5 | 3 | A Speaker can also chair a committee. | done |
| U.S. senator | [before](screens/before/legislature-senator.webp) · [after](screens/after/legislature-senator.webp) | 3 | 3 | The Vice President shows initials. | done |
| Governor | [before](screens/before/legislature-governor.webp) · [after](screens/after/legislature-governor.webp) | 3 | 3 | Little to do here for a governor until a bill arrives. | done |
| President | [before](screens/before/legislature-president.webp) | 2.5 | – | A very large empty hole, about 550 pixels tall and three quarters of the width, sits in the middle of the page beside the long Recorded division column. | to do |
| State Senate | [before](screens/before/chamber-senate.webp) · [after](screens/after/chamber-senate.webp) | 3 | 3 | Some chairs show initials. | done |
| U.S. House | [before](screens/before/chamber-us-house.webp) | 2.5 | – | The long Recorded division column leaves a very large empty hole, about 500 pixels tall and two thirds of the width, in the middle of the page. | to do |
| Seats colored by likely vote | [before](screens/before/chamber-whip-count.webp) · [after](screens/after/chamber-whip-count.webp) | 2.5 | 3 | The plan starts lower because the count comes first. | done |
| Your own bill open | [before](screens/before/chamber-own-bill.webp) | 2.5 | – | The bill's working area is a dense wall of small gray text: member lines and bracketed explanations at about 12px crammed into three columns. | to do |
| Meeting a member about your bill | [before](screens/before/chamber-meeting.webp) · [after](screens/after/chamber-meeting.webp) | 1.5 | 3 | The meeting comes first on the page: the poster, where they stand, what they said, and your answers as cards that say what each does. Left over: "Cordial" can stand over a line that says he was not pleased. | done |
| Hearing on your bill | none | – | – |  | not photographed yet |
| Amendment offer | none | – | – |  | not photographed yet |
| Final vote result | none | – | – |  | not photographed yet |

## Courts

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/courts-citizen.webp) · [after](screens/after/courts-citizen.webp) | 3 | 3 | Moderate and centrist labels disagree. | done |
| Legislator (state courts) | [before](screens/before/courts-legislator.webp) · [after](screens/after/courts-legislator.webp) | 3 | 3 | Two names are centered while the rest are left-aligned | done |
| Federal courts | [before](screens/before/courts-federal.webp) · [after](screens/after/courts-federal.webp) | 3 | 3 | Moderate and centrist labels disagree. | done |
| Governor | [before](screens/before/courts-governor.webp) · [after](screens/after/courts-governor.webp) | 3 | 3 | One name is centered while the rest are left-aligned | done |
| President | [before](screens/before/courts-president.webp) · [after](screens/after/courts-president.webp) | 3 | 3 | Moderate and centrist labels disagree. | done |
| A case in progress | none | – | – |  | not photographed yet |
| A seat to fill, as governor or president | none | – | – |  | not photographed yet |

## Nation

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/state-citizen.webp) · [after](screens/after/state-citizen.webp) | 2.5 | 3 | The lower trend chart has few points early on. | done |
| Legislator | [before](screens/before/state-legislator.webp) · [after](screens/after/state-legislator.webp) | 2.5 | 3 | The lower trend chart has few points early on. | done |
| Governor | [before](screens/before/state-governor.webp) · [after](screens/after/state-governor.webp) | 2.5 | 3 | The lower trend chart has few points early on. | done |
| President | [before](screens/before/state-president.webp) · [after](screens/after/state-president.webp) | 2 | 3 | The lower trend chart has few points early on. | done |
| Another state chosen | [before](screens/before/nation-other-state.webp) · [after](screens/after/nation-other-state.webp) | 2 | 3 | The lower charts stay on the home state. | done |

## Economy

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/economy-citizen.webp) · [after](screens/after/economy-citizen.webp) | 2 | 3 | National headline, four figures, one chart and the map in the first view. | done |
| Your state | [before](screens/before/economy-legislator.webp) · [after](screens/after/economy-legislator.webp) | 2 | 3 | Opens on the state's own numbers beside the nation's. | done |
| The nation | [before](screens/before/economy-nation.webp) · [after](screens/after/economy-nation.webp) | 2 | 3 | National headline, four figures, one chart and the map in the first view. | done |
| Federal budget | [before](screens/before/economy-federal-budget.webp) · [after](screens/after/economy-federal-budget.webp) | 2 | 3.5 | What Washington takes in, spends and borrows on one scale. | done |
| Governor | [before](screens/before/economy-governor.webp) · [after](screens/after/economy-governor.webp) | 2 | 3 | Opens on the state's own numbers, with a way into the budget. | done |
| President | [before](screens/before/economy-president.webp) · [after](screens/after/economy-president.webp) | 2 | 3 | The nation first, with the federal budget one press away. | done |

## Energy

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/energy-citizen.webp) · [after](screens/after/energy-citizen.webp) | 2.5 | 3 | The grid in one line, one bar and what is being built. | done |
| Your grid | [before](screens/before/energy-legislator.webp) · [after](screens/after/energy-legislator.webp) | 2.5 | 3 | The grid in one line and a clear way to an energy bill. | done |
| The nation | [before](screens/before/energy-nation.webp) · [after](screens/after/energy-nation.webp) | 2.5 | 3 | Map and comparison side by side; colors by rank. | done |
| Policy | [before](screens/before/energy-policy.webp) · [after](screens/after/energy-policy.webp) | 3 | 3.5 | Eight ready bills on cream cards. | done |
| President | [before](screens/before/energy-president.webp) · [after](screens/after/energy-president.webp) | 2 | 3 | The nation first, and what Congress can and cannot do. | done |
| A plant being built | none | – | – |  | not photographed yet |

## Justice

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/justice-citizen.webp) · [after](screens/after/justice-citizen.webp) | 2.5 | 3 | Where it strains, five cards, then the bills. | done |
| Your state | [before](screens/before/justice-legislator.webp) · [after](screens/after/justice-legislator.webp) | 2.5 | 3 | Where it strains, five cards, then the bills. | done |
| Compare states | [before](screens/before/justice-compare.webp) · [after](screens/after/justice-compare.webp) | 3 | 3 | Map, comparison and all fifty states. | done |
| Governor | [before](screens/before/justice-governor.webp) · [after](screens/after/justice-governor.webp) | 2.5 | 3 | Where it strains, five cards, then the bills. | done |
| President | [before](screens/before/justice-president.webp) · [after](screens/after/justice-president.webp) | 2 | 3 | Says what Washington can do, with two ways there. | done |

## Press

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/news-citizen.webp) | 3 | – | At 1280x720 two rows of tabs and the big nameplate push the lead story down, so its text and chart are cut off by the bottom bar. | to do |
| President | [before](screens/before/news-president.webp) | 3 | – | At 1280x720 the header and nameplate take over half the window and the lead story is cut off mid-sentence. | to do |
| Year 4 | [before](screens/before/news-year4.webp) | 2.5 | – | At 1280x720 the header, nameplate, tabs and search box fill the window, and the lead headline itself is cut off by the bottom bar with no story text visible. | to do |
| The Capitol Ledger | [before](screens/before/press-led.webp) · [after](screens/after/press-led.webp) | 3 | 3 | First column of the coverage table can be empty. | done |
| Commonwealth Herald | [before](screens/before/press-her.webp) · [after](screens/after/press-her.webp) | 3 | 3 | The approval line is flat early on. | done |
| The Free Dispatch | [before](screens/before/press-dis.webp) · [after](screens/after/press-dis.webp) | 3 | 3 | The approval line is flat early on. | done |
| Your state's news | [before](screens/before/press-section-ohio.webp) · [after](screens/after/press-section-ohio.webp) | 2.5 | 3 | Few stories early in a career. | done |
| National news | [before](screens/before/press-section-national.webp) · [after](screens/after/press-section-national.webp) | 2 | 3 | Few stories early in a career. | done |
| All stories | [before](screens/before/press-section-all-stories.webp) · [after](screens/after/press-section-all-stories.webp) | 2.5 | 3 | Headline styles differ between wire reports. | done |
| One story open | [before](screens/before/press-story-open.webp) | 2.5 | – | Opening a story looks almost the same as the front page: only a faint yellow highlight in the list changes, and there is no fuller article or way back. | to do |
| Search with no result | [before](screens/before/press-search-empty.webp) · [after](screens/after/press-search-empty.webp) | 0 | 3 | Rewritten: the page names the search, says what it read and what to try, and gives one button to undo it. Left over: a strip of unrelated notes under the answer. | done |
| Poll Watch | [before](screens/before/press-pollwatch.webp) · [after](screens/after/press-pollwatch.webp) | 2.5 | 3 | With no opponent the ballot poll says little. | done |
| A paper on the day you lose | none | – | – |  | not photographed yet |

## Older layouts

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Chamber, Original | [before](screens/before/old-legislature-0.webp) | 2 | – | A big, mostly empty title banner and an agenda box push the seating chart down so it is cut in half at 1440 and barely visible at 1280. | to do |
| Chamber, M1 Division Floor | [before](screens/before/old-legislature-1.webp) | 2 | – | The chamber tabs are four identical gold buttons, so you cannot see which is selected except for a small star, and at 1280 the seating chart is off the first view. | to do |
| Chamber, M2 Order Paper | [before](screens/before/old-legislature-2.webp) · [after](screens/after/old-legislature-2.webp) | 0 | 3 | Ink, headings, tabs and links redrawn; now called the printed daily calendar, with US words (roll call, not division). Left over: in a small window the seating plan starts below the first view. | done |
| Chamber, B Floor Operations | [before](screens/before/old-legislature-4.webp) | 2 | – | The useful parts, next actions, floor count and bill pipeline, are buried about two screens down a page of nearly 3,900 pixels. | to do |
| Office, Original | [before](screens/before/old-office-0.webp) | 2 | – | Every decision is laid out in full in one column, making a page over 4,000 pixels long, and at 1280 no choice for even the first one is visible. | to do |
| Office, day sheet | [before](screens/before/old-office-2.webp) · [after](screens/after/old-office-2.webp) | 1 | 3 | Readable again: one matter open on paper, the others one line each, so the page is half as long, and the first decision is in view at every size. Left over: "In motion" and "Ahead" are thin panels with one line each. | done |
| Office, authority board | [before](screens/before/old-office-3.webp) · [after](screens/after/old-office-3.webp) | 1 | 3 | Readable again: one matter open on paper, the others one line each, plain headings, no empty half page. Left over: in low windows the side column moves under the decisions. | done |
| Elections, Original | [before](screens/before/old-elections-0.webp) | 2 | – | The things you can do, such as fundraising and appearances, sit about two screens down a very long page, and the first view has no campaign action. | to do |
| Elections, standings sheet | [before](screens/before/old-elections-2.webp) | 2 | – | The full page is over 4,200 pixels long and has a huge empty hole under the tan polling sheet while the action list runs on beside it. | to do |
| Elections, terrain desk | [before](screens/before/old-elections-3.webp) | 2 | – | The full page is over 4,200 pixels long with a big empty hole under the nomination card, and no campaign action shows in the first view. | to do |
| Nation, A | [before](screens/before/old-state-nat1.webp) · [after](screens/after/old-state-nat1.webp) | 1.5 | 3 | State labels are small | done |
| Nation, B | [before](screens/before/old-state-nat2.webp) · [after](screens/after/old-state-nat2.webp) | 1.5 | 3 | Middle colors are close to each other | done |
| Economy, A and B | [before](screens/before/old-economy-nat1.webp) | 2 | – | The main chart is a flat line at the bottom of a large empty dark box, leaving a hole in the middle of the first view, and at 1280 the chart is below the fold. | to do |
| Energy, A and B | [before](screens/before/old-energy-nat1.webp) | 2.5 | – | The flat clip-art row of plants in the header looks childish beside the painted background and takes a large share of the first view. | to do |
| Justice, A and B | [before](screens/before/old-justice-nat1.webp) | 2.5 | – | The buttons that let you act, Draft a justice bill, are at the very bottom of a page more than two screens long, with no pointer to them at the top. | to do |
| History, A and B | [before](screens/before/old-history-nat1.webp) | 2.5 | – | At 1280x720 the career chart falls below the fold, leaving a large empty panel with one small portrait, and the chart itself is an almost flat line. | to do |
| Menu and bars, Current | [before](screens/before/old-shell-0.webp) | 2.5 | – | At 1280x720 the side menu is too short for its list: The Nation and Information groups, seven pages, are hidden, and at 1440 Press is cut in half. | to do |
| Menu and bars, Dispatch | [before](screens/before/old-shell-2.webp) | 1.5 | – | The opened side menu lies on top of the page and covers the portrait, the player's name in the top bar and the start of every item in the Waiting on you list. | to do |
| Executive desk (preview) | [before](screens/before/old-executive-desk.webp) | 2.5 | – | At 1280x720 the choices for the first decision are cut off by the bottom bar and the Levers of office panel is not in view at all. | to do |
