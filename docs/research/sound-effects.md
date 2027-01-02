# Scoring the action sounds and rooms, 0 to 4

Opened and run 2027-01-01 and 2027-01-02. A program measured these sounds. Nobody has listened to them yet, and a person's ear outranks every number here.

## What a 4 means

A sound starts at 4 and loses a point for each of these it misses. Taken for the wrong thing, it can get 2 at most.

1. **Recognized.** Among real, labeled recordings of ten kinds (applause, crowd, clock, gavel, page, writing, click, typing, knock, steps), it is closest to the right kind. The campaign crowd claps, so "crowd" and "applause" are both right.
2. **Real enough.** It is closer to its kind than the lowest quarter of the real recordings of that kind are to each other. A short sound is compared with the loudest 1.2 seconds of each recording, applause and rooms with the whole recording.
3. **Clear.** Its quality score is at least that of the lowest quarter of real recordings of its kind. For a tune the bar is 7.75, the lowest quarter of 20 or so professional interface tones from Kenney's pack.
4. **Clean edges.** Heard within 20 thousandths of a second of the press, no clipping, and it fades instead of being cut.
5. **Its own.** No other cue is closer than .75 to it. The three ceremonies share the game's theme on purpose and are not compared with each other.

Five checks and four points: a sound that misses four or more gets 0.

Checked separately, by playing: each sound plays at the right moment (`tests/launcher-sound.test.js`), and the two most common kinds, clicks and page turns, have three versions that take turns.

## The tools, and how far to trust them

| Tool | Used for | License |
|---|---|---|
| [AST](https://huggingface.co/MIT/ast-finetuned-audioset-10-10-0.4593) and [CLAP](https://huggingface.co/laion/clap-htsat-unfused) | What a sound resembles | BSD-3, Apache-2.0 |
| [Audiobox Aesthetics](https://huggingface.co/facebook/audiobox-aesthetics) | Quality | CC BY 4.0 |
| [FSD50K](https://huggingface.co/datasets/Fhrozen/FSD50k), CC0 clips only | About 18 real recordings of each kind | CC0 |

- Shown a real recording it had not been given the answer to, the tool named the right kind 81% of the time for short cuts and 88% for whole recordings. A guess gets about 10%. Weakest on short clicks, 46%, steps, 55%, and gavels, 64%. Our own source clips are left out of the comparison, or those sounds would be compared with themselves.
- The first comparison set was sloppy: 32 clips held something else (a tram, a race car, sandpaper, a walk). They were removed by title, and every score below uses the cleaned set.
- **No real page turns to compare with.** The free labeled recordings of paper are mostly crumpling. A page turn is rightly heard as paper but is unlike crumpling, so the four paper sounds stay at 3.
- The quality score dropped for every test sound when hiss was added.
- **It cannot judge mood.** On 24 test cues written as happy or sad it was right 42 to 58% of the time, no better than a coin. That "good news" sounds good rests on ordinary musical practice: a bright rising major chord for a law, a slow line sinking in the low register for a defeat.
- The bars were set from real recordings before the last round, but the sounds were changed until they passed. A 4 means "no measurable fault left", not "people love it".

## The second opinion

A separate reviewer (the AI-look check, `docs/AI-LOOK-REVIEW.md`) judged the files without seeing these scores. It measures too, and says 3.5 is the most it can give: only people listening can give a 4.

- Round 1, average 2.4. It was right about things this tool had missed, and round 2 fixed them: rumble below 60 Hz and double hits in the clicks; one chime recipe under five different actions; good and bad news in the same notes; a signature with no audible pen; a locked button that sang; an office clock about 40 dB above its room.
- Round 2, average 3.1. No fault found in the clicks, applause, chamber and campaign crowd; the bell and the signature also got 3.5. Lowest, 2.5: the office clock and two page turns. Round 3 varied the pitch of the ticks, moved the locked button up to where laptop speakers can play it, put a room around the gavel, and gave the switches a new recording.
- Round 3, average 3.2. The office clock went to 3, and the locked button, gavel and switches to 3.5. Weakest left: the page turns (2.5 to 3), and the office ticks, still 25 dB above the room.
- The office ticks were tried 4 to 9 dB closer to the room. The reviewer would like them softer, but every softer version fell to 11 to 17% on "sounds like a real clock" (now 28%). The two measures disagree, so this waits for a person who can hear it.

## Scores after round 3

| Sound | First version | Now | What changed |
|---|---|---|---|
| Click | 1 | 4, 4, 4 | Rumble; now one real button at three slightly different pitches |
| Page turns | 2, 2, 3 | 3, 3, 3 | One came 294 thousandths of a second late; another was taken for a click |
| Switch on, off | 4, 1 | 4, 4 | A real switch, higher for on, lower for off |
| Locked button | 2 | 4 | Cut off at the end; now a short dull thud |
| Needs your answer | 3 | 4 | A tune too close to the bad-news one; now a real knock on a door |
| Good news | 4 | 4 | Bright brass |
| Bad news | 2 | 4 | A bassoon sinking by steps over a low note |
| Vote | 4 | 4 | Two rings of a real bell |
| New quarter | 4 | 3 | A leaf torn off a calendar instead of a tune |
| Signing | 3 | 4 | Came 307 thousandths of a second late; now a real pen, then warm strings and horn |
| Gavel | 3 | 4 | Computer-made; now a real one |
| Applause | 1 | 4 | Computer-made, unclear, late |
| Sworn in, honor, farewell | 4, 4, 4 | 4, 4, 4 | The first two are quicker, with trumpets |
| Chamber room | 3 | 4 | Computer voices, unclear |
| Campaign crowd | 3 | 4 | Computer voices, unclear |
| Office room | 2 | 4 | The clock resembled no real clock; computer voices |
| **Average** | **2.8** (21 sounds) | **3.8** (23 sounds) | |

In the first version the locked button, the warning, the new quarter and signing were tunes, so they are scored as tunes. Narrow passes: the office clock (28% against 25%) and the chamber room's quality (5.78 against 5.52). Signing is a pen and then a chord, so only the pen is compared with real pens.

Run again: `python3 tools/sound/judge.py <folder> <file with the index effects.py printed>`.
