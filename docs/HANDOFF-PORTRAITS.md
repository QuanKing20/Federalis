# Handoff: new portraits in the game (2026-12-31)

For whoever continues this work. Branch `claude/project-thread-p9zb1i`, draft pull request 1191 into `claude/casting-preview-next`. Not merged. The owner has been told that the regular game keeps its current faces until everybody is redrawn; only the test version shows the new art.

## Finished and in the test version: 256 of 256 people
- Batch 01 (19): cast302, cast305, cast133, cast028, cast032, cast041, cast054, cast057, cast068, cast080, cast116, cast169, c102_30, c102_21, c102_22, c102_26, c102_31, c102_35, studio2033
- Batch 02 (32): c102_02, c102_03, c102_04, c102_06, c102_09, c102_12, c102_14, c102_23, c102_27, c102_28, c102_33, studio2038, cast282, cast071, cast093, cast095, cast104, cast106, cast110, cast111, cast114, cast115, cast134, cast136, cast158, cast176, cast208, cast216, cast228, cast230, cast256, cast257
- Batch 03 (16): c102_16, c102_18, c102_36, cast076, cast089, cast098, cast099, cast112, cast118, cast137, cast138, cast155, cast156, cast175, cast188, cast238

Each has seven ages in `art/new-portraits/files`.

## Batches 04â€“07, December 31, 2026

- Batch 04 (59) cast196, cast108, cast130, c102_13, cast278, civic4201, pilot3019, studio2004, studio2006, studio2012, studio2022, studio2032, studio2034, studio2039, c102_01, c102_05, c102_07, c102_08, c102_10, c102_11, c102_15, c102_17, c102_19, c102_20, c102_24, c102_25, c102_32, c102_34, cast025, cast031, cast046, cast047, cast049, cast055, cast063, cast065, cast066, cast075, cast097, cast100, cast102, cast103, cast105, cast109, cast120, cast121, cast124, cast126, cast127, cast135, cast140, cast145, cast146, cast151, cast161, cast171, cast172, cast173, cast179
- Batch 05 (41) pilot3006, studio0001, studio2044, studio2061, studio2142, studio4101, cast107, cast184, cast185, cast189, cast193, cast194, cast195, cast198, cast200, cast203, cast206, cast211, cast214, cast215, cast220, cast223, cast225, cast234, cast235, cast237, cast241, cast242, cast243, cast249, cast253, cast255, cast258, cast259, cast261, cast262, cast263, cast265, cast267, cast269, cast272
- Batch 06 (40) pilot3017, studio2003, studio2020, studio2028, studio2042, c102_29, cast090, cast275, cast277, cast280, cast281, cast285, cast286, cast291, cast295, cast297, cast300, cast301, cast303, cast304, cast306, cast307, cast308, cast310, cast311, cast312, civic4202, civic4203, civic4301, new09, new22, new23, pilot3001, pilot3002, pilot3003, pilot3004, pilot3005, pilot3007, pilot3008, pilot3009
- Batch 07 (37) cast197, cast299, cast292, pilot3010, pilot3011, pilot3012, pilot3013, pilot3014, pilot3015, pilot3016, pilot3018, pilot3020, studio0020, studio0022, studio0023, studio2001, studio2002, studio2005, studio2007, studio2008, studio2010, studio2011, studio2013, studio2014, studio2015, studio2016, studio2017, studio2018, studio2019, studio2021, studio2023, studio2024, studio2025, studio2026, studio2027, studio2029, studio2030

Batch plans 05, 06 and 07 mark 59, 41 and 40 people finished in the preceding batches. For batch 07, the review compared all 38 people with the original paintings at 22, 30, 40, 50, 60, 70 and 80. The PDF images matched the source files across all four batches, including the held set. The three returning people cast197, cast299 and cast292 passed.

## Batch 08, December 31, 2026

All 179 pairs matched Republic-Style-Batch-08.pdf (SHA256 4f4d49fded5acc455616d3be72caa57636d2a1c5a436a9df4804d346a3978e2e). The 17 cast members have seven ages each. Judges have four, starting at 50.

