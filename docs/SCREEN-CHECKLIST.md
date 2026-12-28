# Screen checklist

This file is made by `node tools/qa/screens/checklist.js` from `docs/screens/checklist.json`. Change the JSON, not this file.

**Done: 16 of 218 screens.** Photographed and scored: 186. Known but not photographed yet: 32. The game is not finished while any screen is open.

Scores: 4 polished, 3 good, 2 usable but weak, 1 poor, 0 broken. The score is for the worse of 1440x900 and 1280x720. "First" is the score before any work. "Final" comes from a fresh reviewer who did not do the work. A screen is done only with an after picture and a final score of 3 or more, also when its first score was already 3.

Now: 0 screens score below 1, 8 from 1 to 1.5, 117 from 2 to 2.5, 61 at 3 or more.

Pictures were taken through the real launcher. The new-career steps were clicked through by a script pressing the shipped buttons. The other careers were started by a script and moved forward with the game's own advance button; governor, president and U.S. senator were also put in office by the script. No whole career has been played by hand for this list yet. The Portrait to Review steps of a new career are being reworked in another piece of work and are only scored here.

## Next three

1. **People: President** (1.5). The banner shows the wrong people: on the U.S. House tab it says '99 colleagues' and pictures Speaker Mahoney and Ohio state committee chairs, while the list below says 435 colleagues and Speaker Omar Thatcher.
2. **People: Year 4** (1.5). The Your Circle chart is broken at the bottom: the one strained person is cut in half and has no name, so the player cannot tell who it is.
3. **Elections: Withdraw question** (1.5). The withdraw confirmation is not in the first view at either size: it starts about 1,200 px down the page, so pressing Withdraw can look as if nothing useful happened.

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
| Goodbye screen | [before](screens/before/start-goodbye.webp) | 2 | – | The farewell screen is a few lines on a blank dark background with no art, so the game ends on its plainest screen. | to do |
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
| First quarter, no laws yet | [before](screens/before/empty-laws.webp) | 2 | – | The page contradicts itself: the top panel says 5 bills are before the legislature, while the list below is headed 2 bills not yet law. | to do |
| Citizen | [before](screens/before/laws-citizen.webp) | 2 | – | At 1280x720 the first view is a legend of eight labels for laws that do not exist; the Draft a bill and See bills buttons and the real list of bills are out of sight. | to do |
| Legislator | [before](screens/before/laws-legislator.webp) | 2 | – | At 1280x720 the first view is a legend of eight labels for laws that do not exist; the Draft a bill and See bills buttons and the real list of bills are out of sight. | to do |
| President | [before](screens/before/laws-president.webp) | 1.5 | – | A president is shown 'The lawbook · Ohio' and 'No law is in force in Ohio', while the list underneath is all U.S. House and Senate bills. | to do |
| After one term | [before](screens/before/laws-later.webp) | 3 | – | The law shown first is a poor example, with little to say, while the two laws being challenged in court get no lead or link at the top. | to do |
| Year 4 | [before](screens/before/laws-year4.webp) | 2.5 | – | The long table leaves the right side empty for more than half the page, about 1,200 pixels, under a short detail panel. | to do |

## History

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| First quarter, nothing recorded yet | [before](screens/before/empty-history.webp) | 3 | – | At 1280x720 the four action buttons (Draft a bill and so on) are below the fold. | to do |
| Citizen | [before](screens/before/history-citizen.webp) | 2 | – | The text says approval 'stood at 50% when your service ended' and draws an approval line, but this player is a private citizen who has never held office. | to do |
| Legislator | [before](screens/before/history-legislator.webp) | 3 | – | The nearly flat approval chart takes half the 1440 view and says little this early in a career. | to do |
| Governor | [before](screens/before/history-governor.webp) | 3 | – | The nearly flat approval chart takes half the 1440 view and says little this early in a career. | to do |
| President | [before](screens/before/history-president.webp) | 3 | – | The nearly flat approval chart takes half the 1440 view and says little this early in a career. | to do |
| Former official | [before](screens/before/history-former.webp) | 2.5 | – | The chart line carries on and rises after the player left office, although the text above it says there is no job approval now. | to do |
| After one term | [before](screens/before/history-after-term.webp) | 2.5 | – | The approval chart is nearly flat and takes most of the first view, saying little for the space it uses. | to do |
| Year 4 | [before](screens/before/history-year4.webp) | 2.5 | – | The totals row is cut in half by the bottom bar at 1440 and fully off screen at 1280. | to do |
| The world | [before](screens/before/history-world.webp) | 2 | – | The search and filters that control the list are at the very bottom of a long page, so the player sees '3 matching entries' with no sign of what they match. | to do |

