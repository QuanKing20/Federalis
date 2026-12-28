# Republic visual direction

Rewritten 2026-12-28 at the owner's request. The December 5 version described painted portraits as the look of the game; that is no longer true. The older text is in the file's Git history. This file says how the game looks now. Scores and faults per screen are in `docs/SCREEN-CHECKLIST.md`.

## People are campaign posters

DQuann chose this look on 2026-12-28 ("this is perfect"). Every person is shown as a flat campaign poster in four tones. How the posters are made, who gets which color, and their limits: `docs/research/portrait-posters.md`.

- Blue for Democrats, red for Republicans. Plum for independents, judges, constituents, neighbors, staff, company heads and a new character who has no party yet. The color follows the party.
- Skin tone matches the person's painting: darker skin fills with the middle tones, and cream is only the highlight.
- Someone with no portrait yet gets an initials card in the same poster colors, never a dark plate.
- Two people in one picture share it half and half. At the size of a coin, a poster shows only the face.
- The paintings stay in the package. Settings, "Portrait style", brings them back, and everybody keeps the same face in both. Old careers keep every face they have.
- No portraits are generated or trained unless DQuann asks. A poster is made only from a painting that already exists.

## Rooms are painted

Scenes behind the pages (offices, chambers, courtrooms, campaign rooms, the press desk) are brush-painted rooms with warm light and dark, quiet space. They give a page its place. They must never compete with text: words sit on a panel, not on the painting.

- The painting belongs to the page: a president sees Washington, not a statehouse.
- Do not repeat one room on every page, and do not add a scene only to fill space.
- A changed or replaced painting needs its entry in `desktop-preview/assets/scenes/accuracy.json` (see CLAUDE.md).

## Pages and papers

- Dark panels (about `#0a111a` at 88%) for the desk, lists and figures.
- Cream paper (`#fffaf0`, border `#a8935f`) for real documents: bills, letters, newspapers, decision cards. Paper needs dark ink (`#2a2218`, or `#443a28` for lesser text). Cream words on cream paper are the most common fault this project has had, so check every message, empty state and button on paper.
- Gold marks one main action or the chosen item, green moves time or means yes (`#1f6b3f` on paper), red means no or loss (`#a32a22` on paper). Blue and red also mean party, so always add a word or a letter to them.
- Serif for headings and names, sans serif for figures and controls.
- Text contrast at least 4.5 to 1. No text under 12 px.

## What a finished screen does

- The first view at 1280x720 shows what the page is for and the next thing to do. A banner may not push that out of sight.
- After a click, the result is visible without scrolling.
- An empty page says why it is empty and offers one next step.
- A chart with nothing to show is replaced by a sentence.
- Words are for a player: no version numbers, code names or programmer notes.
- Lists line up with what they describe. No half page is left blank beside a long column.

## Screens to match

The Portrait step of a new career, the title screen, election night with a result, and the signing sheets a governor or President gets.

## Checking a change

Open the real launcher and look at 1440x900 and 1280x720, and at 1706x919, which is DQuann's own window. Take the before and after pictures from the same career. `tools/qa/screens/tour.js` photographs every view.

Changes to shared style go at the end of `desktop-preview/src/ui4.css`, scoped to one page. Only one person edits shared style files at a time.
