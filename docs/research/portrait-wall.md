# Portrait wall (step 1 of character creation), 2026-12-28

DQuann: the portrait menu "needs an utter and complete rework" and people looking alike "is a massive problem". No new portraits may be made, so the menu has to show the existing 269 paintings well.

## What was measured
- Tool: OpenCV Zoo face detector (YuNet) and face matcher (SFace), run once on this machine over the age-40 painting of all 269 identities. Models: https://huggingface.co/opencv/face_detection_yunet and https://huggingface.co/opencv/face_recognition_sface, downloaded 2026-12-28. Nothing from them ships in the game.
- SFace is made for photographs, so its scores on paintings are a guide, not a verdict. Final groups were decided by looking at contact sheets.
- 175 of 269 paintings (110 of 141 feminine, 64 of 128 masculine, counting only within the same presentation) have another painting scoring above 0.6; 20 pairs score above 0.7.
- Sorted by eye with those scores, the 269 paintings are about **111 different looks** (47 feminine, 64 masculine). About 40 of the feminine paintings are variations of one woman: brown hair, fair skin, blazer.
- The old order began with those. The most varied paintings (numbers 101 to 185 and 234 to 269) started on page 9 of 23.
- Mean similarity of neighbours in a six-wide grid: 0.364 before, 0.261 now. Feminine only: 0.418 before, 0.319 now.

## What the menu does
- `src/castwall.js`, `CW_LOOKS`: one line per look, in display order. The first painting stands on the wall; "+4" says four more of that kind wait behind it and appear as "Similar faces" beside the large portrait. All 269 stay reachable (test).
- The first six are set by hand; the rest are spread evenly from the first row to the last (2026-12-28, second pass).
  The first order put each face as far as possible from the 16 before it, which used up the varied faces early and left the most alike ones for the last five rows.
  Now the order is searched as a whole: alike faces repel each other, and every run of twelve holds its share of each presentation, skin tone and hair color and of the most common faces.
- The large portrait can be viewed at all seven ages. That is only a view; the character does not change.
- Tags (hair, skin, hair color) are judged by eye and used only by this menu. The catalog's own tags, which decide politicians' faces, are not changed.

## Limits
- This does not make new faces. Across a whole legislature the same 111 looks still have to serve everyone.
- Hair and glasses can change with age; tags describe the painting at about 40.
- Adding a painting: it appears by itself at the end of the wall; add it to `CW_LOOKS` to place it (the test fails until then).

## 2026-12-28, later: posters
- The wall shows campaign posters (docs/research/portrait-posters.md). 256 of the 269 people are offered; a filter that would leave nobody is switched off; "Red" hair is a filter only with the paintings on, and "Blond" is called "Light" with posters.