## Drafting

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| First quarter | [before](screens/before/empty-draft.webp) | 2 | – | At 1280x720 the three starter bills are squeezed into the left two thirds beside a large empty area, and their Use this bill buttons fall below the fold. | to do |
| Citizen (practice desk) | [before](screens/before/draft-citizen.webp) | 2.5 | – | At 1280x720 the text box where you write is below the fold, and the right third of the window is empty because the help panels have moved out of view. | to do |
| Legislator | [before](screens/before/draft-legislator.webp) | 2.5 | – | At 1280x720 all three 'Use this bill' buttons are below the bottom bar, so the main action is not visible. | to do |
| Governor | [before](screens/before/draft-governor.webp) | 2 | – | At 1280x720 the starter cards are cut off before the vote counts and 'Use this bill' buttons, so the player sees no action at all. | to do |
| President | [before](screens/before/draft-president.webp) | 2 | – | At 1280x720 the starter cards are cut off before the vote counts and 'Use this bill' buttons, so the player sees no action at all. | to do |
| After "Use this bill" | [before](screens/before/draft-loaded.webp) | 1.5 | – | After pressing 'Use this bill' nothing visible changes except a small pop-up: the loaded text and the Analyze button it tells you to press are out of sight at both sizes. | to do |
| Analysis | [before](screens/before/draft-analysis.webp) | 2 | – | At 1280x720 the first view shows no analysis at all, only the starter cards again, so a player who pressed Analyze sees no result. | to do |
| Final check before filing | [before](screens/before/draft-filing-sheet.webp) | 2 | – | At 1440x900 the final check and its File this bill button are not in view; they sit about 1,900 pixels down, under the whole drafting page. | to do |
| Text the desk cannot use | [before](screens/before/draft-rejected-text.webp) | 2 | – | The rejection is easy to miss: at 1440x900 it is a plain white line near the bottom of a side panel, and at 1280x720 it is not in view at all except for a grayed-out button. | to do |
| Empty page | [before](screens/before/draft-blank.webp) | 2.5 | – | At 1280x720 all three 'Use this bill' buttons are below the bottom bar and the first card's vote count is cut, so the main action is not visible. | to do |

## Guide

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| First page | [before](screens/before/guide-index.webp) | 3 | – | At 1280x720 the second row of question cards is cut at the bottom edge and the last two topic groups in the left list are hidden with no scroll hint. | to do |
| Opened from a screen | [before](screens/before/guide-for-screen.webp) | 2.5 | – | At 1280x720 the left topic list shows no sign of which page is open: the open 'Screen by screen > Office' entry is below the visible list and nothing hints that the list scrolls. | to do |
| A long topic | [before](screens/before/guide-long-topic.webp) | 2.5 | – | The walkthrough opens as six closed bars with no explanation showing, so the page looks empty and the player must click six times to read it. | to do |
| Search with a result | [before](screens/before/guide-search.webp) | 2 | – | Searching 'filibuster' gives only a bare 'Glossary' link with no matching sentence, while the right side still shows an unrelated walkthrough. | to do |
| Search with no result | [before](screens/before/guide-search-empty.webp) | 2.5 | – | The no-match state is three small lines above a long empty column, and the suggested words are plain text instead of buttons. | to do |

