# The new portraits, batch by batch

Asked for by the owner on 2026-12-30 ("can we start implementing as we make"). The owner's Codex redraws the cast in one angular, illustrated style; each batch is reviewed against the original paintings, and approved people go into a **test version**. The regular game keeps its current faces until everybody is redrawn, so the two styles never mix there.

## Add a batch
1. Copy the 768 x 960 WebP masters of the *approved* people to one folder. Compare them with the batch's review PDF.
2. Write `art/new-portraits/batch-NN.json` (copy the last one): each person, what the drawing shows, and the file letters from 22 to 80 as printed in the PDF.
3. `python3 tools/new-portraits/add.py art/new-portraits/batch-NN.json <folder>` checks everything, then adds the pictures.
4. `node --test tests/new-portraits.test.js`
5. `node tools/new-portraits/build.js <new empty folder>` builds the test version. It also adds the pinned Windows copy of Node; `check-zip.js` fails on a zip without it. Look at the wall, Politics, People and Executive in it.

A corrected picture uses the same name and steps. If a person appears in two batch files, the later one counts.

## How it works
- `src/newart.js` does nothing unless `assets/portraits-new/index.js` is loaded. Only the build adds that file.
- Finished people: `art/new-portraits/files`, 768 x 960, WebP quality 90, about 35 KB each. The large card is up to about 860 wide.
- Everybody else, judges included: the earlier illustrated drawing from pull request 1186, commit `117ff9fad`, taken from git by the build and packed at quality 86. That art is a stand-in and is not stored on this branch again. Some of these drawings are not true to the person yet; that is why they are being redrawn.
- Who owns which face, saves and the random stream are untouched. A new picture that does not load falls back to the same person's painting.
- The new drawings follow the corrected age order (`pfAgeFix`) in every career.
- Labels for finished people were read by eye from all seven pictures. Stand-in labels come from pull request 1186, with pilot3003 (no glasses), studio2061 (curly hair) and studio2039 (no facial hair) corrected by eye. The other stand-in labels were not checked again.

## Size, measured 2026-12-30
Batch 01: 133 pictures, 4.6 MB. New art in the test version: 32 MB on disk. At this rate all 256 people and 15 judges come to about 65 MB.

## Known gaps
- 13 retired people and the retired judges have no new drawing. New careers do not use them; an older career that shows one still shows the old painting.
- The portraits no longer carry the party color. The name plate, party badges and, on the Politics step, a yard sign in each party's colors do.

## Batches
- 01, 2026-12-30: 19 people. 02, 2026-12-31: 32 people, 224 pictures, each compared with its page in Republic-Style-Batch-02.pdf; every file is the right person at the right age. 51 of 256 finished.
- 03, 2026-12-31: 16 people, 112 pictures, each compared with its page in Republic-Style-Batch-03.pdf (all 378 files in that batch match). 67 of 256 finished. Its other 38 people are not approved yet and keep their stand-ins.

## When everybody is redrawn
Ship `assets/portraits-new` in the regular game, remove the stand-ins, and make the nameplate limits in `tests/casting-careers.test.js` strict again.
