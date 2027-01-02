# Trial of Unslop on one screen (2026-12-31)

DQuann asked to try [Unslop](https://github.com/heydamir/unslop) (Damir Sokolovsky, CC BY 4.0, read at commit 86c7e48a, 2026-12-31) on one weak screen. It is a set of written design rules for an AI assistant. Its own programs (page snapshot, video) were not run. Nothing was installed.

**Screen:** Justice, "Your state". Of the eleven pages looked at, it showed the most of the signs Unslop lists.

## Audit, by Unslop's list
- Five equal cards in a row, each with the same small bar, which says nothing the figure does not. Colored card edges.
- Nine equal cards, each an icon in a circle, a bold title and a vague line. Nothing led.
- Small capitals with wide spacing on section headings; other headings in another style.
- No picture that belongs only to this page. Two half-empty boxes lower down.
- A crime rate that moved from 320 to 321 was drawn as a steep climb.

## Direction
Grave, exact, civic. One bright thing: a hundred people (or case papers), counted from the game's own figure. Everything else quiet. Bills read like a court docket.

## Changed
- The hundred marks show whichever part of the system is strained; marks past 100 are red.
- The five stages are plain figures. The two bills that help the strained part most come first, on paper; the others are a list. All nine are kept.
- Which bills come first was measured with the game's own two-year projection (`JHELP`). `tests/justice-screen-1231.test.js` fails if it stops being true in Ohio, California or Alabama.
- Charts of crime rates have a scale of at least 10% either way.

## Not taken from Unslop
Its advice on fonts, gray surfaces and generated pictures: the game has its own type, colors and hand-drawn scenes.

## Not checked
No fresh reviewer has scored the page. No full career was played on it. "Compare states" was not redesigned.

# Second round: Economy, Energy, Nation (2026-12-31)

DQuann asked for more examples to judge by. Styles: `desktop-preview/src/figures-desk.css`.

| Page | What Unslop's list found | What it is now |
|---|---|---|
| Economy | Four equal cream cards with colored tops, nine-color industry bar repeated as squares in the table, home price drawn as a steep fall for a change of 0.03 | The chart is one sheet of paper and its measures are the tabs of that sheet. One bar color in the jobs table. Three uneven columns for housing, people and budget. |
| Energy | Three equal chart cards over four equal cream cards; the button to act was small and low | The power mix on paper is the one bright thing. The button stands beside the headline. The price leads the three charts. |
| Nation | Twelve equal cream cards, most with a small bar or line | The map is the picture. Six measures are one list beside it; the trend picker is one list below. |
| Justice | The bills had dropped below the first screen | The two that help most are also buttons under the headline (`cpJustDoH`). |

- Charts of home price and of the Nation page's trends cover at least 10% either side of the average (`ecSpan`).
- Dropped: the nine-color industry bar and the tiny lines in the trend picker. Their figures are all still in the table and the large chart.
- `tests/figures-pages-1231.test.js` checks the two buttons with a real mouse at 1138x613, text contrast, and chart scale. `tests/nation-courts-1227.test.js` asked for two columns of cream cards; it now asks for one list.

Not checked: no fresh reviewer has scored these pages, and no full career was played on them. The Energy pages "The nation" and "Energy bills", and Justice "Compare states", were not redesigned. The power mix still appears twice on Energy, as output and as capacity.

## Third pass, 1 January 2027: fresh score, a played career, fixes

DQuann saw the four pages and wrote "Def look good ngl": the look stays.

A fresh reviewer who saw only pictures (commit 2bed357f) scored Economy 3, Energy 3, Justice 3, Nation 2.5. Fixed after that: sentences that disagreed with the figures beside them (savings, reserve, best and worst measure, first-day history), the Economy map now follows the chosen figure, Economy has a next step ("Write a bill"), repeated sentences cut, one chart style with values on the lines.

Then one career was played in the real launcher at 1280x720: Tessa Monroe, Michigan. She won the State House seat again in 2028 (54.6%), lost a State Senate race in 2030, and was followed for three quarters out of office. Two laws were started from the Justice and Energy pages and passed. Most office letters were answered by a script that took the first sensible answer; page visits, bills, campaign choices and election nights were read from pictures. Found and fixed:

1. Justice and Energy offered a bill again while the player's own copy was before the legislature. The button now opens that bill; a bill already in force says so.
2. Energy bills were eight tall cards with their buttons below the window. They are one list now.
3. On the first day the same sentence about the inherited grid stood on all three Energy tabs and pushed the tabs down.
4. After loading a save, the first "Open" on a bill in the other chamber opened the player's own chamber.
5. "Look at another office" on Elections changed the top of the page while the player was far below, so it looked dead.
6. Justice never said what a passed law had changed. It now says "Down from 62% when this game began".
7. The Nation trend chart had no unit, and its color key broke away from its words.

Seen and left alone, because they are rules and not these pages: a $31 million rehabilitation law cut repeat arrests from 61% to 52% in one quarter, though the figure covers three years; Office can hold two letters that both say the governor is likely to veto the same bill; a caseworker can share a surname with the person whose case it is.

Not checked: a real Windows PC, a career as governor or President played by hand on these pages (only pictures), and saves from older versions beyond the existing tests.

A second fresh reviewer (pictures only, commit 08854a3a): Economy 3, Energy 3, Justice 3, Nation 2. Fixed after that score: the Nation headline now counts the colored dots below it, so it cannot disagree with them, and the page has a next step; the builders line no longer argues with the jobs table; the dates under the Energy charts stand under their points; the spare capacity range shows tenths; Hydro is in the first-day legend; Justice says what its offense count includes; a change says "From the last quarter"; the housing chart names its unit. Left: a President opens on the home state; the national recession is not in the state headline; some columns end early.

A third fresh reviewer (pictures only, commit 4013023f): Economy 3, Energy 3, Justice 3, Nation 2. Fixed after that score, not scored again: the parts of the Nation budget did not add up to the total beside them (now tested); air quality could worsen while early deaths fell, because the page showed a slow average next to a current count; household income now says it is before tax and for each person; the age bars run to 100%; Hydro keeps a sliver in the bar; a President's Economy tab names the state; an empty Attorney General post says so. Left from it: voter mood uses the same word for very different ranks, the same four figures stand in two places on Nation, and a President lands on the home state.

## Fourth round, 2027-01-01: every page to 3 or more

Fresh reviewers, pictures only, each on the version of that moment. Every named error was fixed before the next one looked.

| Review | Economy | Energy | Nation | Justice |
| --- | --- | --- | --- | --- |
| 1 | 3 | 2.5 | 2.5 | 3 |
| 2 | 2.5 | 3 | 2.5 | 3 |
| 3 | 2.5 | 2.5 | 3 | 3 |
| 4 | 3 | 3 | 2.5 | 3.5 |
| 5 | 3 | 3 | 2.5 | 3 |
| 6 | 3 | 2.5 | 3 | 3.5 |
| 7 | 3 | 2.5 | 3 | 3 |
| 8 | 3 | 2.5 | 3 | 3 |
| 9 | 3 | 3 | 3 | 3.5 |
| 10 | 3 | 3 | 2.5 | 3 |
| 11 | 3 | 2.5 | 3 | 3.5 |
| 12 | 3 | 3 | 3 | 3.5 |

The score of the last version stands in the pull request. Reviewers differ by half a point on the same page.

What changed:
- Economy: the headline, chart, map and bill button speak about one measure, and the page opens on what the state is worst at, or on unemployment when it has climbed 0.4 points within a year. The button never offers a minimum wage bill where the page says the minimum wage is already high for local pay.
- Energy: the headline says what the state is worst at beside the average state. In a quarter of extreme weather it says why the power cuts are longer. The source shares, plant sizes and spare capacity are each told once (the gauge has the figure, its history stands under it). The gold button opens the ready-made bill that answers the headline; the full list stands under it.
- Nation: one subject ("Ohio among the fifty states"), the bill button beside the line that names the weak spots, the state's line against the average state's, who governs the state instead of text copied from Economy. A President gets a headline about the country.
- Justice: "Arrested again" everywhere, plain English in the notes.

Left: lower halves are plainer than the first views; the country's unemployment (weighted by people) and the average state's (each state counts once) are both shown and labeled, which reviewers find easy to confuse; on the first day all industries show the same hiring figures.
