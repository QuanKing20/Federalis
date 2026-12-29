# Correction, 2026-12-29: this section replaces the verdicts below for paintings that are in the game

The review below passed all 20 pilots and all ten repairs. That was too generous: I judged from small strips, never opened the 56px strip, viewed only the pilots at 48px, and did not compare the faces with the rest of the game.

All 140 pilot files and all 70 files of the ten repaired people are in the game unchanged. In the repaired sets, `g` is the 35-44 picture (45-54 for cast261), not 75+. studio2061-2064 and the other #581 files are not in the game: different art now uses those names, so **the #581 verdicts below, including 2064d and 2064e, do not apply to it, and I have not reviewed the new versions.**

**How it was checked (2026-12-29, game version `0aeb714d0`).** Every painting viewed at its own pixel size, every poster at 480x600, and both at 56px and 48px with the game's crop. Each person was compared with all 1,883 paintings (269 people) by a face-matching tool, then looked at beside the seven closest people, as painting and poster, and beside a wall of everyone else at ages 45-54. The tool only chose what to look at; the results are visual judgments.

| Person | Result | What is wrong |
|---|---|---|
| cast047 | real problem | Large posters d and e only: mouth line joins the cheek folds and reads as a huge grin. Poster a keeps a block of background over the shoulder. Paintings: small flaws only (lapels vanish at d and e, c looks about 48). |
| cast049 | real problem | d (65-74) has a rounder, broader face than c and e and reads as another woman; visible at 48px. Earring comes and goes. Large poster e: mouth folds merge into one dark shape. |
| cast095 | real problem | d (65-74) has a stray black strip hanging under the ear, plain in painting and poster. Large posters d and e: mouth folds merge into one dark shape. Earring changes between ages. |
| cast175 | real problem | d (65-74) and e (75+) read as another woman: straight black hair instead of brown waves, different nose and brow. No gray at 65 or older. Visible even at 48px. Poster d also has heavy dark mouth folds; posters a, g, b keep a pale sliver at the bottom edge. |
| cast261 | real problem | Large posters d and e only: dark band across the mouth, worst at e. Paintings: b (35-44) looks as old as the repaired g (45-54); the top bun is gone at d. |
| pilot3008 | real problem | As posters 3008, 3012 and 3018 look like nearly the same man, because hair color is what separates them. Closest at 75+. Paintings are easier to tell apart until the hair turns white. |
| pilot3012 | real problem | See pilot3008: as posters 3008, 3012 and 3018 look like nearly the same man. Poster a has a stray white half-oval at bottom left. |
| pilot3018 | real problem | See pilot3008: as posters 3008, 3012 and 3018 look like nearly the same man. |
| cast195 | small flaw | a: broken necklace ends in a dark hook. Hair is black at 75+. Close to cast155. |
| cast263 | small flaw | Eye color changes (gray, brown, blue). Hair dark at 75+. Poster d: collar breaks into white blocks. Close to cast223. |
| cast267 | small flaw | c: hoop earring appears once, with a gold speck in the hair. Hair dark at 75+. Close to cast047 and new09. |
| new09 | small flaw | Paintings fine. Large posters c and d: heavy mouth folds; d has a dark speck above the hair. |
| new23 | small flaw | Shirt missing at f and a, then present. Poster d: pale hole by the jaw; d and e: fuzzy smear on top of the hair. Very close to cast131 and cast251. |
| pilot3002 | small flaw | 35-44 and 45-54 look almost the same. |
| pilot3003 | small flaw | 35-44 and 45-54 look almost the same. |
| pilot3004 | small flaw | Close to pilot3020 and civic4301 in face; moustache and glasses keep them apart. Poster a: dark patch over the lip. 35-44 and 45-54 look almost the same. |
| pilot3005 | small flaw | g: near-black brows with white hair. Close to studio2043 in face; hairstyle keeps them apart. |
| pilot3006 | small flaw | 35-44 and 45-54 look almost the same. |
| pilot3010 | small flaw | 35-44 and 45-54 look almost the same. |
| pilot3011 | small flaw | f and g: near-black brows with white hair. Close to studio2023 (both low bun). 35-44 and 45-54 look almost the same. |
| pilot3013 | small flaw | 35-44 and 45-54 look almost the same. |
| pilot3014 | small flaw | 35-44 and 45-54 look almost the same. |
| pilot3015 | small flaw | Posters d and e: stray gray-purple smudge at the right edge beside the hair. |
| pilot3016 | small flaw | d looks about 38 for 45-54; dark brows with white hair at f and g. 35-44 and 45-54 look almost the same. |
| pilot3017 | small flaw | Very close to studio2030: same short curls and round glasses. |
| pilot3019 | small flaw | Posters c to g: the gold wreath pin turns into a white laurel that looks like a clothing brand logo. |
| pilot3020 | small flaw | c and d look too young for 35-54. Close to pilot3004 and civic4301. |

**Fine (3):** pilot3001, pilot3007, pilot3009.

Per-stage verdicts, ages and hashes are in `in-game-check-1229.json`. No game file was changed.

---

# Art review CH141: #581 (53cfc09) and integrated #587 (5e7befb)

Artistic verdicts are my visual review (the owner decides). Technical facts (digests) are separate. No runtime change, nothing activated.

## 1. #581 vs #577 by digest
77 staged files: 35 have different bytes from the file I reviewed in #577, 14 are byte-identical, 28 are new (studio2061-2064). Nothing from #581 is in the #587 runtime (0 of 77 byte-identical there).

