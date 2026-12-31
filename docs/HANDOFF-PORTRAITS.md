# Handoff: new portraits in the game (2026-12-31)

For whoever continues this work. Branch `claude/project-thread-p9zb1i`, draft pull request 1191 into `claude/casting-preview-next`. Not merged. The owner has been told that the regular game keeps its current faces until everybody is redrawn; only the test version shows the new art.

## Finished and in the test version: 67 of 256 people
- Batch 01 (19): cast302, cast305, cast133, cast028, cast032, cast041, cast054, cast057, cast068, cast080, cast116, cast169, c102_30, c102_21, c102_22, c102_26, c102_31, c102_35, studio2033
- Batch 02 (32): c102_02, c102_03, c102_04, c102_06, c102_09, c102_12, c102_14, c102_23, c102_27, c102_28, c102_33, studio2038, cast282, cast071, cast093, cast095, cast104, cast106, cast110, cast111, cast114, cast115, cast134, cast136, cast158, cast176, cast208, cast216, cast228, cast230, cast256, cast257
- Batch 03 (16): c102_16, c102_18, c102_36, cast076, cast089, cast098, cast099, cast112, cast118, cast137, cast138, cast155, cast156, cast175, cast188, cast238

Each has seven ages in `art/new-portraits/files`.

## Approved but not in yet
Nobody. Every approved person is in.

## Not approved yet: do not add
- One picture each to fix: cast196 at 30 (beard is a flat black patch), cast108 at 70 (beard darker than at 60), cast130 at 60 (goatee darker than at 50).
- The 35 new people of batch 03: 22 to 50 are right; 60, 70 and 80 need redoing because of too many fine wrinkles (c102_13 only at 60). cast278, civic4201, pilot3006, pilot3017, pilot3019, studio0001, studio2003, studio2004, studio2006, studio2012, studio2020, studio2022, studio2028, studio2032, studio2034, studio2039, studio2042, studio2044, studio2061, studio2142, studio4101, c102_01, c102_05, c102_07, c102_08, c102_10, c102_11, c102_13, c102_15, c102_17, c102_19, c102_20, c102_24, c102_25, c102_29
- Not redrawn yet: 151 cast members and 15 judges.

All of these show an earlier drawing (a stand-in from pull request 1186) in the test version.

## Add a batch
1. Get the batch's review PDF approved by name, person by person. Put the 768 x 960 WebP masters in one folder. On the owner's PC they are in `D:\Documents\Republic\Trial1186\B0N\Masters`, named `<person><a-g>.webp`.
2. Compare every file with its page in the PDF. The letters are **not** in age order and differ per person: the PDF prints them, for example `22 c102_02d.webp`.
3. Copy `art/new-portraits/batch-03.json` to `batch-NN.json`. For each person: `h` hair, skin and color, `g` glasses, `f` first age with facial hair (0 always, null none), `ages` the letters from 22 to 80. Read the labels from the pictures.
4. `python3 tools/new-portraits/add.py art/new-portraits/batch-NN.json <folder>`
5. `node --test tests/new-portraits.test.js`
6. `node tools/new-portraits/build.js <new empty folder>/Republic-New-Portraits-Test`, zip that folder, then `node tools/qa/check-zip.js <zip>`.
7. Start the unpacked zip and look at the portrait wall, Politics, People, Executive and Courts.

A corrected picture uses the same name and steps. After any edit under `desktop-preview`, run `node tools/qa/repin.js`, or the launcher refuses to start. More detail: `docs/research/new-portraits.md`.

## State of commit 3a4b7c4a (batch 03 plus the shared line at 004422436)
- Checked: all 378 batch 03 files match the PDF; 152 tests in the portrait, casting, launcher and newly joined files pass; a zip was built, passes `check-zip.js`, and was played (setup by clicks, eight pages at two window sizes, two filters, a 72-quarter Georgia career) with no page errors or missing files.
- That zip is `Republic-new-portraits-test-3a4b7c4a.zip`, SHA-256 2b38e4f0f2d3989d9edb9d2c93dc6f6bfeac94f24fac7cfd36266ca85d5029eb. It has **not** been sent to the owner.

## Not tested, not finished
- When this was written, the online run for 3a4b7c4a had not ended and the independent review of its zip had not been given.
- The full test suite was not run locally. The new portraits test version has not been confirmed on a real Windows PC.
- Skin labels of cast099, cast112 and cast089 sit between two groups. Most stand-in labels were not checked by eye.
- 13 retired people and the retired judges have no new drawing, so older careers can show an old painting beside new ones.
- Late in long careers a leader can still show an initials card instead of a face (seen for the Justice secretary, Georgia, 2045).
- Seen once in an earlier build, cause not looked into: a player out of office still got "The Education chair" decision (Georgia, Q1 2045).
- Careers from the two test zips already sent (679ed35a, e8faba4b) must keep their faces.

## When everybody is redrawn
Ship `assets/portraits-new` in the regular game, remove the stand-ins, and make the nameplate limits in `tests/casting-careers.test.js` strict again.
