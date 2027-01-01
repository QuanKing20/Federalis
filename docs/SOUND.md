# Sound in Federalis

Everything you hear was made for this game or has a clear free license (CC0: free for any use, including selling the game, no credit required). No AI music service was used, and no recording of a real person's voice is in the game.

## Where the sounds come from

| Used for | Source | License | Opened |
|---|---|---|---|
| Every instrument note | VSCO 2 Community Edition, Versilian Studios, [download](https://s3.amazonaws.com/VersilianStudios/VSCO-2.1-XRNI-20170216.zip), SHA-256 `d02d87b0804194fcb43c8f56cf01a4ef938d4487ffc5e545500bbfe3d20b828f` | CC0, stated on [the publisher's page](https://versilian-studios.com/vsco-community/) | 2027-01-01 |
| Page turns | Kenney, [RPG Audio](https://kenney.nl/assets/rpg-audio), SHA-256 `6dbeaf8544da958d8f2adcb4a4a4b76c1ade34a05f8ab9edccd327da7375f38b` | CC0, in its License.txt | 2027-01-01 |
| Clicks and switches | Kenney, [Interface Sounds](https://kenney.nl/assets/interface-sounds), SHA-256 `f2193d072726d6758a5f7871b2dcc54dcce0d5c35c6f0a62f92549b327c81232` | CC0, in its License.txt | 2027-01-01 |
| Chamber murmur | Made here: 34 computer voices (eSpeak NG) read lines of the U.S. Constitution at once, blurred by a hall. The words cannot be made out. | The text is public domain; the program's own GPL license covers the program and it is not shipped | 2027-01-01 |
| Campaign crowd | Made here the same way: 44 computer voices outdoors, with three short rounds of our own clapping | As above | 2027-01-01 |
| Office room | Made here: a wall clock, the packs' page turns, and computer voices behind a closed door | As above | 2027-01-01 |
| Gavel, clapping, footsteps, the hall | Made here from calculated sound | Ours | |
| All the tunes | Written here as notes in `tools/sound/music.py` | Ours | |

The earlier recordings from the other sound branch are not used. Its notes call the title and election music AI-generated without recording any license terms, and its chamber recording has no verified creator.

## What plays when

- Title theme: main menu and the character screens.
- Eleven quiet pieces, chosen by screen (`PAGE` in `desktop-preview/src/sound.js`). Office, Chamber, Elections and the reading pages have two each, which take turns (`TURNS`). A piece plays twice, rests for 50 seconds, then the next one starts. A screen must stay open for about 3.5 seconds before its piece replaces the last one.
- Two pieces for a situation: "A private word" during a private meeting, and "State of emergency" on the Office, Executive and Nation pages while a declared emergency is in force. The emergency piece takes turns with the office piece.
- Short music when a card marks a moment (`MOMENT`): taking office, reaching a goal (a nomination, a chair, a local victory), a farewell, and a loss. The page's music steps almost fully back, because two tunes at once would clash.
- A piece picked under Settings is heard at once, so Settings is also where to listen to the soundtrack.
- Election night: two recordings in step. The second (drums and fast strings) rises as reports come in and the race is close. It reads only the reports already on the screen, so it cannot give away the result. Then a win, a loss or a neutral ending plays once, with applause under a win.
- Room sounds, under the music (`ROOMS`): the murmur on the Chamber page, a campaign crowd on Elections, and the clock in the Office. None during an election count. The other pages have none on purpose.
- Action sounds: clicks, pages, switches, and short cues for a vote, a signature, a bill moving, becoming law or dying, an urgent matter, a new quarter, and applause after a win. The music drops to half while a cue plays.

## Rules

- Sound reads the game and never changes it. It never uses `rnd()`.
- Sound starts after the first click or key, because browsers require that.
- Settings are `snd` (on or off), `musv`, `fxv`, `amv` (volumes) and `trk` (music choice). They have new names on purpose, so a volume saved by the other branch's build does not carry over.
- Opening `index.html` directly plays one layer of election music and no chamber murmur, because browsers block loading files that way. The normal launcher plays everything.

## Measured loudness (LUFS, the standard loudness scale; closer to 0 is louder)

Recordings: title -20, election -21, win -18, loss -20, neutral -19.5, screen pieces -22 (private meeting -23), chamber room -26, campaign crowd -27, office room -29. Single-player console games aim for about -24. The default volumes (80, 85 and 60) leave room to turn it up or down.

## Rated in numbers

`tools/sound/rate.py` scores the music with programs trained on people's ratings. Scores, accuracy and limits: [music-ratings.md](research/music-ratings.md). Re-score after changing a piece, and keep a change only if it is also musically sound.

## Simplifications

- A real chamber has one presiding officer's gavel. Ours also sounds when one of the player's bills moves on, as a signal.
- The Elections page has a crowd even when no rally is taking place. It stands for the season, as the painting does.
- Applause after a win stands in for the crowd; no venue is modeled.

## Rebuild

`pip install numpy scipy soundfile espeakng-loader`, put the downloads at the paths named in `orchestra.py` and `effects.py` (or set `VSCO_ZIP` and `KENNEY`), then `python3 tools/sound/music.py <folder>` and `python3 tools/sound/effects.py <folder>`. Copy the results to `desktop-preview/assets/audio/`, update `FX` in `sound.js` with the printed times, and run `node tools/qa/repin.js`.
