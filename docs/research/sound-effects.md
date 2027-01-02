# Scoring the action sounds and rooms, 0 to 4

Opened and run 2027-01-01 and 2027-01-02. A program measured these sounds. Nobody has listened to them yet, and a person's ear outranks every number here.

## What a 4 means

A sound starts at 4 and loses a point for each of these it misses. Taken for the wrong thing, it can get 2 at most.

1. **Recognized.** Among real, labeled recordings of ten kinds (applause, crowd, clock, gavel, page, writing, click, typing, knock, steps), it is closest to the right kind. The campaign crowd claps, so "crowd" and "applause" are both right.
2. **Real enough.** It is closer to its kind than the lowest quarter of the real recordings of that kind are to each other.
3. **Clear.** Its quality score is at least that of the lowest quarter of real recordings of its kind. For a tune the bar is 7.75, the lowest quarter of 20 professional interface tones from Kenney's pack.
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

- Shown a real recording it had not been given the answer to, the tool named the right kind 77% of the time. A guess gets 10%. Strong on writing 100%, applause, clock and typing 94%; fair on gavel and knock 71%, pages 67%, clicks 62%, steps 61%; weak on crowds, 50%. Our own source clips are left out of the comparison, or those sounds would be compared with themselves.
- The quality score dropped for every test sound when hiss was added.
- **It cannot judge mood.** On 24 test cues written as happy or sad it was right 42 to 58% of the time, no better than a coin. That "good news" sounds good rests on ordinary musical practice: a rising major chord for a law, a slower falling minor chord for a defeat.
- The bars were set from real recordings before the last round, but the sounds were changed until they passed. A 4 means "no measurable fault left", not "people love it".

## Scores

| Sound | Before | Now | What was wrong |
|---|---|---|---|
| Click | 4 | 4, 4, 4 | One sound for every click; now three |
| Page turns | 3, 2, 2 | 4, 4, 4 | One came 294 thousandths of a second late; two were taken for clicks |
| Switch on, off | 4, 4 | 4, 4 | |
| Locked button | 2 | 4 | Cut off at the end, unclear |
| Needs your answer | 3 | 4 | A tune too close to the bad-news one; now a real knock on a door |
| Good news | 4 | 4 | |
| Bad news | 2 | 4 | Cut off, and too close to the warning |
| Vote | 4 | 4 | Now opens with two wood taps |
| New quarter | 4 | 4 | |
| Signing | 3 | 4 | Came 307 thousandths of a second late |
| Gavel | 3 | 4 | Computer-made; closer to a gavel than only 6% of real ones |
| Applause | 1 | 4 | Computer-made, unclear, late |
| Sworn in, honor, farewell | 4, 4, 4 | 4, 4, 4 | |
| Chamber room | 3 | 4 | Computer voices, unclear |
| Campaign crowd | 3 | 4 | Computer voices, unclear |
| Office room | 2 | 4 | The clock resembled no real clock; computer voices |
| **Average** | **3.1** (21 sounds) | **4.0** (23 sounds) | |

The chamber room (5.78 against a bar of 5.52) and the office clock (28% against 25%) pass narrowly.

Run again: `python3 tools/sound/judge.py <folder> <file with the index effects.py printed>`.
