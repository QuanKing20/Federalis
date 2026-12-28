# How far a presidential poll can miss (opened 2026-12-28)

**Source opened:** AAPOR Task Force on 2020 Pre-Election Polling, final report (https://aapor.org/wp-content/uploads/2022/11/AAPOR-Task-Force-on-2020-Pre-Election-Polling_Report-FNL.pdf). National polls overstated Biden's margin by an average of 3.9 points; the average absolute error on the margin was 4.5 points nationally and 5.1 in state presidential polls. The report gives 6.0 points for 1980.

**Finding.** In a played run the last poll read 48% to 47% and the result was 44% to 53%, 190 electoral votes to 348. In 44 scripted runs the national two-party share moved between the start of the last quarter and the count by 0.3 points against the player on average (standard deviation 2.1, largest fall 5.7). There is no lean against the player. The map is what a national swing does: it is added to every state alike, so close states fall together. Two hidden national factors ("late deciders" and the national swing) could together pass 4 points of share, 8 of margin, which is more than the 1980 miss.

**Rule now.** The two hidden national factors together stay within 3 points of share, 6 points of margin (`LOCALCAP`, the bound governors' races already use for local factors; `natCap`, contest.js). After the change the same 44 runs have a standard deviation of 2.0 and a largest fall of 4.4. Election night compares the count with the last published national poll, names what moved nationally since the player ended the last quarter, and says how many of the close states went each way.

**Simplifications.** The poll in the game is a quarter old on election day, so real change (the economy, advertising, the debate) is added to the polling miss. One swing is shared by every state, plus a small separate draw of up to 1.7 points for each.

**Test:** `candidate-qa/presidential-night-explained.cjs`.
