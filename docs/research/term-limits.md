# Term limits by state

Checked against the text of each state's constitution or statute; every page was opened on 2026-12-28 by the project thread "Check filing rules for every state", which also compared this table with the code. "50C" is 50constitutions.org (State Democracy Research Initiative, University of Wisconsin Law School), used where the state's own site would not open or shows no text.

Game: `TLIM`, `TLBACK`, `TLBOTH`, `TLFULL`, `TLRUN`, `tlState`, `tlServe`, `tlOut`, `tlBar`, `GVLIFE`, `GVGAP` in `desktop-preview/src/campaign.js`; the desk card is `ltLimitCard` in `lastterm.js`. Tests: `tests/dull-stretches.test.js`, `tests/term-limits.test.js`, `tests/govlimits.test.js`.

## How the game applies them
- A term counts to its end in January, so eight years in the Ohio House is four elections. Before 2026-12-28 the game counted to election day and allowed a fifth term.
- The same rule binds the player and every other member of the home state's legislature, from the next election on.
- Where the limit is a total (MI, CA, OK over both chambers; ND and MO by chamber) a term that would pass it is barred. Oklahoma is a reading of "eligible to serve no more than 12 years"; no ruling on a term that crosses the line was found. Elsewhere a member below the limit when a term begins may finish it.
- Arkansas counts consecutive years, so any break restarts a count that has not reached twelve; after twelve the wait is four years.
- Louisiana's governor: two terms for life since voters passed Amendment 4 on November 3, 2026 (Acts 2026, No. 414).

## Simplifications, with the reason
- **Break in FL, ME and SD:** their law names no wait, so the game asks for one term out (two years).
- **Montana:** eight years in any sixteen is played as eight years out after eight in a row; a mixed record inside the window is not tracked.
- **Partial terms count in full.** That is the law in AZ, FL, MI, MT, NV and ND and stricter than the law in AR, CO, LA, MO, NE, OH, OK and SD; CA and ME do not say. One rule is easier to follow, and partial terms are rare in the game.
- **Louisiana's governor:** the "one and one-half terms" test is counted as two terms won.
- **Missouri's** 16 years over both chambers follows from eight in each. **North Dakota** counts service from 2023 and **Arkansas** has an older 16-year rule for members first elected before 2021; the game starts everyone under the current rule.
- **Members already in office when a career begins** have a round number of years served that need not match whole terms, so they leave at the limit itself and the bar on a term that would pass it (MI, CA, OK, ND, MO) applies only to members elected during the game. Otherwise a third of a legislature would leave at one election. Careers saved by an older build are treated the same way, so no more members leave at the first election after loading than before.
- **Counting:** a term runs to January. The quarter in which a career opens in office, or in which a special election seats the player, is added, because the clock counts a quarter only when it is played.
- **Careers saved before the correction:** a member already in a fifth Ohio House term finishes it, and one who had filed for a fifth term keeps that race; the desk card explains it.

## Legislators (16 states)

