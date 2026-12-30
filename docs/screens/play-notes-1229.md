# Playing one career for two in-game years (2026-12-29)

Played by clicking the real buttons in the real launcher at 1706x919: start menu, six setup steps, Ohio state
representative, first bill, meetings, eight quarters, a won re-election. Shared line 5b33983dd. Not tried: a
double-click on a real PC, other states and offices.

## Fixed
| What a player met | What it is now |
|---|---|
| Hearing witnesses: dark text on dark boxes, unreadable in the first hearing | Light cards, plain words for whose side each one takes, a warning when the numbers do not back them |
| "Markup is next, decide before advancing" after the committee had voted | The card goes away when the committee votes |
| A meeting left open stayed on top of the Chamber for a year | A meeting ends with its quarter |
| "Taken off the floor schedule" in the report, "floor vote this quarter" on the calendar | A vote that was called off leaves the calendar |
| "0% of the majority caucus in favor" for a bill 23 of 24 of them backed | A bill just reported says the leader decides next quarter |
| No word that a bill was filed | The bill's card says so |
| "they promised Sam Kowalski: Give a tax credit" | "Sam Kowalski promised you a Yea on this bill" |
| "Leaning Yea" after a flat yes | "Promised you a Yea" |
| "You open a campaign" when the player had done nothing | "The campaign for your seat in 2028 begins" |
| "It's a power grab. I fight those." from a member who leans Yea | They only say they are close |
| A party pressing its member over a bill the party itself backs | Only against a bill it does not back |
| Lunch promised to tell what a colleague wants, and did not | The receipt says what wins their vote |
| Race card for 2030 in the quarter you win 2028 | Waits until the race is about a year and a half away |
| "case at Labor Commissioner" | "case at the state Department of Labor" |
| "Hearing on Build 500 homes at $200" (cut inside $200,000) | The whole title |
| 86 would vote Yea in Drafting, 72 a moment later in the Chamber | Drafting says how many are solid and how many only lean |
| Two gold buttons with two names for one step in Drafting | One name, one gold button |
| Party letters dark on dark red and blue; stage names wrapping; "has not dealt with you" under every name; an empty corner at 1280 | Fixed |
| First day: finished platform step took most of the room; empty line above the calendar | PR 1151 (graphics thread) |
| People at 1440 wide: a click on a name seemed to do nothing, because the file opened 9,600 pixels down the page | The file opens at the top of the left column at every width |
| Top bar without the player's job in windows under 1360 | The job is always there; "4 of 4 left" instead of "4 / 4" |
| "Track record 0.0", "platform promises −1.0", "+4.0" in a file | Words: None yet, hurt by, a little warmer toward you |
| "Hiring fastest: Finance" when every industry is steady | A name only when one is hiring |
| Two letters with the same sentences | Five openings and eight closings per concern; none returns within the last dozen letters |
| "second reading, and the bill is placed on the calendar" | "It now waits on the calendar until the chamber's leaders set a floor vote" |
| A close-race card two years early, with nothing to do | Comes in the election year; a losing race still warns early |

## Still open
- Busy quarters: measured over three careers of twelve quarters, 0 to 7 open cards when each is answered, most in the first five. The card about a close race two years away is gone; the rest each ask for something real.
- The notice at the top right can cover a name or a button for a few seconds (co-sponsor list in small windows).
- Stories choice cards end at different heights.
- Elections: "Raise money" and "Meet voters" appear twice, once as one step (1 slot) and once as a plan (2 slots); "within the margin" and "points" are not explained on the page.
- Meetings: "Leave it there" and "What do you say?" show only when the window is tall; an empty place after five answers.

# One career by hand, creation through two elections (2026-12-29, second play)

Rafael Ortega, Republican, Wisconsin State Assembly, seed 41. Every choice made by hand through the real launcher. Elected again in November 2028 (58.7%) and November 2030 (59.2%). 48 faults noted, about 35 fixed; tests in `tests/hand-played-1229.test.js`.

## What was confusing, slow or boring, and what changed
- The same event came as two cards, or twice in the quarter report: joined, said once.
- Numbers did not add up beside each other (rounded money, 28 of 32 then 29 of 33, blocs short of the whole chamber): fixed at the source.
- "It failed, 49 to 47" did not say that 50 were needed; vetoes and leaders' reasons were cut or unclear: whole sentences now.
- A hearing already set was lost when the session ended; a bill with four in five members behind it was pulled for want of a push; a safe floor vote interrupted the desk. All three changed; rules in `docs/research/legislative-procedure.md`.
- Filing a bill again threw the player off the desk; it stays open.
- A clear desk had a half-empty calendar box; work comes first, the calendar is one line.
- A group asked for a pledge on the player's own bill (a free win): no longer.
- The first law was reported as taking one quarter instead of six.

## Found after the play, while photographing
- A finished story opened from the quarter report showed another story.
- On the first day the Stories page title lay over a card and the page said nothing was waiting while the desk had a decision: new first-day page.

## Not fixed here, sent to the systems thread
- A minimum-wage rise lowers the income of every fifth of households, the lowest included.
- Wisconsin's lower house is called State House, not State Assembly.
- Ohio shows its lieutenant governor's office as empty on the first day.

## Small things left
- Notices cover a name or button for a few seconds. The start menu has an empty band at 1440. Members outside the leadership can show initials, because new portraits are stopped.
