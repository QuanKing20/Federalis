# How far a presidential poll can miss (opened 2026-12-28)

**Source opened:** AAPOR Task Force on 2020 Pre-Election Polling, final report (https://aapor.org/wp-content/uploads/2022/11/AAPOR-Task-Force-on-2020-Pre-Election-Polling_Report-FNL.pdf). National polls overstated Biden's margin by an average of 3.9 points; the average absolute error on the margin was 4.5 points nationally and 5.1 in state presidential polls. The report gives 6.0 points for 1980.

**Finding.** In a played run the last poll read 48% to 47% and the result was 44% to 53%, 190 electoral votes to 348. In 44 scripted runs the national two-party share moved between the start of the last quarter and the count by 0.3 points against the player on average (standard deviation 2.1, largest fall 5.7). (An earlier version of this note said there is no lean against the player. That was wrong; see the correction below.) The map is what a national swing does: it is added to every state alike, so close states fall together. Two hidden national factors ("late deciders" and the national swing) could together pass 4 points of share, 8 of margin, which is more than the 1980 miss.

**Rule now.** The two hidden national factors together stay within 3 points of share, 6 points of margin (`LOCALCAP`, the bound governors' races already use for local factors; `natCap`, contest.js). After the change the same 44 runs have a standard deviation of 2.0 and a largest fall of 4.4. Election night compares the count with the last published national poll, names what moved nationally since the player ended the last quarter, and says how many of the close states went each way.

**Simplifications.** The poll in the game is a quarter old on election day, so real change (the economy, advertising, the debate) is added to the polling miss. One swing is shared by every state, plus a small separate draw of up to 1.7 points for each.

**Test:** `candidate-qa/presidential-night-explained.cjs`.

## Correction (2026-12-28): the result does run about 1 point below the last poll

48 scripted November races (24 per party): a player who did nothing in the last quarter finished 1.2 points of share below the last published poll on average (standard error 0.3); one who raised money, prepared and bought ads in it finished 1.3 below (0.3). Democrats and Republicans alike. **Inactivity does not explain it.** What does, from the same races:

- The opponent still holds several hundred million dollars at the last poll and spends it in the final weeks: about 0.4 points against the player. A presidential poll does not count money not yet spent (polls of other races do).
- A minor-party or independent candidate also gains after the last poll: in the 26 races that had one, from about 1% to 2.4% for a minor party and from about 8% to 13% for a strong independent. About half comes from the player.
- The published poll itself is unbiased where there are only two candidates: 0.1 points above the model (standard error 0.4). The rest of the gap is within sampling error for 48 races.

This lean is left as it is and stated here; counting unspent money in presidential polls, as other races do, would remove most of the first part.

## The last poll now counts the debate, and asks 1,300 people (2026-12-30)

A race played by hand had the last poll at 56.4% and the count at 49.5%. Two causes were found in 95 scripted November races.

- **The poll was older than it looked.** Every other race retakes its poll when the debate is held; the presidential race did not, so the last published poll had been taken before it. It does now. The average miss fell from 4.0 to 3.1 points of two-party share, and the average lean from 3.8 to 2.7 points against a player who does nothing in the last quarter.
- **The sample was small.** Source opened: https://en.wikipedia.org/wiki/Nationwide_opinion_polling_for_the_2024_United_States_presidential_election. The first 25 Harris-Trump polls of October and November 2024 listed there range from 671 to 8,918 people, median about 1,300 (TIPP 1,302 with a margin of 2.7; Marist 1,297; YouGov 1,310). The game used 800, as for a governor. It now uses 1,300, margin 2.7.

What is left over after the named reasons is stated on election night as chance in the poll itself. **Simplification:** the game shows one poll a quarter, not an average of many; an average would miss by less.

**Test:** `tests/presidential-race-screens.test.js`.
