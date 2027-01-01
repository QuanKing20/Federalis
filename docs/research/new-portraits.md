# The new portraits

Every portrait in the game since 2027-01-01. The owner saw the campaign posters in new screenshots and asked "why am i seeing the old portraits"; before that, the new art was only in a separate test version.

## What is in the game
- `desktop-preview/assets/portraits-new`: 768 x 960, WebP quality 90. 256 cast members at seven ages and 15 judges at four: 1,852 pictures in one angular, illustrated style, drawn by the owner's Codex from the original paintings. Claude compared each batch with the paintings for likeness, skin tone, aging and style. All 271 people are approved (batch 10, 2026-12-31).
- Which folder is newest for each person: `WHERE-THE-NEWEST-PICTURES-ARE.md` in the project's files, portrait-reviews. On 2027-01-01 every picture was compared with that folder's file; all 1,852 match. A test holds their combined checksum.
- 13 retired people and 2 retired judges appear only in older careers and were **not** redrawn. Their 99 pictures are their own paintings, cut out and reduced to flat planes on the same blue wall by `tools/new-portraits/retired.py`. No image model is used. All 99 were looked at; five judge cutouts were outlined by hand.
- `index.js` in that folder lists everybody and what each drawing shows (hair, skin, glasses, first age with a beard), for the filters and for screen readers. `tools/new-portraits/index.js` writes it from `art/new-portraits/batch-*.json`.

## Rules
- Saves and the seeded random stream are never touched, and nobody who had a face loses or changes it. One rule gives out a face: on election night both nominees for President get one. In an older career that can change which face a few people who had none receive later.
- The drawings follow the corrected age order (`pfAgeFix`) in every career.
- A drawing that does not load falls back to the same person's painting. Settings, "Portrait style", shows the original paintings. A player who had picked paintings instead of posters starts with the new portraits and can choose again.
- A drawing has no party color. The name plate, the party badges and the yard signs on the Politics step carry it.
- The campaign posters are out of the game. Their files are kept in `art/posters`.
- On election night both nominees for President have a portrait while paintings are plentiful; the loser used to be an initials card.

## Replace a picture
1. Put the 768 x 960 masters of the people in one folder and write `art/new-portraits/batch-NN.json` (copy the last one). Labels are read by eye from the pictures.
2. `python3 tools/new-portraits/add.py art/new-portraits/batch-NN.json <folder>`
3. `node tools/new-portraits/index.js`, which also re-pins the launcher.
4. `node --test tests/new-portraits.test.js`. Its checksum has to be updated on purpose.

## Still open
- Nobody was added, so the library can still run dry late in a career: in 6 of 11 careers of 25 years some leader or chair stood behind an initials card at some point after year 15 (measured 2027-01-01 on this version). The exception for one Georgia career in `tests/casting-careers.test.js` is gone.
- 791 older prompts of the new art were never saved by Codex, so their sources could not be checked from the prompt text.