## Election night

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| State race, before the first votes | [before](screens/before/night-opening.webp) | 2 | – | At 1280x720 (picture already at batch 1 of 6) the 'Next report' and 'Skip to results' buttons are off the bottom of the screen. | to do |
| State race, half counted | [before](screens/before/night-midway.webp) | 2 | – | At 1280x720 the 'Next report' and 'Skip to results' buttons are off the bottom of the screen, so the player sees no way to continue. | to do |
| State race, won | [before](screens/before/night-result.webp) | 3 | – | At 1280x720 the Continue button is cut by the bottom edge of the screen. | to do |
| State race, lost | [before](screens/before/night-result-lost.webp) | 3.5 | – | The poll explanation is small and dense: it says 4.8 points behind but lists changes that total only 3.3. | to do |
| Presidential race, start | [before](screens/before/night-president-opening.webp) | 2 | – | At 1280x720 the page is scrolled so the 'Live' header is cut off the top and the buttons sit against the bottom edge: the screen does not fit. | to do |
| Presidential race, half counted | [before](screens/before/night-president-midway.webp) | 2 | – | At 1280x720 the 'Next report' and 'Skip to results' buttons are below the bottom edge of the screen. | to do |
| Presidential race, result | [before](screens/before/night-president-result.webp) | 2 | – | At 1280x720 the Continue button is below the bottom edge (only its top outline shows), and the winner's name shrinks to a small heading above a large empty area. | to do |
| Primary night | none | – | – |  | not photographed yet |
| Winning the presidency | none | – | – |  | not photographed yet |

## Pop-ups

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Warning before you advance with open requests | [before](screens/before/pop-advance-warning.webp) | 2 | – | The warning is one gray line in the bottom bar; it names neither the request nor the person, and 'Advance anyway' is the brightest button, so it is easy to miss and click through. | to do |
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
| Citizen | [before](screens/before/office-citizen.webp) | 2.5 | – | The first decision sits below the fold at both sizes ('What needs a decision' is cut off at 1440 and unseen at 1280) while a nearly empty timeline fills the middle of the window. | to do |
| Community organizer | [before](screens/before/office-organizer.webp) | 2.5 | – | The three waiting decisions start below the fold at both sizes, while a nearly empty timeline fills the middle of the first view. | to do |
| Legislator, first quarter | [before](screens/before/office-first-quarter.webp) | 3 | – | The page says 'nothing to do' three times in the first view ('Waiting on you 0', 'Desk clear', 'Nothing waits on your answer') before offering the four starting actions. | to do |
| Legislator, first year | [before](screens/before/office-legislator.webp) | 2.5 | – | At 1280x720 the choices for the open request are cut off at their titles, so the player cannot see what each one does. | to do |
| Legislator, year 4 | [before](screens/before/office-year4.webp) | 3 | – | The left half of the page is empty for more than a screen under 'Desk file' while the right column carries everything. | to do |
| U.S. senator | [before](screens/before/office-senator.webp) | 2.5 | – | At 1280x720 a close vote must be decided but none of the voting choices is visible; only the top edge of the boxes shows above the bar. | to do |
| Governor | [before](screens/before/office-governor.webp) | 2.5 | – | Ten waiting items run down a narrow list about a thousand pixels long while the paper beside it ends early, leaving a big hole that shows only blurred background. | to do |
| Governor, a bill to sign | [before](screens/before/office-governor-bill-waiting.webp) | 2.5 | – | The bill waiting for signature is fifth in the list with no deadline, cut off at 1440 and invisible at 1280, while the page opens on optional orders instead. | to do |
| Governor, a busy quarter | [before](screens/before/office-governor-later.webp) | 2.5 | – | Thirteen waiting items make one very long narrow list, and next to it more than a screen height is empty blurred background. | to do |
| President | [before](screens/before/office-president.webp) | 2.5 | – | The page opens on item 3, optional orders in legal shorthand, while two matters marked 'before advancing' wait above it, and at 1280 the selected item is cut by the bottom bar. | to do |
| President, a bill to sign | [before](screens/before/office-president-bill-waiting.webp) | 2.5 | – | The Health Access Act waiting for signature is seventh in a thirteen-item list, out of sight at both sizes, while the page opens on optional orders at item 5. | to do |
| President, a busy quarter | [before](screens/before/office-president-later.webp) | 2.5 | – | The waiting count disagrees with itself in one view: 13 in the list heading, 14 in the side menu and bottom bar. | to do |
| Former official | [before](screens/before/office-former.webp) | 2.5 | – | At 1280x720 none of the choices for the open decision are visible: a seven-line paragraph and the big banner push them below the bar. | to do |
| A request told in confidence | none | – | – |  | not photographed yet |
| A roll call you must vote on | none | – | – |  | not photographed yet |

