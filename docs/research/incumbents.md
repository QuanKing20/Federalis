# Defending a seat

Read 2026-12-29.

| Source (opened) | Finding used |
|---|---|
| Yogesh Uppal, *Estimation of the Incumbency Effects in the US State Legislatures: A Quasi-Experimental Approach* (2008), <https://mpra.ub.uni-muenchen.de/8575> (abstract page; the full text was not readable by our tools) | 45 states, 1968 to 1989, very close elections: incumbents are about 30 percentage points more likely to win the next election and get about 5.3 points more of the vote than challengers. |
| Ballotpedia, *94% of incumbent state legislators won re-election* (Jan 27, 2025), <https://news.ballotpedia.org/2025/01/27/the-year-of-the-incumbent-94-of-incumbent-state-legislators-won-re-election> | 2024: 303 of 4,853 lost (6.2%); 134 of 4,678 (2.9%) in general elections. Most of those seats are not close. |

## What was wrong

`vs()` already gives the holder of a seat 2.5 points, and takes nothing from the measured 5.3-point gap between winning and
losing the last race. But the "Experience" line, meant for newcomers, also took up to 2 points from a player who was
defending their own seat (1.5 points in the first reelection), while the challenger, who had never held office, paid nothing.
The two nearly cancelled. A first-term member in an evenly split district won again in 20 of 40 careers when played actively.

## What changed

`holdExp` (`contest.js`): someone defending the office they hold is never marked down for a short record; long service still
adds. The presidential race keeps its own rule (`expLine`), which was set on purpose.

An even seat should be won again about 65% of the time (50 plus half of the 30-point gap). Measured over seeds 500 to 539 in
ten states, first reelection to the State House, evenly split district:

| How it is played | Before | After |
|---|---|---|
| `statesman`: works and campaigns | 20 of 40 | 27 of 40 (68%) |
| `legislator`: files bills, raises money, never campaigns | 12 of 40 | 21 of 40 |
| `networker`: relationships only | 13 of 40 | 21 of 40 |
| `idle`: does nothing at all | 7 of 40 | 12 of 40 |

Same play, safe seat: 20 of 20. Seat that leans to the other party: 5 of 20.

Measured again 2026-12-30 over 80 careers (seeds 500 to 579). The `statesman` script had stopped campaigning in earnest: it counted refused ads as moves, met no voters and never prepared for a debate, and won again in 43 of 80 (54%). With a volunteer drive, meetings and debate preparation, still without paid ads, it won 48 of 80 (60%), within chance of the 65% aimed at. The rule was not changed.

## Simplifications

- One number for all states and chambers; real advantages differ with staff, pay and term length.
- The study is old and later work often finds a smaller advantage in Congress, so the 2.5 points were not raised.
