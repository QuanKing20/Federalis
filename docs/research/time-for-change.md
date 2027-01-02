# Time for a change: a party asking for a third term in the White House

Read 2026-12-30.

## Sources opened
- Alan I. Abramowitz, "Forecasting the 2016 presidential election: will time for change mean time for Trump?", August 11, 2016 (https://www.rasmussenreports.com/public_content/political_commentary/commentary_by_alan_i_abramowitz/forecasting_the_2016_presidential_election_will_time_for_change_mean_time_for_trump): "There is an estimated reduction in vote share of more than four percentage points after two or more terms in office." The president's party averaged 55.3% of the two-party vote in second-term elections and 49.1% in third-or-later-term elections, and won the popular vote in 7 of 8 and 3 of 9.
- Wikipedia, presidential elections by popular vote margin (https://en.wikipedia.org/wiki/List_of_United_States_presidential_elections_by_popular_vote_margin), winners 1948 to 2024. A party that had held the White House for two terms or more won 2 of 10 such elections (1948 and 1988; it lost 1952, 1960, 1968, 1976, 1992, 2000, 2008 and 2016).

## What the game did
In 14 careers of 34 years, a party asking for a third term or more won 52 of 76 elections (68%, average share 52.2%). In 9 of the 14, one party held the White House for 20 years or more.

## The rule (`changeTerm`, `TFC`, `whTerms` in contest.js)
A party that has won two or more terms running starts 3.5 points of the vote behind in the presidential race, whoever it nominates. In a presidential race the player sees it among the measures that help or hurt them (seen in the launcher at 1706x919, 2026-12-30).

| | Real | Game before (14 careers) | Game at 3.5 (24 careers) |
|---|---|---|---|
| Party wins a third or later term | 2 of 10 (20%) | 52 of 76 (68%) | 30 of 100 (30%) |
| Of these, exactly a third term | 1 of 7 (1988) | 20 of 31 (65%) | 20 of 76 (26%) |
| Party wins a second term | 7 of 8 by popular vote | 33 of 50 (66%) | 84 of 116 (72%) |
| Its average share | 49.1% | 52.2% | 47.5% |
| First-term presidents re-elected | about 71% | 46 of 72 (63%) | 77 of 124 (62%) |

The real party won 2 of 10 by electoral votes and 3 of 9 by popular votes, so 30% lies between. In earlier trials, which also counted the opening Republicans as two terms, 3 points gave 52% (14 careers), 3.5 gave 24% and 4 gave 17% (24 careers each). First-term presidents came out at 71% in the last two trials and 62% in the final version: a sample of about 120 swings by about 4 points either way, and this rule does not aim at them.

## Simplifications
- The study's figure of more than four points also holds the loss of an incumbent. The game already gives an incumbent points of their own, so this rule is smaller.
- The size is the same after two terms or five.
- Only the presidential race is touched; the source measures no other.
- A career saved before this rule counts from the sitting president's own terms, because it did not record the party's.