## Stories

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/stories-citizen.webp) · [after](screens/after/stories-citizen.webp) | 2.5 | 3 | Rebuilt around the open decision (PR 1116). Left over: three stories elsewhere tell the same tale. | done |
| Community organizer | [before](screens/before/stories-organizer.webp) | 2 | – | The first file has no headline: it opens with a grey label and a plain sentence, so the most important card looks weaker than the one below it. | to do |
| Legislator | [before](screens/before/stories-legislator.webp) · [after](screens/after/stories-legislator.webp) | 2 | 3 | Rebuilt around the open decision (PR 1116). Left over: "your own staff" is offered with 0 staff. | done |
| Right after a choice | [before](screens/before/stories-after-choice.webp) · [after](screens/after/stories-after-choice.webp) | 3 | 3.5 | What was said, what changed and what it cost, with one Done button (PR 1116). | done |
| Legislator, year 4 | [before](screens/before/stories-year4.webp) | 2.5 | – | The four choices in the first file sit in oversized boxes that are more than half empty, so at 1280 the last two are cut to their titles. | to do |
| U.S. senator | [before](screens/before/stories-senator.webp) · [after](screens/after/stories-senator.webp) | 2.5 | 3 | Rebuilt around the open decision (PR 1116). Left over: a federal case is tagged "Your state". | done |
| Governor | [before](screens/before/stories-governor.webp) · [after](screens/after/stories-governor.webp) | 2 | 3 | Rebuilt around the open decision (PR 1116). Left over: two near-identical constituent cases in a row. | done |
| President | [before](screens/before/stories-president.webp) | 2.5 | – | The page is a very long stack of four files in which most choice boxes are tall and nearly empty, many with only 'Reading who this touches...'. | to do |
| Former official | [before](screens/before/stories-former.webp) | 2.5 | – | At 1280x720 the first view is a wall of four paragraphs with no choice visible at all. | to do |

## Executive

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Seen by a citizen | [before](screens/before/executive-citizen.webp) | 3 | – | At 1280x720 the banner takes half the window, so only three of the seven cabinet cards show in full and the next row is cut by the bottom bar. | to do |
| Seen by a legislator | [before](screens/before/executive-legislator.webp) | 3 | – | At 1280x720 the banner takes half the window, so only three of seven cabinet cards show in full. | to do |
| Governor | [before](screens/before/executive-governor.webp) | 2.5 | – | At 1280x720 the first decision shows only the headings of two choices; the third choice and all consequences are below the fold, under a tall title banner and an 'all quiet' strip. | to do |
| Governor, bills to sign | [before](screens/before/executive-governor-bill-waiting.webp) | 3 | – | At 1280x720 the Sign and Veto buttons are cut off by the bottom bar, so the one thing to do here needs a scroll. | to do |
| Governor, every section open | [before](screens/before/executive-governor-all-open.webp) | 2.5 | – | With the levers open, everything is squeezed into a narrow right column that runs about a screen and a half past the rest of the page beside empty space. | to do |
| President | [before](screens/before/executive-president.webp) | 2.5 | – | At 1280x720 the choices for the first decision are cut off after one line, and the third choice is out of sight. | to do |
| President, bills to sign | [before](screens/before/executive-president-bill-waiting.webp) | 3 | – | Large blank cream area at the lower left of the signing sheet while the vote figures and choices are squeezed into the right half. | to do |
| President, every section open | [before](screens/before/executive-president-all-open.webp) | 2 | – | The opened levers form a narrow small-print column about two screens longer than the rest of the page, with the whole area to its left empty. | to do |
| Choosing a department head | none | – | – |  | not photographed yet |
| Budget sent, passed or refused | none | – | – |  | not photographed yet |
| A crisis | none | – | – |  | not photographed yet |
| Impeachment | none | – | – |  | not photographed yet |

