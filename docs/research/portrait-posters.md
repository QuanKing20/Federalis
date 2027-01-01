# Campaign-poster portraits, 2026-12-28

**History.** The posters left the game on 2027-01-01 (docs/research/new-portraits.md). Their files are in `art/posters`.

DQuann chose the look from samples ("this is perfect i like the csampiagn poster design"): flat campaign-poster portraits, blue for Democrats, red for Republicans. No new pictures may be generated, so every poster is made from the painting the person already had.

## How a poster is made (`tools/portrait-posters/make.py`)
1. **Cut out.** A background-removal program separates the person from the wall. All 1,883 pictures went through MODNet, twice, once brightened, because black hair disappears into a dark wall. All were then looked at as posters, one row per person; 185 that looked wrong were cut again with the slower BiRefNet lite.
2. **Four tones.** The painting's own light is mapped to four flat tones. Specks are removed. Lines on the face are strengthened a little so that age still shows.
3. **Skin tone.** The first version made dark skin too light. Now each person's face is measured in the paintings (CIE L*, median of seven ages, `skin.json`) and combined with the light, medium or dark label given by eye. Medians: light 56.5, medium 52.2, dark 42.7. Darker skin fills with the middle tones; cream is only the highlight. The skin filter in the menu uses the same labels.
4. **Color.** One file holds the three color sets; the end of its address (#D, #R, #N) picks one. So nothing is stored three times and a change of party changes the color at once.

5. **Large view.** The end of the address with an X (#DX, #RX, #NX) draws the same picture with sharper steps between the tones, for a poster shown larger than 480 by 600. No second, larger file is needed.

Making everything again from the kept cutouts gives the same files byte for byte.

## Who gets which color (`ppPal`, src/posters.js)
- Blue and red follow the party badge the game shows next to a name, also for governors, cabinet members and candidates.
- Plum: independents (also those who caucus with a party), judges, constituents and neighbors, heads of private companies, and your own staff.
- Gray: a new character until the player picks a party on the Politics step (`ngPicked`, `ppNew`). The owner asked for it because plum already says "independent". No party is filled in for the player any more; the later steps open after the pick.
- Judges are plum although the game knows which party appointed them, so that a color never says that a judge votes with a party. A deliberate simplification.

## In the opening
- The large portrait is a printed poster with a paper margin. After step 1 the character's name is printed on it, on a plate in the party's color.
- Step 1 shows the chosen face in gray, with three color dots to see it in blue, red and plum. Looking at a color chooses nothing.
- The big poster has one frame, the same size and in the same place, on all six steps (tested in five window sizes).
- When the party changes, the new color is printed over the old one (0.9 seconds; at once with reduced motion).

## People not used in new careers (`PF_OUT`)
- DQuann took out studio0015, studio0017, studio0018, studio0019, studio0024 and studio0028.
- cast101, cast131, cast207, cast251, cast309, cast168 and studio2009 resemble well-known real people at some ages. Judged by eye, not measured.
- Careers that already show one keep them, and "Play again" keeps the player's own.

## Programs used, all free, run offline on our side; nothing of them ships
- MODNet, Apache-2.0: https://huggingface.co/Xenova/modnet
- BiRefNet lite, MIT: https://huggingface.co/onnx-community/BiRefNet_lite-ONNX (model card https://huggingface.co/ZhengPeng7/BiRefNet_lite)
- YuNet face finder: https://huggingface.co/opencv/face_detection_yunet (its card lists no license tag; used only to find the face while making the files)
- Licenses read from the model cards on 2026-12-28.

## Limits
- A poster cannot show hair color beyond light and dark, or eye color.
- A poster is as good as its painting: people who look alike in the paintings still look alike.
- The paintings stay in the package because Settings can bring them back. That costs about 30 MB more in the zip.

## Faces for ordinary colleagues (2026-12-28)

New careers do not use thirteen paintings, and the limit below which ordinary colleagues stop getting one did not know that. After ten quarters the player's chamber showed 14, 17, 13, 19, 23 and 19 painted members in six test careers (GA, TX, OH, PA, VA, MI). The thirteen now come off that limit (`castReserve`): 31, 30, 18, 31, 33 and 31. Two more faces of each presentation wait for people who matter for good (`castKeep`), because one 25-year career otherwise left a rival without a face for two quarters. Careers from before keep both limits as they were.

## Single posters cut again (2026-12-29)
An art check of 35 people at full size (reports in PRs #577 and #592) found posters that came out worse than their painting. Only posters changed: no painting, no new picture, no change to who has which face. `tools/portrait-posters/fix.json` lists each one and what was done.

- **Smile lines joined to the mouth** (cast047 d e, cast049 d e, cast095 d e, cast175 b c d e g, cast261 d e, new09 c d): red cheeks are dark in lightness, so four tones turned them into one dark band. The broad shadow in the lower face is lifted; thin lines and the mouth stay.
- **Hair color** (pilot3008 a to e, pilot3012 a to e, pilot3018 a to f): the three men differ mostly in hair color. Their hair is now dark, middle and light. Tested in `tests/posters.test.js`. At 65 and over 3008 and 3012 have gray or white hair in the paintings too, so there only the brows, the curls and the clothes tell them apart. The gray temples 3008 has from 55 on are left as painted.
- **Things that are not the person** (cast095 d: a black strip under the ear; cast047 a: a block of wall): cut off.
- **Scraps at the edge that read as holes** (pilot3012 a: a cuff; cast175 a b d g: a fingertip): given the darkest tone.

The strip under the ear of cast095 d is still in the painting, which Settings can bring back.