| State | Limit | Count | Wait | Partial terms | Source |
|---|---|---|---|---|---|
| AZ | 4 consecutive terms (2-year terms), each office | consecutive | one full term out | any part counts | Const. art. 4 pt. 2 s. 21, https://www.azleg.gov/const/4/21.p2.htm |
| AR | 12 consecutive years, both houses together (first elected 2021 or later; 16 total for earlier members) | consecutive | 4 years | special-election partial term not counted | Amend. 73 s. 2, https://50constitutions.org/ar/constitution/section-id-84251 ; proposing resolution https://www.arkleg.state.ar.us/Bills/FTPDocument?path=%2FBills%2F2019R%2FPublic%2FSJR15.pdf |
| CA | 12 years, both houses together | lifetime | none | not addressed | Const. art. IV s. 2(a)(4), https://50constitutions.org/ca/constitution/section-id-62271 |
| CO | Senate 2, House 4 terms | consecutive unless 4 years apart | 4 years | counts if at least half | Const. art. V s. 3, https://50constitutions.org/co/constitution/section-id-67781 |
| FL | 8 consecutive years, each office | consecutive | none stated | years count; resigning does not help | Const. art. VI s. 4(c), http://www.leg.state.fl.us/statutes/index.cfm?submenu=3 |
| LA | 3 consecutive terms, each house | consecutive (more than 2.5 terms in three) | the next term | counts above half | Const. art. III s. 4(E), https://www.legis.la.gov/legis/Law.aspx?d=206419 |
| ME | 4 consecutive terms, each house | consecutive | none stated | not addressed | 21-A M.R.S. s. 553, https://legislature.maine.gov/statutes/21-A/title21-Asec553.html |
| MI | 12 years, both houses together | lifetime | none | count | Const. art. IV s. 54, https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-Article-IV-54 |
| MO | 8 years in a house, 16 in both | lifetime | none | not counted under 1 year (House) or 2 (Senate) | Const. art. III s. 8, https://revisor.mo.gov/main/OneSection.aspx?section=III++++8&constit=y |
| MT | 8 years in any 16, each house | 16-year window | until the window clears | years count | Const. art. IV s. 8, https://archive.legmt.gov/bills/mca/title_0000/article_0040/part_0010/section_0080/0000-0040-0010-0080.html |
| NE | 2 consecutive terms | consecutive | 4 years | counts above half | Const. art. III s. 12, https://nebraskalegislature.gov/laws/articles.php?article=III-12 . Voters rejected a third term on November 3, 2026: https://statecourtreport.org/our-work/analysis-opinion/what-2026-ballot-measure-results-tell-us |
| NV | 12 years, each house | lifetime | none | years count | Const. art. 4 ss. 3 and 4, https://www.leg.state.nv.us/const/nvconst.html |
| ND | 8 years, each house (service from 2023) | lifetime | none | years count | Const. art. XV s. 1, https://ndlegis.gov/constit/a15.pdf |
| OH | House 4, Senate 2 successive terms | consecutive | 4 years | finishing another's term not counted, after a 4-year gap | Const. art. II s. 2, https://codes.ohio.gov/ohio-constitution/section-2.2 |
| OK | 12 years, both houses together | lifetime | none | filling a vacancy not counted | Const. art. V s. 17A, https://www.oklegislature.gov/OKStatutes/CompleteTitles/AllOKConstitutionArticles.rtf |
| SD | 4 consecutive terms or 8 consecutive years, each house | consecutive | none stated | appointed partial term not counted | Const. art. III s. 6, https://sdlegislature.gov/api/Statutes/Constitution/3-6 |

## Governors (37 states)