## People

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/people-citizen.webp) | 2 | – | At 1280x720 the banner, portraits and filters use up the first 460 px, so only one of the 99 people is visible in the list. | to do |
| Legislator | [before](screens/before/people-legislator.webp) · [after](screens/after/people-legislator.webp) | 2.5 | 3 | Rebuilt list and leaders strip (PR 1116). Left over: only three rows fit at 1280x720. | done |
| President | [before](screens/before/people-president.webp) | 1.5 | – | The banner shows the wrong people: on the U.S. House tab it says '99 colleagues' and pictures Speaker Mahoney and Ohio state committee chairs, while the list below says 435 colleagues and Speaker Omar Thatcher. | to do |
| State Senate list | [before](screens/before/people-senate.webp) | 2 | – | The banner portraits do not match the tab: State Senate is open, but the strip still shows the House Speaker, the House minority leader and House chairs. | to do |
| Former officials and candidates | [before](screens/before/people-former.webp) | 2 | – | The page is mostly empty: one or two cards hug the left edge and about two thirds of the width is bare background, all the way down. | to do |
| Search with no match | [before](screens/before/people-no-match.webp) · [after](screens/after/people-no-match.webp) | 2.5 | 3 | Says what was searched and offers one way out (PR 1116). Left over: the rest of the page is blank. | done |
| Year 4 | [before](screens/before/people-year4.webp) | 1.5 | – | The Your Circle chart is broken at the bottom: the one strained person is cut in half and has no name, so the player cannot tell who it is. | to do |

## Elections

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/elections-citizen.webp) | 2 | – | Filing closes this quarter, but the first view never says so clearly: the warning and the petition buttons sit below the fold, so a player could press Advance and miss the race. | to do |
| Community organizer | [before](screens/before/elections-organizer.webp) | 2 | – | The headline tells an unelected organizer 'Your next chance: President, 2028', which the page itself calls a long shot further down, while the realistic state seat closes for filing this quarter and that warning is below the fold. | to do |
| Legislator | [before](screens/before/elections-legislator.webp) | 2.5 | – | The first view shows a poll but none of the campaign actions; the only page buttons in sight are 'Exploring another office' and 'Withdraw from the race', and at 1280 the bottom bar cuts into them. | to do |
| Primary campaign | [before](screens/before/elections-primary.webp) | 2.5 | – | Campaign actions are all below the fold; at 1280 the first view ends on a collapsed 'review filing, switch office or withdraw' bar. | to do |
| General election campaign | [before](screens/before/elections-general.webp) | 2.5 | – | The election is one quarter away, yet every campaign action is below the fold; at 1280 the first view ends on a collapsed 'switch office or withdraw' bar. | to do |
| After election night | [before](screens/before/elections-after-night.webp) | 3 | – | The last line, 'Your record and your promises are on the table again; the next race starts from here', is vague and does not tell the player what to do next. | to do |
| Exploring another office | [before](screens/before/elections-other-office.webp) | 2 | – | After asking to explore another office, the choices are barely in view: at 1440 the cards are cut in half and at 1280 not one card can be seen. | to do |
| Withdraw question | [before](screens/before/elections-withdraw.webp) | 1.5 | – | The withdraw confirmation is not in the first view at either size: it starts about 1,200 px down the page, so pressing Withdraw can look as if nothing useful happened. | to do |
| U.S. senator | [before](screens/before/elections-senator.webp) | 2 | – | The election date contradicts itself: the page says your seat is on the 2028 ballot, while the bottom bar says 'Your election: Q4 2030' and the Road Ahead table shows no Senate race in 2028. | to do |
| Governor | [before](screens/before/elections-governor.webp) | 2 | – | The page contradicts itself: the Road Ahead table says the legislative seat and U.S. House are 'Within reach', while the cards below say they are not open because 'You hold executive office'. | to do |
| President | [before](screens/before/elections-president.webp) | 2 | – | A long stretch lower down uses only the left half: rivals, endorsements and battleground states are stacked in one column beside more than a full screen of empty space. | to do |
| Former official | [before](screens/before/elections-former.webp) | 2 | – | Nothing in the first view can be acted on: it is a banner and an eligibility table, and the gold petition button is at the very bottom of a page nearly four screens long. | to do |
| Question before you declare for an office | none | – | – |  | not photographed yet |
| Petition drive in progress | none | – | – |  | not photographed yet |
| Runoff or special election | none | – | – |  | not photographed yet |

