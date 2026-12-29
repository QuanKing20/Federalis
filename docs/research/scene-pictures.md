# Background pictures: why they looked AI-made, and what replaced them (2026-12-29)

DQuann: "your pics look ai a bit still like the one with the book i like the layouts tho just rmeber to refine and jdge agaisnt rubric and use research to perfect".

## What gives an AI picture away (read 2026-12-29, search summaries, not full articles)
- Light and shadow that do not agree, or everything lit alike: https://www.alphr.com/how-to-spot-ai-generated-images/
- Surfaces too smooth or shiny, "uncanny" perfection: https://design.tutsplus.com/articles/is-this-image-ai-generated--cms-108441
- Garbled words, odd background objects, bent straight lines: https://pensezcybersecurite.gc.ca/sites/default/files/gcs-spottingai-web2024.pdf

Seen in our own 20: the same golden sunset in almost every window; gloss on every desk; invented charts and near-letters in the news room; identical furniture; places that do not exist; three painting styles mixed.

## Rubric (0 to 4; a picture ships at 3.5 or more)
1. A real American place that can be named, with a source that was opened.
2. No tell from the list above.
3. One style across all pages, and at home beside the illustrated portraits.
4. Recognizable at the size the page shows it, in a glance.
5. Quiet: it never competes with words or cards.
6. Belongs to the page and the player's office.

## Sources and rights
Photographs by Carol M. Highsmith, Library of Congress, Prints and Photographs Division. The rights line of every item page was read on 2026-12-29: "No known restrictions on publication." They are models only: nothing in the game is a photograph. Items and pages: `tools/scenes/photos.json`; places, matches and gaps: `desktop-preview/assets/scenes/accuracy.json`.

## Deliberate simplifications
- One place stands for a kind of place (one state house chamber for all states). It is never captioned as the player's own.
- A free photograph of the empty Oval Office was not found, so a president sees the White House from the south.
- Flat shapes on purpose, to match "Life before politics". No U.S. flag is drawn, because a small one could not keep 50 stars and 13 stripes.

## Tried and dropped
The same photographs run through a flat-tone filter. A fresh reviewer, seeing only the screens, called it a "posterize filter", still guessed AI for several, and scored the pages 1.2 to 3.1, while praising the crisp drawn pictures on Stories and Laws. So all 20 were drawn by hand instead (`tools/scenes/draw.js`, `draw-rooms.js`).
