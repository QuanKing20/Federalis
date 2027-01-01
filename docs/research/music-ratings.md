# Rating the music in numbers

Opened and run 2027-01-01. These programs predict what people would say. They are not people.

## Listeners

| Listener | Learned from | License (on its card) | Agreement with real votes in our check |
|---|---|---|---|
| [Audiobox Aesthetics](https://huggingface.co/facebook/audiobox-aesthetics), enjoy and quality, 1 to 10 | People's 1 to 10 ratings | CC BY 4.0 | enjoy: 36 of 47 (77%) |
| [TuneJury](https://arxiv.org/abs/2606.17006) B1L, no fixed scale | People picking the better of two pieces | Apache-2.0 | 26 of 47 (55%) |
| TuneJury B1S, no fixed scale | The same | Apache-2.0 | 27 of 47 (57%) |

The check: 47 instrumental, orchestra-type matchups from Music Arena (April to July 2026, CC BY 4.0), where a real person picked one of two computer-made pieces. A coin would get about half, so the two TuneJury listeners are hardly better than chance here and "enjoy" leads the decisions. With 47 matchups, 77% could truly be anywhere from about 63% to 87%.

Not used, because the license is for research or non-commercial work only: SongEval, LAION music-aesthetics, GroovaScore, MuQ-Eval, the main TuneJury model, CMI-RM.

## Scores

Every file is cut the same way and set to the same loudness.

| Piece | Enjoy | Quality | Votes, large | Votes, small |
|---|---|---|---|---|
| Campaign trail | 7.61 | 7.98 | 0.42 | 0.21 |
| Chamber | 7.53 | 7.85 | 0.35 | 0.24 |
| Office | 7.45 | 7.83 | 0.36 | 0.16 |
| Quiet pages | 7.43 | 7.87 | 0.16 | 0.26 |
| Title, now | 7.30 | 7.82 | 0.26 | 0.12 |
| Title, first version | 7.28 | 7.81 | 0.26 | 0.11 |
| Executive | 7.28 | 7.95 | 0.11 | 0.39 |
| State | 7.23 | 7.76 | 0.36 | 0.01 |
| Neutral ending | 7.22 | 8.14 | 0.06 | -0.05 |
| Loss | 7.21 | 7.94 | 0.16 | 0.23 |
| Win | 7.09 | 8.14 | -0.06 | -0.26 |
| Election night, now | 7.20 | 7.65 | 0.08 | -0.16 |
| Election night, first version | 6.95 | 7.34 | -0.09 | -0.00 |
| Other branch's title | 7.44 | 7.89 | 0.50 | 0.19 |
| Other branch's election | 7.48 | 7.82 | 0.30 | 0.41 |
| Musopen: borodin | 7.48 | 7.41 | 0.07 | 0.00 |
| Musopen: brahms3 | 7.11 | 7.71 | 0.41 | 0.31 |
| Musopen: egmont | 7.40 | 7.79 | 0.49 | 0.21 |
| Musopen: figaro | 7.23 | 7.68 | 0.44 | -0.19 |
| Musopen: grieg-king | 5.91 | 6.67 | 0.04 | 0.15 |
| Musopen: grieg-morning | 7.18 | 7.70 | 0.41 | 0.27 |
| Musopen: moldau | 6.59 | 7.42 | 0.20 | -0.29 |
| Musopen: steppes | 6.54 | 7.07 | 0.25 | 0.20 |
| Office with wrong notes on purpose | 6.44 | 7.11 | -0.46 | -0.21 |
| Trail with wrong notes on purpose | 7.14 | 7.58 | -0.16 | -0.77 |

Comparison recordings: the [Musopen Collection](https://archive.org/details/MusopenCollectionAsFlac), Public Domain Mark.

## The whole soundtrack, second round (2027-01-01, late)

Average enjoyment of the 18 pieces: 7.37. Only the win ending changed among the older ones: 7.09, then 7.11 when it was extended to finish the theme's second phrase, then 7.23 when it was slowed from 88 to 78 beats a minute and the opening cymbal was dropped, so there is one climax. Nine variants all landed between 7.09 and 7.18; only that last pair of changes together went higher.

| Piece | Enjoy | Quality | Votes, large | Votes, small |
|---|---|---|---|---|
| On the road | 7.61 | 7.98 | 0.42 | 0.21 |
| County fair | 7.53 | 7.78 | 0.49 | 0.17 |
| On the floor | 7.53 | 7.85 | 0.35 | 0.24 |
| A private word | 7.49 | 7.91 | 0.02 | 0.25 |
| State of emergency | 7.45 | 7.87 | 0.33 | 0.24 |
| At the desk | 7.45 | 7.83 | 0.36 | 0.16 |
| Roll call | 7.45 | 7.78 | 0.55 | 0.51 |
| Reading room | 7.43 | 7.87 | 0.16 | 0.26 |
| The bench | 7.41 | 7.94 | 0.16 | 0.30 |
| Late at the desk | 7.39 | 7.86 | 0.09 | -0.16 |
| Margins | 7.35 | 7.82 | 0.10 | 0.38 |
| Title | 7.30 | 7.82 | 0.26 | 0.12 |
| The executive office | 7.28 | 7.95 | 0.11 | 0.39 |
| Home | 7.23 | 7.76 | 0.36 | 0.01 |
| Neutral ending | 7.22 | 8.14 | 0.06 | -0.05 |
| Loss | 7.21 | 7.94 | 0.16 | 0.23 |
| Election night, both layers | 7.20 | 7.65 | 0.08 | -0.16 |
| Win (third version) | 7.23 | 8.02 | 0.28 | 0.16 |

## How to read them

- Wrong notes put in on purpose cost the office piece 1.0 and the trail piece 0.5, so the listener does notice mistakes, but weakly.
- Famous recordings score below ours. That says more about the listener, which likes smooth, clean, even sound, than about the music. Do not claim ours is better than Beethoven.
- Gaps under about 0.2 mean little.
- Election night was the weakest. The drum-and-strings layer repeated one machine-like pattern and the horn and trumpet played the same tune. It now has an uneven rhythm with rests, a long rising violin line and an answering trumpet. Enjoy rose from 6.95 to 7.20. The other branch's election recording still scores higher (7.48), but it has no recorded license.
- The title changed by 0.02, which is no real change.

## Repeat it

`pip install audiobox_aesthetics open_clip_torch` in a fresh environment with matching CPU builds of torch and torchvision, then `python3 tools/sound/rate.py scores.json <files>`. Set `VOTES=0` to skip TuneJury.