## Chamber

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/legislature-citizen.webp) | 3 | – | Large empty holes in the middle of the page: nothing under Leadership and below THE CHAMBER while the right column runs on for about 400 more pixels. | to do |
| Community organizer | [before](screens/before/legislature-organizer.webp) | 3 | – | Large empty holes in the middle of the page: nothing under Leadership and below THE CHAMBER while the right column runs on for about 400 more pixels. | to do |
| Legislator | [before](screens/before/legislature-legislator.webp) | 3 | – | The right column is crowded and uneven: buttons wrap under some bills and sit beside each other under others, and every Co-sponsor button is as bright as Draft a bill. | to do |
| Legislator, year 4 | [before](screens/before/legislature-year4.webp) | 2.5 | – | A very large empty hole, about 500 pixels tall and three quarters of the width, sits in the middle of the page beside the long Recorded division column. | to do |
| U.S. senator | [before](screens/before/legislature-senator.webp) | 3 | – | The right column is crowded and uneven: bill buttons wrap to a second row under some bills and not others, and every Co-sponsor button is as bright as Draft a bill. | to do |
| Governor | [before](screens/before/legislature-governor.webp) | 3 | – | Nothing here lets a governor act: the note says you sign or veto, but there is no button or link to bills on their way to the desk. | to do |
| President | [before](screens/before/legislature-president.webp) | 2.5 | – | A very large empty hole, about 550 pixels tall and three quarters of the width, sits in the middle of the page beside the long Recorded division column. | to do |
| State Senate | [before](screens/before/chamber-senate.webp) | 3 | – | Empty holes on the page: nothing under Leadership and beside THE CHAMBER while the right column runs on. | to do |
| U.S. House | [before](screens/before/chamber-us-house.webp) | 2.5 | – | The long Recorded division column leaves a very large empty hole, about 500 pixels tall and two thirds of the width, in the middle of the page. | to do |
| Seats colored by likely vote | [before](screens/before/chamber-whip-count.webp) | 2.5 | – | The seats are colored by likely vote but no Yea, Nay and Undecided totals are shown for the bill, so the player must count seats. | to do |
| Your own bill open | [before](screens/before/chamber-own-bill.webp) | 2.5 | – | The bill's working area is a dense wall of small gray text: member lines and bracketed explanations at about 12px crammed into three columns. | to do |
| Meeting a member about your bill | [before](screens/before/chamber-meeting.webp) · [after](screens/after/chamber-meeting.webp) | 1.5 | 3 | The meeting comes first on the page: the poster, where they stand, what they said, and your answers as cards that say what each does. Left over: "Cordial" can stand over a line that says he was not pleased. | done |
| Hearing on your bill | none | – | – |  | not photographed yet |
| Amendment offer | none | – | – |  | not photographed yet |
| Final vote result | none | – | – |  | not photographed yet |

## Courts

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/courts-citizen.webp) | 3 | – | The first view gives nothing to do or decide: a big banner says no law is challenged, then a roster of justices follows. | to do |
| Legislator (state courts) | [before](screens/before/courts-legislator.webp) | 3 | – | The first view gives nothing to do or decide: a big banner says no law is challenged, then a roster of judges follows. | to do |
| Federal courts | [before](screens/before/courts-federal.webp) | 3 | – | The first view gives nothing to do or decide: a big banner says no law is challenged, then a roster of justices follows. | to do |
| Governor | [before](screens/before/courts-governor.webp) | 3 | – | The first view gives a governor nothing to do: a big banner says no law is challenged, then a roster of judges with no word on the governor's own power over the court. | to do |
| President | [before](screens/before/courts-president.webp) | 3 | – | The first view gives a president nothing to do and does not mention the power to nominate; that is only hinted in a small Nominees box about 1,400 pixels down. | to do |
| A case in progress | none | – | – |  | not photographed yet |
| A seat to fill, as governor or president | none | – | – |  | not photographed yet |

