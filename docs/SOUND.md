# Sound in Federalis

Everything you hear was made for this game or has a clear free license (CC0: free for any use, including selling the game, no credit required). No AI music service was used. The crowd, chamber and office rooms hold real recordings of many people talking at once; short stretches overlap so that no speaker can be followed.

## Where the sounds come from

| Used for | Source | License | Opened |
|---|---|---|---|
| Every instrument note | VSCO 2 Community Edition, Versilian Studios, [download](https://s3.amazonaws.com/VersilianStudios/VSCO-2.1-XRNI-20170216.zip), SHA-256 `d02d87b0804194fcb43c8f56cf01a4ef938d4487ffc5e545500bbfe3d20b828f` | CC0, stated on [the publisher's page](https://versilian-studios.com/vsco-community/) | 2027-01-01 |
| Clicks, switches, pages, pen, bell, knock, gavel, clapping, clock, crowds | 18 real recordings from Freesound, listed below, taken from [FSD50K](https://huggingface.co/datasets/Fhrozen/FSD50k), where people labeled each one | CC0 for each clip, per its license entry in FSD50K | 2027-01-01 |
| The echo of each room | Calculated here | Ours | |
| All the tunes | Written here as notes in `tools/sound/music.py` | Ours | |

| Used for | Freesound clip | Maker | SHA-256 |
|---|---|---|---|
| Page turns 1 and 3 | [332112](https://freesound.org/s/332112/) "newspaper_open_point.wav" | rambler52 | `1baec1c310b23ae74cac5f4c80a5a96ce3254c2b811044e537f29430fe349df3` |
| Gavel | [173941](https://freesound.org/s/173941/) "wood hammer, gavel, knock, pound, jury, court.mp3" | JohnsonBrandEditing | `ad25d86d22b8650c279642838d103b6a638be6bff51f366c0c4285089ce5c6d7` |
| Clapping | [432333](https://freesound.org/s/432333/) "Medium Crowd Clapping 6" | jentlemen | `1e1e7522a9f207b23e1b29cc3a4b18e45260c078e9062cfa296e8d9a89f57e34` |
| Clapping | [432330](https://freesound.org/s/432330/) "Medium Crowd Clapping 1" | jentlemen | `b45bfd030221e1d6befd04d7463260e5e7e3dcfb1da5681ee828ed6669dca004` |
| Clapping | [138113](https://freesound.org/s/138113/) "Small Crowd Applause 1" | snakebarney | `1fad3e57d2c9cc54b22940585e0a5e0599380c2cecfcd1580fbd23b44e0b8e04` |
| Office wall clock | [339069](https://freesound.org/s/339069/) "Wall clock [loop]" | cabled_mess | `3ed497b9cabc310bf713eb7007fc8207391f098071b76a7ab2302ad8ee5444b7` |
| Page turn 2, new quarter | [211246](https://freesound.org/s/211246/) "PageRustle" | Tomoyo Ichijouji | `84160338bdc5653f6d8ae9231426a0d5b995b13d070f2bab95c98f001639ebbd` |
| Clicks | [113218](https://freesound.org/s/113218/) "click.wav" | satrebor | `f90a458a5c465e120de152ba68de3d0235cdc24065ca8934891532f5ada2d09f` |
| Crowds | [340928](https://freesound.org/s/340928/) "Generic Crowd Noise" | SoundsAreGr8 | `87ccfe5c6b16d32581e9c83e29cac876e60348359b0fd34013ad5e8914361146` |
| Crowds | [340931](https://freesound.org/s/340931/) "Generic Crowd Noise" | SoundsAreGr8 | `685c89649ed01282f77c21f9df5616ff370d6f51d7c5801866e2ae0e1e4ab188` |
| Crowds | [274349](https://freesound.org/s/274349/) "Crowd Noise 1.wav" | iamazerrad | `1806cb5f791059bf8c605c65307f75067e6f550dada69b43b28d6bc8d5f20113` |
| Switch on and off | [340084](https://freesound.org/s/340084/) "Surround_Sound_Speaker_Turn_On.wav" | mickyman5000 | `99109b6c5eeee22f85993fe0e5a0cb616e900cb6b5d737efde608eb9bddd4778` |
| Locked button | [332668](https://freesound.org/s/332668/) "big thud2.wav" | Reitanna | `7ef486b99d03913b64be1d1decbbfef1d8a84b0c3196c2cd1553b6cba6928a5a` |
| Bell for a vote | [149268](https://freesound.org/s/149268/) "ding 3.wav" | organicmanpl | `3f9f61e64e326a3c016c6d5bcfcb5f3c3af4d6ab27c3aae1f7dd95a7bad953e2` |
| Calendar page torn off | [365610](https://freesound.org/s/365610/) "Page Rips.aif" | dnowik | `aabb845da1d15f3f6141e8023373f5d4a3ee70ec1562e43f76abae200d00fe04` |
| Pen | [335498](https://freesound.org/s/335498/) "writing-short-10" | newagesoup | `f3f422576fffe99ea30fe1e9975c58b20e345d4d5c6eb680a2f5384e26e6ca23` |
| Knock: a decision needs you | [114254](https://freesound.org/s/114254/) "Knocking.wav" | GodofPH | `1bd6ea0e6c6dfc1d480f15f4d1cb6df3552eb3ab6f738c0b24c7345d8b5b59c7` |
| Crowds | [399070](https://freesound.org/s/399070/) "Crowd Waiting Menin Gate 2016.wav" | Stitlown | `2992d84263799f6fb1bd16626c955091b943e4c71745c3bc794f8ce03f948824` |

The earlier recordings from the other sound branch are not used. Its notes call the title and election music AI-generated without recording any license terms, and its chamber recording has no verified creator.

## What plays when

- Title theme: main menu and the character screens.
- Eleven quiet pieces, chosen by screen (`PAGE` in `desktop-preview/src/sound.js`). Office, Chamber, Elections and the reading pages have two each, which take turns (`TURNS`). A piece plays twice, rests for 50 seconds, then the next one starts. A screen must stay open for about 3.5 seconds before its piece replaces the last one.
- Two pieces for a situation: "A private word" during a private meeting, and "State of emergency" on the Office, Executive and Nation pages while a declared emergency is in force. The emergency piece takes turns with the office piece.
- Short music when a card marks a moment (`MOMENT`): taking office, reaching a goal (a nomination, a chair, a local victory), a farewell, and a loss. The page's music steps almost fully back, because two tunes at once would clash.
- A piece picked under Settings is heard at once, so Settings is also where to listen to the soundtrack.
- Election night: two recordings in step. The second (drums and fast strings) rises as reports come in and the race is close. It reads only the reports already on the screen, so it cannot give away the result. Then a win, a loss or a neutral ending plays once, with applause under a win.
- Room sounds, under the music (`ROOMS`): the murmur on the Chamber page, a campaign crowd on Elections, and the clock in the Office. None during an election count. The other pages have none on purpose.
- Action sounds: clicks (three that take turns), pages, switches, a dull thud on a locked button, a knock on the door when something urgent needs an answer, and short cues for a vote, a signature, a bill moving, becoming law or dying, a new quarter, and applause after a win. The music drops to half while a cue plays.

## Rules

- Sound reads the game and never changes it. It never uses `rnd()`.
- Sound starts after the first click or key, because browsers require that.
- Settings are `snd` (on or off), `musv`, `fxv`, `amv` (volumes) and `trk` (music choice). They have new names on purpose, so a volume saved by the other branch's build does not carry over.
- Opening `index.html` directly plays one layer of election music and no chamber murmur, because browsers block loading files that way. The normal launcher plays everything.

## Measured loudness (LUFS, the standard loudness scale; closer to 0 is louder)

Recordings: title -20, election -21, win -18, loss -20, neutral -19.5, screen pieces -22 (private meeting -23), chamber room -26, campaign crowd -27, office room -34. Single-player console games aim for about -24. The default volumes (80, 85 and 60) leave room to turn it up or down.

## Rated in numbers

`tools/sound/rate.py` scores the music with programs trained on people's ratings. Scores, accuracy and limits: [music-ratings.md](research/music-ratings.md). Re-score after changing a piece, and keep a change only if it is also musically sound. `tools/sound/judge.py` scores the action sounds and rooms from 0 to 4: [sound-effects.md](research/sound-effects.md).

## Simplifications

- A recorded vote rings two bells. In the U.S. House, two bells call a vote "by which Members are recorded by name" ([House Rules and Manual, 104th Congress, section 765a](https://www.govinfo.gov/content/pkg/HMAN-104/html/HMAN-104-pg542.htm), opened 2027-01-02). The game rings them in every chamber, though other legislatures have their own signals, and as the vote is recorded instead of before it.
- A real chamber has one presiding officer's gavel. Ours also sounds when one of the player's bills moves on, as a signal.
- The Elections page has a crowd even when no rally is taking place. It stands for the season, as the painting does.
- Applause after a win stands in for the crowd; no venue is modeled.

## Rebuild

`pip install numpy scipy soundfile`, put the downloads at the paths named in `orchestra.py` and `effects.py` (or set `VSCO_ZIP` and `FSD`), then `python3 tools/sound/music.py <folder>` and `python3 tools/sound/effects.py <folder>`. Copy the results to `desktop-preview/assets/audio/`, update `FX` in `sound.js` with the printed times, and run `node tools/qa/repin.js`.
