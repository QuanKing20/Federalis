# How the three newspapers choose and write the news

Written 2026-12-28 for `desktop-preview/src/pressdesk.js`.

## Sources (opened 2026-12-28)
- Tony Harcup and Deirdre O'Neill, "What is News? News values revisited (again)", *Journalism Studies* 18(12), 2017: https://eprints.whiterose.ac.uk/id/eprint/95423/ (full text PDF read). Newspapers weigh stories by news values such as bad news, conflict, magnitude, relevance to the readers, exclusivity and the news organization's own agenda, and titles differ in how they lean on them.
- Society of Professional Journalists, Code of Ethics: https://www.spj.org/spj-code-of-ethics/. "Label opinion journalism and news analysis."; "Never publish fabricated content that could be confused with reality."

## Rules in the game
| Finding | Rule |
| --- | --- |
| Papers weigh the same event differently | Every kind of report has a general news value and a separate weight for each paper (`PDR`, `pdWorth`). Home state, the player and the paper's own scoop add weight. |
| An organization's agenda shapes selection | The Herald gives more weight to wages, housing, health and schools; the Dispatch to taxes, spending, crime, business and energy; the Ledger to votes, courts and institutions. Each partisan paper gives more room to the other side's troubles. |
| Magnitude | A small class of events (a presidential result, the player's own race, a recession, a storm at home) runs in all three. Otherwise the three leads differ. |
| Opinion is labeled | The editors' view has its own box. Reports may carry a line in the paper's voice, but every number and name comes from the recorded report (`tests/press-desk.test.js`). |

## Deliberate simplifications
- The weights are design choices, not measurements of real newspapers.
- Three papers stand for the whole press. Every report is carried by at least one of them, so nothing the game recorded disappears.
- The choice is worked out from the saved reports whenever the page is drawn. Nothing new is stored, so older saves read the same way.
- This changes what the player reads. It does not change votes, polls or reputation.
