# Supreme Court nominations sent to a Senate of the other party

Source: U.S. Senate, "Supreme Court Nominations (1789-Present)", https://www.senate.gov/legislative/nominations/SupremeCourtNominations1789present.htm , opened 2026-12-29. It gives the result of each nomination; which party held the Senate is general knowledge, not on that page.

165 nominations since 1789, 128 confirmed. Since 1969, 12 went to a Senate held by the other party: Burger, Blackmun, Powell, Rehnquist (1971), Stevens, Kennedy, Souter and Thomas were confirmed; Haynsworth, Carswell and Bork were rejected; Garland got no vote. So 4 of 12 failed.

First choices for a seat: 9 (without Carswell, Blackmun and Kennedy, who followed a failure). 6 were confirmed, 3 were not.

In the game (`ctNom`, courts.js, `CTFIRST`): when a computer-run President or governor sees that no name on the list would win, two times in three the list gets a name near the middle of the chamber at once; otherwise the chief sends their own choice, who loses. After one defeat a consensus name always comes. The player's list is unchanged. Tests: `court-nominations.test.js`, `court-confirmation-balance.test.js`.

Simplifications, on purpose: governors use the federal figure, because we have no count for the states. A nominee who gets no vote or withdraws counts as rejected.
