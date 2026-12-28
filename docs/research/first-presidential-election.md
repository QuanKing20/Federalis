# The 2028 presidential election starts as an open seat (opened 2026-12-28)

**Sources opened.** U.S. Constitution, Twenty-Second Amendment, section 1, National Archives (https://www.archives.gov/founding-docs/amendments-11-27): no person may be elected President more than twice. Wikipedia, "2028 United States presidential election" (https://en.wikipedia.org/wiki/2028_United_States_presidential_election): the sitting President is ineligible for a third term, and the 2028 race is the first since 2016 without a candidate seeking re-election.

**Fault.** A career starts in January 2027 with a Republican President. The game gave that (fictional) President a first term, so they ran again in 2028 with a sitting President's 2.5 points of share. Democrats won 4 of 40 test elections on the campaign branch (f746219d) and 4 of 39 on the shared line (4a24f7a3). No source or decision for a first term was recorded.

**Rule now.** `newGame` starts the President with two elections won (`tm` and `pt` = 2), so 2028 is an open seat. Careers already saved keep the President they have. A President elected in 2028 may run again in 2032.

**What remains, and why.** Democrats now win 69 of 180 (38%). The rest is the economy at the start: unemployment stays near 4.2% while inflation eases, so the public mood is good through 2028 and helps the party in the White House by about 1.1 points of share; the national tide gives back about 0.5. By 2032 the mood is close to neutral. This is the game's own economic model (a design choice), not a forecast of the real race.

**Not settled.** A sitting President running in good times won 72 of 79 of the old test elections. Whether that is too often in ordinary times was not tested here.

**Test:** `candidate-qa/first-presidential-election-open.cjs`.