- Accepted studio0002. At 50 the mustache now stays brown before going gray at 60. It remains fuller than the painting at 30 and 40.
- Accepted studio2031, studio2035, studio2036, studio2037, studio2040, studio2041, studio2043, studio2062, studio2063, studio2064 and unique05.
- Revised studio0020, studio2017, studio2005, studio2021 and studio2027. The 19 replacement pictures are in revisions. Prior drawings remain in files.
- Accepted bench0014. Initially held bench0008, bench0012, bench0013, bench0025, bench0027, bench0033, bench0035, bench0037, bench0040, bench0041, bench1123, bench1181, bench1190 and bench1296. Hair goes white too soon or faces stay too young compared with the older originals. The 56 earlier test drawings from PR 1186 are preserved in standins.

## Batch 09 corrections to batch 08, December 31, 2026

Republic-Style-Batch-09.pdf (SHA256 08e2b14cafed80e81dcfb01c48c00a7658b048b9ad4f116194c5b687ca96815c) revised 32 pictures. All 56 original and redraw pairs matched. All 14 held judges listed above passed after review at 50, 60, 70 and 80. Their faces now age along with the change in hair color. All 15 active judges are in the portrait test only.

## Add a batch
1. Get the batch's review PDF approved by name, person by person. Put the 768 x 960 WebP masters in one folder. On the owner's PC they are in `D:\Documents\Federalis\Trial1186\B0N\Masters`, named `<person><a-g>.webp`.
2. Compare every file with its page in the PDF. The letters are **not** in age order and differ per person: the PDF prints them, for example `22 c102_02d.webp`.
3. Copy `art/new-portraits/batch-03.json` to `batch-NN.json`. For each person: `h` hair, skin and color, `g` glasses, `f` first age with facial hair (0 always, null none), `ages` the letters from 22 to 80. Read the labels from the pictures.
4. `python3 tools/new-portraits/add.py art/new-portraits/batch-NN.json <folder>`
5. `node --test tests/new-portraits.test.js`
6. `node tools/new-portraits/build.js <new empty folder>/Federalis-New-Portraits-Test`, zip that folder, then `node tools/qa/check-zip.js <zip>`.
7. Start the unpacked zip and look at the portrait wall, Politics, People, Executive and Courts.

A corrected picture uses the same name and steps. After any edit under `desktop-preview`, run `node tools/qa/repin.js`, or the launcher refuses to start. More detail: `docs/research/new-portraits.md`.

## State of commit 3a4b7c4a (batch 03 plus the shared line at 004422436)
- Checked: all 378 batch 03 files match the PDF; 152 tests in the portrait, casting, launcher and newly joined files pass; a zip was built, passes `check-zip.js`, and was played (setup by clicks, eight pages at two window sizes, two filters, a 72-quarter Georgia career) with no page errors or missing files.
- That zip is `Federalis-new-portraits-test-3a4b7c4a.zip`, SHA-256 2b38e4f0f2d3989d9edb9d2c93dc6f6bfeac94f24fac7cfd36266ca85d5029eb. It has **not** been sent to the owner.

## Historical gaps at batch 03
- When this was written, the online run for 3a4b7c4a had not ended and the independent review of its zip had not been given.
- The full test suite was not run locally. The new portraits test version has not been confirmed on a real Windows PC.
- Skin labels of cast099, cast112 and cast089 sit between two groups. Most stand-in labels were not checked by eye.
- 13 retired people and the retired judges have no new drawing, so older careers can show an old painting beside new ones.
- Late in long careers a leader can still show an initials card instead of a face (seen for the Justice secretary, Georgia, 2045).
- Seen once in an earlier build, cause not looked into: a player out of office still got "The Education chair" decision (Georgia, Q1 2045).
- Careers from the two test zips already sent (679ed35a, e8faba4b) must keep their faces.

## When everybody is redrawn
Ship `assets/portraits-new` in the regular game, remove the stand-ins, and make the nameplate limits in `tests/casting-careers.test.js` strict again.

## Batch 10 and complete test roster, 2026-12-31

The owner approved the last two age-60 edits for bench0013 and bench1123. All 256 cast members and 15 active judges are approved for this test version. Keep the regular game unchanged pending explicit approval after play.

For each ID, take all ages from its highest numbered B01 through B10 Masters directory. Follow that batch's map.json for age order. The 1,852 test files matched fresh WebP encodes at quality 90, method 6. The regression test pins their sorted names and content together. Keep the original masters outside the repository. The test packager no longer imports the archived stand-ins.

The visual check covered seven ages per cast member and four per judge. The setup filters now include the glasses on studio2003 and studio2042, braids on pilot3009, curls on studio0001, the darker skin group for studio2017 and earlier facial hair for six people. Judges use the separate court roster. Retired portraits remain available to old saves.