## Nation

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/state-citizen.webp) | 2.5 | – | At 1280 the bottom third of the map, the colour key and the last row of cards are cut off by the bottom bar. | to do |
| Legislator | [before](screens/before/state-legislator.webp) | 2.5 | – | At 1280 the bottom third of the map, the colour key and the last row of cards are cut off by the bottom bar. | to do |
| Governor | [before](screens/before/state-governor.webp) | 2.5 | – | At 1280 the bottom third of the map, the colour key and the last row of cards are cut off by the bottom bar. | to do |
| President | [before](screens/before/state-president.webp) | 2 | – | 'National conditions' says 'The President is a Republican' while the player is the president and a Democrat. | to do |
| Another state chosen | [before](screens/before/nation-other-state.webp) | 2 | – | After California is chosen, the right-hand cards still show only Ohio; California's figures are below the first view, so picking a state seems to do nothing. | to do |

## Economy

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/economy-citizen.webp) | 2 | – | The big chart in the middle left draws a flat 2.0% line under a large empty dark area, so the centre of the first view looks unfinished; at 1280x720 the line is off screen and only the empty box shows. | to do |
| Your state | [before](screens/before/economy-legislator.webp) | 2 | – | The page is titled Ohio economic conditions, but the headline, all four cards and the chart are national; Ohio's own numbers start below the fold. | to do |
| The nation | [before](screens/before/economy-nation.webp) | 2 | – | The big chart in the middle left draws a flat 2.0% line under a large empty dark area, so the centre of the first view looks unfinished; at 1280x720 the line is off screen and only the empty box shows. | to do |
| Federal budget | [before](screens/before/economy-federal-budget.webp) | 2 | – | The first view is titled Federal fiscal report but shows only growth, inflation and the unemployment map; every budget figure is below the fold. | to do |
| Governor | [before](screens/before/economy-governor.webp) | 2 | – | The page is titled Michigan economic conditions, but the headline, all four cards and the chart are national; Michigan's own numbers start below the fold. | to do |
| President | [before](screens/before/economy-president.webp) | 2 | – | The big chart in the middle left draws a flat 2.0% line under a large empty dark area, so the centre of the first view looks unfinished; at 1280x720 the line is off screen and only the empty box shows. | to do |

## Energy

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/energy-citizen.webp) | 2.5 | – | The bright orange and teal background painting shows through between and behind the panels, competing with the text and making the page look busy. | to do |
| Your grid | [before](screens/before/energy-legislator.webp) | 2.5 | – | The bright orange and teal background painting shows through between and behind the panels, competing with the text and making the page look busy. | to do |
| The nation | [before](screens/before/energy-nation.webp) | 2.5 | – | It opens comparing Ohio with Ohio, so the Selected and Home columns are identical and every difference is 0; nothing useful shows until a state is picked, and no text says so. | to do |
| Policy | [before](screens/before/energy-policy.webp) | 3 | – | The line 'State drafting jurisdiction · filing chamber available' under the heading is jargon that tells the player nothing. | to do |
| President | [before](screens/before/energy-president.webp) | 2 | – | The president is shown 'Your grid' for Ohio, titled as Ohio's electricity system, instead of the national picture. | to do |
| A plant being built | none | – | – |  | not photographed yet |

## Justice

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/justice-citizen.webp) | 2.5 | – | The nine ready-made justice bills, the only things to do here, are below the first view at both sizes. | to do |
| Your state | [before](screens/before/justice-legislator.webp) | 2.5 | – | The nine ready-made justice bills, the only things to do here, are below the first view at both sizes. | to do |
| Compare states | [before](screens/before/justice-compare.webp) | 3 | – | Alabama is chosen for no stated reason, and police, beds and re-arrest are almost the same as Ohio's, so half the table says nothing. | to do |
| Governor | [before](screens/before/justice-governor.webp) | 2.5 | – | The nine ready-made justice bills, the only things to do here, are below the first view at both sizes. | to do |
| President | [before](screens/before/justice-president.webp) | 2 | – | The president is shown Ohio's justice system as 'Your state' with nothing saying what a president can do; the page's last line says federal drug and immigration law 'is not yours to change'. | to do |

