# Ballot access by state and office: 50-state audit (2026-12-28)

Owner rule: every real-world number is checked against a source that was actually opened, with link and date, and a test fails if the game stops matching. This note records the audit of the filing fee or signature requirement that a first-time major-party candidate meets, for the five offices the game has: state house (`seat`), state senate (`ss`), U.S. House (`ush`), U.S. Senate (`uss`) and governor (`gov`). Data: `CAL_BA` in `desktop-preview/src/calendar.js`. Test: `tests/ballot-access-50.test.js`.

**Status: 34 states have at least one checked figure; 16 are still unchecked and say so in the game ((estimate) after the figure).** Sources were read on 2026-12-28 from official state legislature or election-office pages (statute text), except where marked. Several sites (Ballotpedia, NCSL, Justia, many state election offices) refuse automated access from the build environment, so a figure that could not be opened was **not** filled in from memory.

## Checked on 2026-12-28 (new in this audit)

| State | Office figures (game value) | Source opened |
|---|---|---|
| Colorado | Petition only: state house 1,000; state senate 1,000; U.S. House 1,500; U.S. Senate and governor 1,500 in each of 8 congressional districts = 12,000 | [CRS 1-4-801(2)](https://content.leg.colorado.gov/sites/default/files/images/olls/crs2023-title-01.pdf), 2023 printout. House/senate/U.S. House are "the lesser of" that number or 30% / 10% of the party's last primary vote in the district; the game uses the cap |
| Hawaii | Fee: house and senate $250; U.S. House and Senate $75 (nomination papers also need 15 / 25 signatures, ignored as trivial). Governor $750 (full fee; $75 discounted with the voluntary spending limit) | [Office of Elections, Candidate Filing](https://elections.hawaii.gov/candidates/candidate-filing/), page dated 2026-12-14; governor: [2026 Candidate's Manual](https://elections.hawaii.gov/wp-content/uploads/2026-Candidates-Manual.pdf) |
| Maine | Petition only: state house 25; senate 100; U.S. House 1,000; U.S. Senate 2,000; governor 2,000 (the statute gives a minimum and a maximum; the minimum is used) | [21-A MRSA §335(5)](https://legislature.maine.gov/statutes/21-A/title21-Asec335.html) |
| Massachusetts | Petition only (nomination papers): house 150; senate 300; U.S. House 2,000; U.S. Senate and governor 10,000 | [G.L. c.53 §44](https://malegislature.gov/Laws/GeneralLaws/PartI/TitleVIII/Chapter53/Section44) |
| Michigan | Fee in lieu of petition, legislature only: $100 (signature count in §544f not read). Petition for U.S. House 1,000 (district of about 775,000 falls in the 500,000 to 999,999 bracket; minimum used) and U.S. Senate 15,000 (statewide bracket). Governor not read: still estimated; legislature petition depends on district population and is not used | [MCL 168.163](https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-168-163), [168.133](https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-168-133), [168.93](https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-168-93), [544f](https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-168-544f) |
| Minnesota | Fee or petition: house and senate $100 or 500; U.S. House $300 or 1,000; U.S. Senate $400 or 2,000; governor $300 or 2,000 | [Minn. Stat. 204B.11](https://www.revisor.mn.gov/statutes/cite/204B.11) (2026 statutes) |
| Missouri | Fee paid to the party committee: house $150; senate $300; U.S. House $300; U.S. Senate and governor $500 (an indigent petition exists, not modeled) | [RSMo 115.357](https://revisor.mo.gov/main/OneSection.aspx?section=115.357), effective 2020-08-28 |
| Nevada | Fee only: house $100; senate $100; U.S. House $300; U.S. Senate $500; governor $300 | [NRS 293.193](https://www.leg.state.nv.us/nrs/nrs-293.html) (amended 2025) |
| Ohio | Fee and petition both required. Game keeps the petition (the fee is $85 for district offices and $150 for statewide ones): house, senate, U.S. House 50; U.S. Senate and governor 1,000 party members | [ORC 3513.05](https://codes.ohio.gov/ohio-revised-code/section-3513.05) (eff. 2026-06-16), [3513.10](https://codes.ohio.gov/ohio-revised-code/section-3513.10) (eff. 2025-09-30) |
| Oregon | Fee: house and senate $25; U.S. House $100; U.S. Senate $150; governor $100. Petition alternative for U.S. House, U.S. Senate, governor: 1,000 (or 2% of the party's presidential vote, if less). Legislature petition not read | [ORS 249.056 and 249.068](https://www.oregonlegislature.gov/bills_laws/ors/ors249.html) |
| Virginia | Primary petition: house 125; senate 250; U.S. House 1,000; U.S. Senate and governor 10,000 (400 from each congressional district). **A fee is also due** (2% of one year's minimum salary of the office, 24.2-523): not in the game, because the salaries were not opened | [Va. Code 24.2-521(B)](https://law.lis.virginia.gov/vacode/title24.2/chapter5/section24.2-521/) |
| Indiana | Major-party primary petition for U.S. Senate and governor: 4,500 (500 in each of 9 congressional districts). State house, state senate and U.S. House: no petition and no fee, only a declaration of candidacy | [Indiana Election Division, 2024 Candidate Guide](https://www.in.gov/sos/elections/files/2024-Candidate-Guide.FINAL.pdf); [2026 Election Administrator's Manual](https://www.in.gov/sos/elections/files/2026-Election-Administrators-Manual.FINAL.pdf) p. 31 |
| Maryland | Fee: general assembly $50; U.S. House $100; U.S. Senate and governor $290 | [Election Law 5-401(b)](https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=gel&section=5-401&enactments=false) |
| Mississippi | Fee paid to the party: state house and senate $250. U.S. House, U.S. Senate and governor not used: the Republican fee is five times the fee of the other parties and the game has no per-party fee | [Secretary of State, 2026 Candidate Qualifying Guide](https://www.sos.ms.gov/sites/default/files/elections/2026%20Candidate%20Qualifying%20Guide%20revised%20and%20final%20for%20pubs.pdf), revised 12/2/2025 |
| New York | Petition: assembly 500; state senate 1,000; U.S. House 1,250; U.S. Senate and governor 15,000 (or 5% of enrolled party members if fewer; 15,000 is the binding figure) | [Election Law 6-136](https://www.nysenate.gov/legislation/laws/ELN/6-136) |
| North Dakota | Petition for U.S. House, U.S. Senate, governor: 300 (3% of the party's vote, never more than 300). Legislature (1% of district population) not used | [N.D.C.C. 16.1-11-06](https://ndlegis.gov/cencode/t16-1c11.pdf) |
| Pennsylvania | Petition and fee both required; game keeps the petition: state house 300 ($100); state senate 500 ($100); U.S. House 1,000 ($150); U.S. Senate 2,000 ($200), governor 2,000 ($200) | [Department of State, 2026 petition instructions](https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/voting-and-elections/running-for-office/2026/petition-filing-2026/petitioninstruction%20(2).pdf); U.S. Senate from the [2024 Petition Instructions](https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/voting-and-elections/running-for-office/2024/2024/petition-filing/Petition%20Instructions%202024.pdf). Table: [2026 petition instructions](https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/voting-and-elections/running-for-office/2026/petition-filing-2026/petitioninstruction%20(2).pdf) |
| Rhode Island | Petition: house 50; senate 100; U.S. House 500; U.S. Senate and governor 1,000 | [R.I. Gen. Laws 17-14-7](http://webserver.rilegislature.gov/Statutes/TITLE17/17-14/17-14-7.htm) |
| Utah | Signature route (the fee of $84 to $485 is also due and is ignored as small): state house 1,000; senate 2,000; U.S. House 7,000. U.S. Senate and statewide offices 28,000 (2024 manual, updated 2024-02-06; fees $964.50 to $1,355 also due, ignored). Both manuals: [2024](https://vote.utah.gov/wp-content/uploads/2024/03/2024-Candidate-Manual-Digital-Version-6-1.pdf) | [Lieutenant Governor, 2026 Candidate Manual](https://vote.utah.gov/wp-content/uploads/2025/12/2026-Candidate-Manual.pdf), updated 2026-06-05 |
| Vermont | Primary petition: house 50; senate 100; U.S. House, U.S. Senate, governor 500 | [17 V.S.A. 2355](https://legislature.vermont.gov/statutes/section/17/049/02355) |
| Wyoming | Fee: house and senate $100; U.S. House and Senate $750 (federal office voted statewide; the House seat is at large); governor $300 | [W.S. 22-5-208](https://wyoleg.gov/statutes/compress/title22.pdf) |
| New Jersey | Primary petition: General Assembly and state senate 250; U.S. House 500; statewide offices (U.S. Senate, governor) 2,500 | [P.L. 2025, c.20](https://pub.njleg.state.nj.us/Bills/2024/PL25/20_.PDF), amending R.S. 19:23-8 |

## Checked earlier (unchanged)

Texas, New Hampshire, Florida, North Carolina, Kansas, Montana, West Virginia, Delaware, Idaho, California (governor), Georgia (governor), Alaska (U.S. Senate): see `state-calendars.md` ("Ballot access and filing fees").

## Fee, petition, both or a choice (audit of 2026-12-28)

The first pass read the petition section of some states and missed a separate fee section (Virginia, found on review). Each checked state below was read again for both questions. "Both" means the statute requires a fee and signatures together.

| Asks for | States (game value) |
|---|---|
| **Fee only** | Maryland, Mississippi (legislature, paid to the party), Missouri, Nevada, Wyoming |
| **Signatures only** (no fee found in the sections or chapter indexes read) | Colorado (no fee for major-party candidates in title 1; $500 only for unaffiliated and special cases), Maine (filing fees repealed, 21-A 412), Massachusetts, New Jersey, New York, North Dakota, Rhode Island, Vermont, Michigan U.S. House and Senate |
| **A choice of fee or signatures** | Minnesota, Oregon, Michigan legislature (fee in lieu of petition) |
| **Both together** | Hawaii (fee $75 to $750 and 15 to 25 signatures), Ohio (fee $85 to $150 and 50 or 1,000 signatures), Pennsylvania (fee $100 to $200 and 300 to 2,000 signatures), Utah (fee $84 to $1,355 and 1,000 to 28,000 signatures, or a convention), Virginia (fee of 2% of salary and 125 to 10,000 signatures) |
| **Neither** | Indiana (state house, state senate, U.S. House: a declaration only) |

**How the game simplifies "both".** The game asks for either a fee or signatures, not both (`balRoute`). For the five "both" states it keeps the requirement that is the real obstacle and drops the other: signatures where the fee is small next to the petition (Ohio, Pennsylvania, Utah, Virginia), the fee where the signatures are trivial (Hawaii). What the game omits is listed here, so a player in those states is told a little less than the statute asks. Changing the filing routine to demand both would touch `balRoute`, `balFile` and the campaign-money rules, which another thread is changing, so it was left for a later pass.

## Not checked: the game says "(estimate)"

Sixteen states: Alabama, Arizona, Arkansas, Connecticut, Illinois, Iowa, Kentucky, Louisiana, Nebraska, New Mexico, Oklahoma, South Carolina, South Dakota, Tennessee, Washington, Wisconsin; plus single offices in states listed above (Alaska state offices, California except governor, Michigan governor, Mississippi federal offices and governor, North Dakota legislature, and the offices not listed for the earlier states).

Why each is still open (nothing from these lines is used in the game):
- **Parties set the fee:** Alabama (cap of 2% of salary in the election handbook, amounts set by each party) and Arkansas (reported by news only). The game has one fee per office, not one per party.
- **Percentage of voters:** Arizona (0.25% to 0.5% of qualified signers, ARS 16-322, read: needs the Secretary of State's count of qualified signers), Connecticut (2% / 5% of enrolled party members), New Mexico (2% to 4% of party vote, figures not found), South Dakota (1% of the party's last gubernatorial vote; the 2026 chart's columns were blank). These need district or party counts that were not opened; a typical-district number has not been derived.
- **Site refused automated access, so respected:** Iowa Secretary of State (403), Tennessee Secretary of State (403: reported by search summary as 25 signatures for every office, not opened), Kentucky State Board of Elections (403), Wisconsin legislature (connection closed). Illinois (ilga.gov) did not answer.
- **Opened but not usable:** Washington (fee is 1% of the office's annual salary; RCW 29A.24.091 and the 2027 Candidates Guide were read; the Citizens' Commission on Salaries publishes pay only in interactive charts that could not be read, and the federal pay page gave no figure), Nebraska (1% of salary, same gap), South Carolina (the guide lists record fees only), Louisiana (the statute page did not load; 2025 Act 495 raised fees, figures are from bill digests only), Oklahoma (the 2026 fee page has been removed; the fees are from a search summary only).

## Simplifications (deliberate)

1. **One number per office.** The game has one fee and one signature count per state and office. Where a state offers a choice (fee or petition: Minnesota, Oregon) both are stored and either qualifies. Where the statute says "the lesser of" a cap or a share of the district's vote (Colorado, Oregon), the cap is used, because the share needs district vote totals the game does not model.
2. **Fee and petition both required** (Ohio, Hawaii): the game keeps whichever is the real obstacle (Ohio: the petition; Hawaii: the fee) and drops the other because it is small ($85 to $150; 15 to 25 signatures).
3. **Signature drives scale with the requirement.** `balScale` in `candidacy.js`: a slot collects `base x max(1, sig/400)` names, capped at 75 times. A first-time statewide candidate in Virginia, Massachusetts or Colorado needs 10,000 to 12,000 names; at the old flat 30-100 names a slot that would take about 100 slots and could never be done. The scale models volunteer networks and paid circulators. Citizens (grassroots drive) get the same scale. A candidate whose filing closes in the opening quarter (the odd-year states, e.g. Virginia in 2027) gets that quarter's drives one and a half times as productive (`grRunUp`): the game opens in January, but a real campaign would have collected over the winter; without it the best four-slot quarter reaches about 102 names and Virginia's 125 could not be met.
4. **Party-only nomination routes** (Colorado assembly, Virginia convention or firehouse primary, Missouri indigent petition, Oregon legislature petition) are not modeled: the game uses the route a stranger can always take.
5. **Salary-based fees** are converted to dollars at the current salary; fees are not indexed over game years.

## Second look (2026-12-28)

Five of the checked states were drawn at random (Oregon, Mississippi, California, Georgia, Alaska) and reopened. Oregon (ORS 249.056 and 249.068) and Mississippi (2026 Candidate Qualifying Guide: $250 for legislative seats) were read again and match the table. California, Georgia and Alaska carry figures recorded in earlier sessions; their official sites (sos.ca.gov, sos.ga.gov, akleg.gov) refuse or do not render for automated access from the build environment, so they could not be reopened and are **not re-verified**: their `v:1` flags rest on the earlier notes in `state-calendars.md`. A person with a normal browser should reopen those three first.

## Follow-up (2026-12-28): earlier states, Virginia, Iowa, player visibility

**Fee vs petition in the earlier-session states** (statute sections opened this round):
- **Florida** (s. 99.092): the qualifying fee is 3% filing fee + 1% election assessment + 2% party assessment = 6% of the annual salary, which matches the numbers in the table. A petition in lieu of the fee exists (s. 99.095), so Florida is a *choice*; the game models the fee only.
- **North Carolina** (G.S. 163-107) and **West Virginia** (3-5-8): fee only, 1% of salary.
- **Montana**: fee, or a petition for an indigent candidate (13-10-203). The game models the fee.
- **Texas, New Hampshire, Idaho, Delaware, Kansas, California, Georgia, Alaska:** not reopened; the statute pages did not render or the site refuses automated access. Their flags still rest on the earlier notes and are **not re-verified**.
- **Massachusetts, Rhode Island, Vermont:** only chapter indexes and short sections were read; no fee was seen, but a fee elsewhere in the chapter is not excluded.

**Virginia fee (2% of salary).** Legislator pay is in flux in the 2026 budget amendments and the governor and federal salaries could not be opened, so no dollar figure can be recorded with a source. The fee stays documented as omitted.

**Iowa.** Code 43.14 (opened, nomination papers form) was read, but the signature counts sit in 43.20 which was not opened. A search summary says no filing fees and county-based signature rules; that is not used. Iowa stays "(estimate)".

**Player visibility (Ohio U.S. House first-timer).** Before: the Elections tab showed "you need 50 valid petition signatures" without a pace or a date. Now `balPlan` (candidacy.js) adds: the pace per slot, how many slots that takes, the filing deadline, and the fee alternative where the game has one. It shows on the Elections tab, the Office desk "Before you can file" line, and the "You cannot run" text. Test: `ballot-access-50.test.js`.
