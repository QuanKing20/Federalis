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
- The choice is worked out from the saved reports whenever the page is drawn. Since the second round, `news()` also stores a few true facts with a report (`x.f`, see below); older saves without them still open and read normally.
- This changes what the player reads. It does not change votes, polls or reputation.

## Second round (2026-12-28): the same event, different reports
`desktop-preview/src/pressfacts.js`. No real-world rule or figure was added; everything printed is the game's own record.
- When a report is filed, `pdFacts` stores a few true figures and names in `x.f`: unemployment, poverty, reserves, the sponsor of a bill, what a law does, a party leader. The Herald and the Dispatch each print different ones; the Ledger prints the record. Where there are no extra facts the record itself is divided between them.
- Quotes are opinions only, never figures, and come from the party leader who held the post that quarter. The player is never quoted.
- Measured on four careers of nine years each (Ohio, Texas, Pennsylvania, Georgia): when two papers ran one story, most of the words matched in 240 of 421 cases before and in 2 of 427 after; word for word the same in 61 before and none after.
- Two or more nominees refused by one chamber, or three or more retirements, defeats, confirmations or ousted governors in one quarter, are one story (`pfGroup`).
- Drawings (`PFG`) use figures from the report: census seats by state, override votes with the line they needed, jobs at stake, margins. Gains and losses in the census are not in party colors, because seats moved between states and not between parties.
- Simplification: the quoted sentences are written for the game and picked by the kind of story.
- Laws (after review): the Herald prints what a law does, which group gains and how Democrats voted; the Dispatch what it costs the state a year, which group loses, whose bill it is, how Republicans voted and the party leader who voted no. Cost and groups are the game's own estimates (`stat`, `gstance`), stored by `lawFacts` when the law is signed.
- Election reports store whether the winner already held the office (`x.f.inc`). Reports from older saves, where that is not recorded, use words that fit both cases.

## The yearly review (2026-12-28)
The same year is told three ways. The Capitol Ledger prints the figures. The Commonwealth Herald sets pay against prices, then poverty and the cost of a home. The Free Dispatch reports the state's revenue, its tax rates and which industries added or lost jobs. Every number is the game's own that quarter and is stored with the report (`PFR.year`); the tax rates are the ones the Laws page shows. Simplification: in a career's first year the comparison starts at the first quarter played, because nothing earlier exists. Reports from older saves have no stored figures and keep their earlier wording.