## Press

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
| Citizen | [before](screens/before/news-citizen.webp) | 3 | – | At 1280x720 two rows of tabs and the big nameplate push the lead story down, so its text and chart are cut off by the bottom bar. | to do |
| President | [before](screens/before/news-president.webp) | 3 | – | At 1280x720 the header and nameplate take over half the window and the lead story is cut off mid-sentence. | to do |
| Year 4 | [before](screens/before/news-year4.webp) | 2.5 | – | At 1280x720 the header, nameplate, tabs and search box fill the window, and the lead headline itself is cut off by the bottom bar with no story text visible. | to do |
| The Capitol Ledger | [before](screens/before/press-led.webp) | 3 | – | At 1280x720 the header, two tab rows and nameplate push the lead story down so it is cut off after three lines. | to do |
| Commonwealth Herald | [before](screens/before/press-her.webp) | 3 | – | At 1280x720 the header, two tab rows and nameplate use over half the window, cutting off the map picture under the lead story. | to do |
| The Free Dispatch | [before](screens/before/press-dis.webp) | 3 | – | At 1280x720 the header, two tab rows and nameplate leave room for only the headline and two lines of the lead story. | to do |
| Your state's news | [before](screens/before/press-section-ohio.webp) | 2.5 | – | The right column is blank paper for most of the page because only two stories are listed. | to do |
| National news | [before](screens/before/press-section-national.webp) | 2 | – | The National section holds one story, and it is about Ohio lawmakers three quarters ago, so the section looks wrong and empty. | to do |
| All stories | [before](screens/before/press-section-all-stories.webp) | 2.5 | – | At 1280x720 the lead headline is cut in half by the bottom bar and only one story of 21 is visible, though this view is for browsing the list. | to do |
| One story open | [before](screens/before/press-story-open.webp) | 2.5 | – | Opening a story looks almost the same as the front page: only a faint yellow highlight in the list changes, and there is no fuller article or way back. | to do |
| Search with no result | [before](screens/before/press-search-empty.webp) · [after](screens/after/press-search-empty.webp) | 0 | 3 | Rewritten: the page names the search, says what it read and what to try, and gives one button to undo it. Left over: a strip of unrelated notes under the answer. | done |
| Poll Watch | [before](screens/before/press-pollwatch.webp) | 2.5 | – | The main poll box is half empty at 1440, with a pointless 'Recorded sample total 100%' line, because the only candidate polled is the player. | to do |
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
| Nation, A | [before](screens/before/old-state-nat1.webp) | 1.5 | – | The whole right third of the page is empty, and the map this page is about is squeezed into a tiny box below the fold (not visible at all at 1280). | to do |
| Nation, B | [before](screens/before/old-state-nat2.webp) | 1.5 | – | The whole right third of the page is empty, and the state tiles are squeezed into a tiny box below the fold (not visible at all at 1280). | to do |
| Economy, A and B | [before](screens/before/old-economy-nat1.webp) | 2 | – | The main chart is a flat line at the bottom of a large empty dark box, leaving a hole in the middle of the first view, and at 1280 the chart is below the fold. | to do |
| Energy, A and B | [before](screens/before/old-energy-nat1.webp) | 2.5 | – | The flat clip-art row of plants in the header looks childish beside the painted background and takes a large share of the first view. | to do |
| Justice, A and B | [before](screens/before/old-justice-nat1.webp) | 2.5 | – | The buttons that let you act, Draft a justice bill, are at the very bottom of a page more than two screens long, with no pointer to them at the top. | to do |
| History, A and B | [before](screens/before/old-history-nat1.webp) | 2.5 | – | At 1280x720 the career chart falls below the fold, leaving a large empty panel with one small portrait, and the chart itself is an almost flat line. | to do |
| Menu and bars, Current | [before](screens/before/old-shell-0.webp) | 2.5 | – | At 1280x720 the side menu is too short for its list: The Nation and Information groups, seven pages, are hidden, and at 1440 Press is cut in half. | to do |
| Menu and bars, Dispatch | [before](screens/before/old-shell-2.webp) | 1.5 | – | The opened side menu lies on top of the page and covers the portrait, the player's name in the top bar and the start of every item in the Waiting on you list. | to do |
| Executive desk (preview) | [before](screens/before/old-executive-desk.webp) | 2.5 | – | At 1280x720 the choices for the first decision are cut off by the bottom bar and the Levers of office panel is not in view at all. | to do |
