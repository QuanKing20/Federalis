# Ballot access by state and office: 50-state audit (2026-12-28)

Owner rule: every real-world number is checked against a source that was actually opened, with link and date, and a test fails if the game stops matching. This note records the audit of the filing fee or signature requirement that a first-time major-party candidate meets, for the five offices the game has: state house (`seat`), state senate (`ss`), U.S. House (`ush`), U.S. Senate (`uss`) and governor (`gov`). Data: `CAL_BA` in `desktop-preview/src/calendar.js`. Test: `tests/ballot-access-50.test.js`.

**Status: 23 states have at least one checked figure; 27 are still unchecked and say so in the game.** Sources were read on 2026-12-28 from official state legislature or election-office pages (statute text), except where marked. Several sites (Ballotpedia, NCSL, Justia, many state election offices) refuse automated access from the build environment, so a figure that could not be opened was **not** filled in from memory.

## Checked on 2026-12-28 (new in this audit)

| State | Office figures (game value) | Source opened |
|---|---|---|
| Colorado | Petition only: state house 1,000; state senate 1,000; U.S. House 1,500; U.S. Senate and governor 1,500 in each of 8 congressional districts = 12,000 | [CRS 1-4-801(2)](https://content.leg.colorado.gov/sites/default/files/images/olls/crs2023-title-01.pdf), 2023 printout. House/senate/U.S. House are "the lesser of" that number or 30% / 10% of the party's last primary vote in the district; the game uses the cap |
| Hawaii | Fee: house and senate $250; U.S. House and Senate $75 (nomination papers also need 15 / 25 signatures, ignored as trivial). Governor not read: still estimated | [Office of Elections, Candidate Filing](https://elections.hawaii.gov/candidates/candidate-filing/), page dated 2026-12-14 |
| Maine | Petition only: state house 25; senate 100; U.S. House 1,000; U.S. Senate 2,000; governor 2,000 (the statute gives a minimum and a maximum; the minimum is used) | [21-A MRSA §335(5)](https://legislature.maine.gov/statutes/21-A/title21-Asec335.html) |
| Massachusetts | Petition only (nomination papers): house 150; senate 300; U.S. House 2,000; U.S. Senate and governor 10,000 | [G.L. c.53 §44](https://malegislature.gov/Laws/GeneralLaws/PartI/TitleVIII/Chapter53/Section44) |
| Michigan | Fee in lieu of petition, legislature only: $100 (signature count in §544f not read). Other offices still estimated | [MCL 168.163](https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-168-163) |
| Minnesota | Fee or petition: house and senate $100 or 500; U.S. House $300 or 1,000; U.S. Senate $400 or 2,000; governor $300 or 2,000 | [Minn. Stat. 204B.11](https://www.revisor.mn.gov/statutes/cite/204B.11) (2026 statutes) |
| Missouri | Fee paid to the party committee: house $150; senate $300; U.S. House $300; U.S. Senate and governor $500 (an indigent petition exists, not modeled) | [RSMo 115.357](https://revisor.mo.gov/main/OneSection.aspx?section=115.357), effective 2020-08-28 |
| Nevada | Fee only: house $100; senate $100; U.S. House $300; U.S. Senate $500; governor $300 | [NRS 293.193](https://www.leg.state.nv.us/nrs/nrs-293.html) (amended 2025) |
| Ohio | Fee and petition both required. Game keeps the petition (the fee is $85 for district offices and $150 for statewide ones): house, senate, U.S. House 50; U.S. Senate and governor 1,000 party members | [ORC 3513.05](https://codes.ohio.gov/ohio-revised-code/section-3513.05) (eff. 2026-06-16), [3513.10](https://codes.ohio.gov/ohio-revised-code/section-3513.10) (eff. 2025-09-30) |
| Oregon | Fee: house and senate $25; U.S. House $100; U.S. Senate $150; governor $100. Petition alternative for U.S. House, U.S. Senate, governor: 1,000 (or 2% of the party's presidential vote, if less). Legislature petition not read | [ORS 249.056 and 249.068](https://www.oregonlegislature.gov/bills_laws/ors/ors249.html) |
| Virginia | Primary petition: house 125; senate 250; U.S. House 1,000; U.S. Senate and governor 10,000 (400 from each congressional district) | [Va. Code 24.2-521(B)](https://law.lis.virginia.gov/vacode/title24.2/chapter5/section24.2-521/) |

## Checked earlier (unchanged)

Texas, New Hampshire, Florida, North Carolina, Kansas, Montana, West Virginia, Delaware, Idaho, California (governor), Georgia (governor), Alaska (U.S. Senate): see `state-calendars.md` ("Ballot access and filing fees").

## Not checked: the game says "a game estimate"

Alabama, Arizona, Arkansas, Connecticut, Illinois, Indiana, Iowa, Kentucky, Louisiana, Maryland, Mississippi, Nebraska, New Jersey, New Mexico, New York, North Dakota, Oklahoma, Pennsylvania, Rhode Island, South Carolina, South Dakota, Tennessee, Utah, Vermont, Washington, Wisconsin, Wyoming, plus offices left over in the states above (Alaska house/senate/U.S. House/governor, California house/senate/U.S. House/U.S. Senate, Hawaii governor, Michigan U.S. House/Senate/governor, and the offices not listed under the other earlier states).

Why they stay open:
- **Percentage formulas.** Arizona (0.25% to 0.5% of qualified signers), Connecticut (2% / 5% of enrolled party members), North Dakota (1% to 3%) and similar rules need voter counts per district and year; a fixed number would be invented.
- **Parties set the fee.** Arkansas lets each party set its own fees (reported search summaries only, not opened).
- **Site or statute not readable in the build environment.** Alabama (reported as 2% of salary), Alaska ($100 and $30 per a search summary only), Louisiana, Oklahoma, South Carolina, South Dakota, Utah, Kentucky, Nebraska (1% of salary: salaries not opened), and the rest. Leads from search summaries are listed here only so the next pass knows where to look; none is used in the game.

## Simplifications (deliberate)

1. **One number per office.** The game has one fee and one signature count per state and office. Where a state offers a choice (fee or petition: Minnesota, Oregon) both are stored and either qualifies. Where the statute says "the lesser of" a cap or a share of the district's vote (Colorado, Oregon), the cap is used, because the share needs district vote totals the game does not model.
2. **Fee and petition both required** (Ohio, Hawaii): the game keeps whichever is the real obstacle (Ohio: the petition; Hawaii: the fee) and drops the other because it is small ($85 to $150; 15 to 25 signatures).
3. **Signature drives scale with the requirement.** `balScale` in `candidacy.js`: a slot collects `base x max(1, sig/400)` names, capped at 30 times. A first-time statewide candidate in Virginia, Massachusetts or Colorado needs 10,000 to 12,000 names; at the old flat 30-100 names a slot that would take about 100 slots and could never be done. The scale models volunteer networks and paid circulators. Citizens (grassroots drive) get the same scale.
4. **Party-only nomination routes** (Colorado assembly, Virginia convention or firehouse primary, Missouri indigent petition, Oregon legislature petition) are not modeled: the game uses the route a stranger can always take.
5. **Salary-based fees** are converted to dollars at the current salary; fees are not indexed over game years.
