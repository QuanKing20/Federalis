# Lieutenant governors and succession (governing accuracy audit, December 2026)

Status: **checked 2026-12-28** for who is first in line and how long they serve, in all fifty states.

## Sources opened on 2026-12-28

- The fifty state constitutions at `https://www.50constitutions.org/<two-letter state>/constitution` (State Democracy Research Initiative, University of Wisconsin Law School): the governor-vacancy clause of each state. The pages also carry repealed wording, so the ten special cases below were read again at the state's own site where it could be opened.
- First in line for all fifty, as a cross-check: https://en.wikipedia.org/wiki/Gubernatorial_lines_of_succession_in_the_United_States

**First in line.** The lieutenant governor in 45 states. The Secretary of State in Oregon and Wyoming. The President of the Senate in Maine, New Hampshire and West Virginia (the game wrongly had a lieutenant governor in West Virginia until this date). Tennessee's constitution names the Speaker of the Senate, who carries the title Lieutenant Governor, so the game keeps that title.

**States that elect someone early for the rest of the term** (`GVVAC` in campaign.js):

| State | Rule | Read at |
|---|---|---|
| Georgia | Next general election, unless the vacancy is within 30 days of it or the term ends within 90 days after it | Art. V §I ¶V, 50constitutions.org/ga/constitution |
| Maine | Next biennial election if the vacancy is more than 90 days before its primary; otherwise the Senate President fills the term | Art. V pt. 1 §14, 50constitutions.org/me/constitution |
| New Hampshire | Special election if the vacancy comes before the last year of the (two-year) term; the Senate President acts | Pt. 2 art. 49, 50constitutions.org/nh/constitution |
| New Jersey | Next general election, or the one after if within 60 days; none in a year of a full-term race | Art. V §I ¶¶6, 9, njleg.state.nj.us/constitution |
| Oregon | Next general biennial election | Art. V §8a, oregonlegislature.gov/bills_laws/Pages/OrConst.aspx |
| Tennessee | Vacancy in the first eighteen months: next election of the General Assembly; later: rest of the term | Art. III §4, 50constitutions.org/tn/constitution |
| Utah | Vacancy in the first year: next regular general election; later: rest of the term | Art. VII §11, le.utah.gov |
| Washington | Vacancy more than 30 days before a general election held within two years of the start of the term: that election | Art. III §10, leg.wa.gov (constitution PDF) |
| West Virginia | New election if the vacancy comes in the first three years; the Senate President acts | Const. 7-16 at wvlegislature.gov, and W. Va. Code §3-10-2 at code.wvlegislature.gov/3-10-2 |
| Wyoming | Next general election if more than 60 days away; the Secretary of State acts | Wyo. Stat. 9-1-211 and 9-1-212, wyoleg.gov/statutes/compress/title09.pdf |

**The other forty: the regular election.** Seventeen say so outright ("remainder", "residue" or "unexpired" term: AR, FL, ID, IL, IN, IA, MI, MO, MT, NE, NV, NY, NC, OK, PA, TX, WI). Connecticut says "until another is chosen at the next regular election for governor". The rest make the lieutenant governor governor, or hand over the powers, and give no early election for a single vacancy.

## Readings and simplifications

- **Rhode Island** says the lieutenant governor serves "until the office is filled at the next election" (Art. IX). It does not say which election. The game takes it as the next election for governor.
- **Arkansas** has two clauses. The older one (Art. VI §14) calls an election; Amendment 6 gives the lieutenant governor "the residue of the term". The game follows the amendment.
- **Arizona**: "until a successor shall be elected" is read as the regular election.
- **New Hampshire and West Virginia** hold their special election within months. The game plays it at the next even-year November election, because an election added in the middle of an odd year would end a campaign the player already has under way. For New Hampshire's two-year term that is the regular election.
- **Dates** are kept to the quarter: a 30- or 60-day limit before the November election means the third quarter still counts and the fourth does not; Maine's limit means only the first quarter of the election year counts; Tennessee's eighteen months are six quarters.
- **Title.** New Hampshire, West Virginia and Wyoming say the successor "acts as governor", and the game's news says so. After that the person is shown as Governor, as the press does.
- **The person.** The game does not track a separate secretary of state or senate president, so the first in line is one computer-run person with the right title and the governor's party. In life these officers are chosen on their own and can be of the other party.
- **An elected successor** counts the short term toward the term limit. Tennessee's constitution says so; other states differ.
- **Older saves** on the original election calendar (no `G.cal`) keep the successor to the regular election. A West Virginia save has the title corrected at the next quarter; the person stays the same.

In seventeen states the governor and lieutenant governor are elected separately and can be of different parties (see campaign.js).

## Game (campaign.js: `ltOf`, `ltMake`, `ltEnsure`, `govExit`, `govDies`)

One computer-run person per governor, of the governor's party, titled per state, shown on the Executive hero. A computer-run governor can die in office with the same age hazard as the President (`hn` roll, never `rnd()`), and the first in line takes over under the state's rule above; that person's old office stays vacant for four quarters. An early election is stored as `G.gvx` and is run by the ordinary election code (`govUpC`), without moving the regular schedule. Never fires for the player, in the player's own governor race or before age 50.

## Simplifications

Computer-run governors leave early only by death or by winning the presidency; impeachment is modeled for the player. Other states' governors do not get a first in line. A player governor who wins a seat in Congress now hands over to the first in line too.

## Arizona

Arizona voters approved Proposition 131 on 8 November 2022 (1,299,484 to 1,056,433) creating a lieutenant governor elected on a joint ticket, first elected 3 November 2026 and taking office in January 2027 (Ballotpedia, https://ballotpedia.org/Arizona_Lieutenant_Governor_Amendment_(2022), read through search results). The game starts in 2027, so Arizona has one.

## A governor elected President (2026-12-28)
The same successor as at a death now takes over when the home governor is elected President; before, the game made up a new governor and no news said so. Seen from a saved race in Ohio: the governor elected in 2030 won the presidency in 2032. In 24 scripted 12-year careers the governorship changed hands 42 times: 36 at an election for governor, 4 when the governor became President, 2 by death; all six early exits are now explained in the news. Simplification kept: the change happens in the quarter of the election, not in January, like every other change of office in the game.