**Seven filenames previously held or rejected now differ and were re-reviewed from scratch (no verdict transferred):**

| File | #577 verdict | #581 verdict | #581 SHA-256 |
|---|---|---|---|
| studio0015a | hold | advisory | `7ebe92af8b061e245cc2f93c82f0fea54068b512bb329272430777f5c24d5bf5` |
| studio0015b | hold | advisory | `0e6ea9d687b9ecbfd14c400301843bfaaff58c55131cf6b3d390638d0b156ff5` |
| studio0019a | hold | advisory | `bf74576821a944fce2ebf0bb04f208bf33c4cf9b86276a045adc2856a82c8b27` |
| studio0019b | hold | advisory | `5fd2f1d0011554ac39ceb1b067357fb19dfe6305bf2215375efffb430f2a6e46` |
| studio0019c | hold | pass | `1bbe30f823dd903301c679d81796bcd0f7d7f4c24cb29fcbbbd45e7531bc408b` |
| studio0020d | reject | advisory | `c5f416a4595faf6f540457cda1e23a8dc32657f826832d646693f129408d2c1f` |
| studio0024d | hold | advisory | `846789bc39608c18f0bd6d8b10edcef0640c26fda384f11f74c68441090daa63` |

Totals for #581: pass 47, advisory 28, hold 2, reject 0.

| Identity | Findings | Remedy |
|---|---|---|
| studio0015 | Identity now continuous a-g (blonde to gray, pearl earrings, teal jacket). a reads ~28 and b ~33 for 18-34; c and d are close (~40 and ~48). | Optional: soften a (20-24) and b; separate c and d by adding visible lines to d. |
| studio0018 | Consistent man and backdrop. a-d are a wider standing figure with a small head; e-g are close-up. Framing step at d->e. | Re-crop a-d to the head scale of e (head and shoulders). |
| studio0019 | Prior hold resolved: a-c now black afro with hoops like d-g; gray afro in e-g. a and b read ~30-35. | Optional: make a and b younger. |
| studio0020 | Prior reject resolved: d is back at the head scale and warm palette of c and e. c and d near-identical. | Optional: age d slightly (lines, receding hair). |
| studio0022 | Beard shape consistent a-d; glasses consistent; gray order correct. | - |
| studio0023 | All seven regenerated; same woman, hair and pearls/earrings consistent. a reads ~28. | - |
| studio0024 | Prior hold on d resolved: same face and wavy hair a-g. c already gray and reads ~50, so c, d and e plateau. | Regenerate c with dark hair and a lighter beard (38-44) and keep the gray for d-e. |
| studio2061 | c->d: c is a narrow face with a natural puff/afro and hanging teal earrings; d is a broader face with a waved bob. Plausible restyle but jaw and cheek width change. a-c crop tight; d-g looser. | Keep the c jaw width in d, or have d keep part of the c puff; re-crop a-c to match d. |
| studio2062 | Same man; c->d hair change (swept to short side-part) reads as aging. Framing: a-c tight, d-g wider. | Re-crop a-c to match d. |
| studio2063 | Same woman a-g. c->d: d is wider-faced with shorter, darker hair; plausible but the step is large. | Keep the c hair length in d. |
| studio2064 | d and e are a small figure on a light beige backdrop with the head about 40% of the scale of a-c and f-g, and d is a different face (older, square jaw) from c. b and c read ~20, not 25-44 (c is a pale, freckled youth). | Regenerate d and e as head-and-shoulders at the head scale of f, on the dark ochre backdrop; d with the c face. Regenerate b and c as 28 and 40 year olds (lines, firmer jaw, slight stubble). |

**2064d (focus):** HOLD. Also 2064e HOLD. The head is about 40% the scale of a-c and f-g, the backdrop is light beige instead of dark ochre, and d's face (square jaw, thin lips) differs from c. **c->d on 2061-2063** passes with advisories (see table).

## 2. #587 (5e7befb)

**All 20 pilot timelines (pilot3001-3020, 140 files, true age order): pass.** Each is one person a-g with graying and lines advancing in order, no age reversals, same backdrop and framing, glasses and beards consistent. Advisories: (a) c and d are near-identical in 3002, 3003, 3004, 3006, 3010, 3011, 3013, 3014, 3016, and at 48px indistinguishable; (b) clothing is frozen c-g in every set; (c) the pilots are photographic-looking and share one warm backdrop, a different look from the painted library. Remedy for (a): add visible lines or hair change to d.

**#578 repairs (cast047, 049, 095, 175, 195, 261, 263, 267, new09, new23; stage g in true order): all ten pass.** In each ladder g sits correctly between its neighbours in age, hair and clothes match, no reversal.

**Compact portraits:** rendered 70x88 (100%) / 88x111 (125%) on People rows, 38-48 px wide in Legislature leadership, 26-33 px seat chips. Faces stay legible at 48 and 56 px (strips attached); gray hair and lines carry age at e-g. 0 decode errors, 0 console/HTTP errors, 0 horizontal overflow in 3 viewport/scale combinations (1440x900@125, 1280x800@100, 1920x1080@100). 13-17 pilot portraits appeared in People on first load.

**Enlarged People header (1440x900 at 125%):** banner, tab bar, three filter rows and leadership take about 550 px of the 900 px viewport, so only two rows are visible without scrolling. No clipping or overflow. Advisory: collapse the filter block (or sticky header) so at least four rows show at 125%. Seen in `shots/People-1440.png`.

Hashes for every file are in `verdicts.json`. In-game data: `shots/ingame.json`.