| State | Rule | Source |
|---|---|---|
| AL | may succeed himself for one additional term | Const. 2022 s. 116, https://50constitutions.org/al/constitution/section-id-58429 |
| AK | two full successive terms, then one full term out | art. III s. 5, https://50constitutions.org/ak/constitution/section-id-44688 |
| AZ | two consecutive terms, one full term out, any part counts | art. 5 s. 1 (1992 version), https://www.azleg.gov/const/5/1.1.htm . The site also lists a version of section 1 without the limit (https://www.azleg.gov/const/5/1.htm, the lieutenant governor amendment) |
| AR | two four-year terms, lifetime | Amend. 73 s. 1, https://50constitutions.org/ar/constitution/section-id-84245 |
| CA | "No Governor may serve more than 2 terms", lifetime | art. V s. 2, https://50constitutions.org/ca/constitution/section-id-62338 |
| CO | two consecutive, consecutive unless 4 years apart; half a term counts | art. IV s. 1(2), https://50constitutions.org/co/constitution/section-id-67713 |
| DE | "shall not be elected a third time", lifetime | art. III s. 5, https://delcode.delaware.gov/constitution/constitution-04.html |
| FL | more than six years in two consecutive terms bars the next term | art. IV s. 5(b), http://www.leg.state.fl.us/statutes/index.cfm?submenu=3 |
| GA | may succeed themselves once, then 4 years out | art. V s. I, https://50constitutions.org/ga/constitution/section-id-78205 |
| HI | two consecutive full terms | art. V s. 1, https://lrb.hawaii.gov/constitution/ |
| IN | eight years in any twelve | art. 5 s. 1, https://50constitutions.org/in/constitution/section-id-65043 |
| KS | two successive terms | art. 1 s. 1, https://sos.ks.gov/publications/kansas-constitution/kansas-constitution-article-1.html |
| KY | 4 years out after a second consecutive term | s. 71, https://apps.legislature.ky.gov/law/constitution/Constitution/ViewConstitution?rsn=79 |
| LA | **lifetime: more than one and one-half terms bars any later election** | art. IV s. 3(B), both versions shown at https://www.legis.la.gov/legis/Law.aspx?d=206439 ; Act 414 https://www.legis.la.gov/legis/ViewDocument.aspx?d=1479667 ; approved: "Louisiana voted more than 55 percent in favor of limiting governors to a lifetime maximum of two terms", State Court Report (Brennan Center), https://statecourtreport.org/our-work/analysis-opinion/what-2026-ballot-measure-results-tell-us , opened again by this thread 2026-12-28. The exact percentage is left out: the results page that gave it shows no text when opened |
| ME | after two consecutive elected terms may not succeed himself | art. V pt. 1 s. 2, https://50constitutions.org/me/constitution/section-id-71723 |
| MD | after two consecutive elected terms, out for the next term | art. II s. 1, https://msa.maryland.gov/msa/mdmanual/43const/html/02art2.html |
| MI | elected no more than two times, lifetime; more than half a term counts | art. V s. 30, https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-Article-V-30 |
| MS | elected no more than twice, lifetime; over 2 years of another's term counts | s. 116, https://www.sos.ms.gov/content/documents/ed_pubs/pubs/Mississippi_Constitution.pdf |
| MO | elected no more than twice, lifetime; over 2 years of another's term counts | art. IV s. 17, https://revisor.mo.gov/main/OneSection.aspx?section=IV++++17&constit=y |
| MT | 8 years in any 16 | art. IV s. 8 (link above) |
| NE | 4 years out after two consecutive terms | art. IV s. 1, https://nebraskalegislature.gov/laws/articles.php?article=IV-1 |
| NV | elected no more than twice, lifetime; over 2 years of another's term counts | art. 5 s. 3 (link above) |
| NJ | after two successive terms, out until the fourth year | art. V s. I par. 5, https://www.njleg.state.nj.us/constitution |
| NM | after two terms, one full term out | art. V s. 1 (1986 amendment), https://50constitutions.org/nm/constitution/section-amendment-id-58688 |
| NC | two consecutive terms | art. III s. 2, https://www.ncleg.gov/Laws/Constitution/Article3 |
| ND | elected no more than twice, lifetime; earlier elections not counted | art. XV s. 2 (link above) |
| OH | two successive terms, 4 years out | art. III s. 2, https://codes.ohio.gov/ohio-constitution/section-3.2 |
| OK | 8 years, "need not be consecutive", lifetime; settles the conflict noted in candidacy.md | art. VI s. 4 (link above) |
| OR | eight years in any twelve | art. V s. 1, https://www.oregonlegislature.gov/bills_laws/Pages/OrConst.aspx |
| PA | may succeed himself for one additional term | art. IV s. 3, https://50constitutions.org/pa/constitution/section-id-129664 |
| RI | two full consecutive terms; under 2 years of a partial term not counted | art. IV s. 1, https://www.rilegislature.gov/riconstitution/Constitution/C04.aspx |
| SC | two successive terms | art. IV s. 3, https://www.scstatehouse.gov/scconstitution/SCConstitution.pdf |
| SD | two consecutive terms | art. IV s. 2, https://sdlegislature.gov/api/Statutes/Constitution/4-2 |
| TN | two terms consecutively, partial terms included | art. III s. 4, https://50constitutions.org/tn/constitution/section-id-87128 |
| VA | may not succeed himself | art. V s. 1, https://law.lis.virginia.gov/constitution/article5/section1/ |
| WV | any part of two consecutive terms, then out for the next term | art. 7 s. 4, https://www.wvlegislature.gov/WVCODE/WV_CON.cfm |
| WY | 8 years in any 16 | W.S. 22-5-103, https://wyoleg.gov/statutes/compress/title22.pdf |

No-limit states (CT, ID, IL, IA, MA, MN, NH, NY, TX, UT, VT, WA, WI): a word search of each constitution on 50C found no governor term limit in force. An older Idaho text with a limit is on the page as superseded. Statutes in these 13 states were not searched.

## Not opened
No state with a limit is without an opened source. These official sites refused or showed no text, so 50C was used: Alaska, Pennsylvania, Tennessee, Georgia, Indiana, New Mexico, California, Maine (governor), Colorado and Alabama. For Arkansas the official resolution opened, and 50C gave the text now in force.
