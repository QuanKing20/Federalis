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
