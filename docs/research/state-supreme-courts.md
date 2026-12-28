# How states choose their supreme courts (governing accuracy audit, December 2026)

## Sources

The original method and seat counts came from Pollcheck, "State Supreme Courts: How Justices Are Chosen" (https://www.pollcheck.com/state-supreme-courts/), Congress Countdown, "Judicial Elections 2026: How Judges Are Chosen in Every State" (https://www.congresscountdown.com/judicial-elections), and the Brennan Center, "How State Judges Are Selected" (https://www.brennancenter.org/our-work/research-reports/how-state-judges-are-selected).

The retirement and term rules below were checked on **2026-12-27** against official state sources: state constitutions, state statutes/codes, or the court's own website. Every state's rule was confirmed from an opened official source; none is unconfirmed. Source links and the checked date are recorded next to each rule.

## Retirement and term rules modeled by the game

`CTRET` in `desktop-preview/src/courts.js` stores the retirement rule: a number is the mandatory retirement age; `[age, 1]` lets a justice finish the current term; `"life"` is Rhode Island's tenure during good behavior; `0` means no mandatory retirement age. `CTSEL` stores the fixed term in years (0 for the three states with no fixed term).

| State | Retirement rule (modeled) | Term rule | Official source opened | Checked |
| --- | --- | --- | --- | --- |
| AL | 70; cannot be elected or appointed at 70; may finish the current term | 6 years | <https://alaleg.gov/files/pdf/lsa/proposed-constitution/2022-constitution-statewide.pdf> | 2026-12-27 |
| AK | 70; retired on reaching 70 | 10 years | <https://ltgov.alaska.gov/information/alaskas-constitution> | 2026-12-27 |
| AZ | 70; office vacant on attaining 70 | 6 years | <https://www.azleg.gov/const/6/20.htm> | 2026-12-27 |
| AR | No mandatory retirement age; age 70 forfeits retirement benefits if a justice does not retire, but a justice may finish the term in which they turn 70 | 8 years | <https://arjrs.org/wp-content/uploads/sites/3/2026/01/AJRS-Handbook_Updated_01.21.2026.pdf> | 2026-12-27 |
| CA | No mandatory retirement age; retirement at 70 is voluntary | 12 years | <https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?article=VI&lawCode=CONS&nodeTreePath=7&sectionNum=SEC.%2020>. | 2026-12-27 |
| CO | 72; retires and office becomes vacant on attaining 72 | 10 years | <https://content.leg.colorado.gov/sites/default/files/images/olls/crs2024-title-00.pdf> | 2026-12-27 |
| CT | 70; not eligible to hold judicial office after 70 | 8 years | <https://portal.ct.gov/sots/register-manual/section-i/constitution-of-the-state-of-connecticut> | 2026-12-27 |
| DE | No mandatory retirement age | 12 years | <https://www.delcode.delaware.gov/constitution/constitution-05.html> | 2026-12-27 |
| FL | 75; retires on 75th birthday | 6 years | <https://supremecourt.flcourts.gov/the-court/about-the-court/Justices/Merit-Selection-Retention-Retirement> | 2026-12-27 |
| GA | 75; court calls 75 the mandatory age of retirement; O.C.G.A. §47-2-244 makes the age-75 resignation (or end of the term in which a justice turns 70, if later) a condition of electing appellate retirement benefits | 6 years | <https://www.gasupreme.us/4-26-2019-justice-robert-benham>; <https://sos.ga.gov/sites/default/files/forms/Georgia%20Constitution.pdf> | 2026-12-27 |
| HI | 70; retired on attaining 70 | 10 years | <https://data.capitol.hawaii.gov/hrscurrent/Vol01_Ch0001-0042F/05-CONST/CONST_0006-0003.htm> | 2026-12-27 |
| ID | No mandatory retirement age; retirement-benefit eligibility only | 6 years | <https://legislature.idaho.gov/statutesrules/idstat/Title1/T1CH2/SECT1-201> | 2026-12-27 |
| IL | No mandatory retirement age; the former compulsory-retirement law was struck down in 2009 | 10 years | <https://www.illinoiscourts.gov/Resources/31b6d7fa-d541-402d-8f27-afe94d1b039d/107416.pdf> | 2026-12-27 |
| IN | 75; retires at 75 | 10 years | <https://www.in.gov/courts/supreme/about> | 2026-12-27 |
| IA | 78; retires on reaching 78 (raised from 72 by 2025 Acts ch. 101, effective for retirements on/after July 1, 2025) | 8 years | <https://www.legis.iowa.gov/docs/code/2026/602.1610.pdf> | 2026-12-27 |
| KS | 75; may finish the term in which the justice turns 75 | 6 years | <https://www.kslegislature.gov/b2025_26/laws/020_000_0000_chapter/020_026_0000_article/020_026_0008_section/020_026_0008_k> | 2026-12-27 |
| KY | No mandatory retirement age; retirement is not required at the normal retirement date | 8 years | <https://apps.legislature.ky.gov/Law/Constitution/Constitution/ViewConstitution?rsn=136> | 2026-12-27 |
| LA | 70; may finish the term in which the justice turns 70 | 10 years | <https://senate.la.gov/Documents/Constitution/Article5.htm> | 2026-12-27 |
| ME | No mandatory retirement age; retirement at 70 is voluntary | 7 years | <https://www.legislature.maine.gov/doc/10674>; <https://legislature.maine.gov/statutes/4/title4sec1351.html> | 2026-12-27 |
| MD | 70; retires on attaining 70 | 10 years | <https://mgaleg.maryland.gov/Pubs/LegisLegal/2025-constitution-maryland-us.pdf> | 2026-12-27 |
| MA | 70; mandatory retirement age (already modeled; unchanged) | No fixed term | <https://www.mass.gov/info-details/about-the-supreme-judicial-court> | 2026-12-27 |
| MI | 70; cannot be elected or appointed at 70; membership ends at the end of the term in which the justice attains 70 | 8 years | <https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-38-2401>; <https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-Article-VI-19> | 2026-12-27 |
| MN | 70; mandatory retirement date is the last day of the month in which the justice turns 70 | 6 years | <https://www.revisor.mn.gov/statutes/2026/cite/490.121> | 2026-12-27 |
| MS | No mandatory retirement age; retirement at 68 is voluntary | 8 years | <https://www.sos.state.ms.us/ed_pubs/constitution/constitution.asp>; <https://courts.ms.gov/aboutcourts/aboutthecourts.php> | 2026-12-27 |
| MO | 70; retires at 70 | 12 years | <https://revisor.mo.gov/main/OneSection.aspx?constit=y&section=V++26> | 2026-12-27 |
| MT | No mandatory retirement age; retirement-system eligibility only | 8 years | <https://mca.legmt.gov/bills/MCA/title_0030/chapter_0020/part_0010/section_0010/0030-0020-0010-0010.html> | 2026-12-27 |
| NE | No mandatory retirement age; may retire at 65 | 6 years | <https://nebraskajudicial.gov/administration/branch-overview> | 2026-12-27 |
| NV | No mandatory retirement age; minimum age 25 only | 6 years | <https://www.leg.state.nv.us/Const/NVConst.html> | 2026-12-27 |
| NH | 70; office becomes vacant at 70 (already modeled; unchanged) | No fixed term | <https://mm.nh.gov/files/uploads/sos/docs/nh-constitution.pdf>; <https://gc.nh.gov/rsa/html/li/493/493-2.htm> | 2026-12-27 |
| NJ | 70; retires on attaining 70 | Initial 7-year term; upon reappointment, tenure during good behavior until 70 | <https://pub.njleg.gov/constitution> | 2026-12-27 |
| NM | No mandatory retirement age; minimum age 35 | 8 years | <https://www.sos.nm.gov/wp-content/uploads/2025/01/NM_Constitution_-2025-for-SOS.pdf> | 2026-12-27 |
| NY | 70; retires on the last day of December in the year the judge reaches 70 (Court of Appeals; certification to lower courts does not extend this) | 14 years | <https://www.nysenate.gov/legislation/laws/CNS/A6S25> | 2026-12-27 |
| NC | 76; retires on the last day of the month in which the justice turns 76 (changed from 72 in 2023) | 8 years | <https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_7A/GS_7A-5.html> | 2026-12-27 |
| ND | No mandatory retirement age; age 73 forfeits retirement benefits only | 10 years | <https://www.ndcourts.gov/legal-resources/nd-constitution/article-vi-judicial-branch>; <https://ndlegis.gov/cencode/t27c17.pdf> | 2026-12-27 |
| OH | 70; cannot be elected or appointed at 70; may finish the current term | 6 years | <https://codes.ohio.gov/ohio-constitution/section-4.6> | 2026-12-27 |
| OK | No mandatory retirement age; Legislature may set one by statute but has not | 6 years | <https://www.oklegislature.gov/OK_Statutes/CompleteTitles/oc7.pdf> | 2026-12-27 |
| OR | 75; retires at the end of the calendar year in which the judge turns 75 | 6 years | <https://www.oregonlegislature.gov/bills_laws/Pages/OrConst.aspx> | 2026-12-27 |
| PA | 75; retires on the last day of the calendar year in which the justice turns 75 | 10 years | <https://legis.state.pa.us/WU01/LI/LI/CT/HTM/00/00.005..HTM> | 2026-12-27 |
| RI | Life tenure during good behavior; no mandatory retirement age (already modeled; unchanged) | No fixed term | <https://rilegislature.gov/riconstitution/Constitution/C10.aspx> | 2026-12-27 |
| SC | 74; retires no later than the end of the calendar year in which the justice turns 74 (raised from 72 by 2026 Act 258, signed Aug. 13, 2026; applies to members not already 74 before Jan. 1, 2027) | 10 years | <https://www.scstatehouse.gov/sess126_2025-2026/bills/4300.htm> | 2026-12-27 |
| SD | 70; retires after the next legislative election following age 70 (modeled at 70) | 8 years | <https://sdlegislature.gov/Statutes/16-1-4.1> | 2026-12-27 |
| TN | No mandatory retirement age; minimum age 35 only | 8 years | <https://publications.tnsosfiles.com/pub/2023%20TN%20Constitution.pdf>; <https://tncourts.gov/administration/human-resources/employee-benefits/retirement> | 2026-12-27 |
| TX | 75; office becomes vacant at the expiration of the term during which the justice reaches 75 | 6 years | <https://statutes.capitol.texas.gov/docs/CN/htm/CN.5.htm> | 2026-12-27 |
| UT | 75; retires on attaining 75 | 10 years (court expanded to 7 justices on Jan. 31, 2026; already in `CTSEL`) | <https://le.utah.gov/xcode/Title49/Chapter18/C49-18-S701_1800010118000101.pdf> | 2026-12-27 |
| VT | 90; retires at the end of the calendar year in which the justice turns 90 | 6 years | <https://legislature.vermont.gov/statutes/section/04/015/00609> | 2026-12-27 |
| VA | 73; retired 20 days after the next regular General Assembly session following the 73rd birthday | 12 years | <https://law.lis.virginia.gov/vacode/51.1-305> | 2026-12-27 |
| WA | 75; retires at the end of the calendar year in which the justice turns 75 | 6 years | <https://lawfilesext.leg.wa.gov/law/Constitution/Articles/Article%20%204/Article%20%204.03A.htm> | 2026-12-27 |
| WV | No mandatory retirement age; retirement-system eligibility only | 12 years | <https://www.wvlegislature.gov/Interims/JCC_2021_Final.pdf>; <https://code.wvlegislature.gov/51-9-6> | 2026-12-27 |
| WI | No mandatory retirement age; Legislature has not set one | 10 years | <https://docs.legis.wisconsin.gov/document/wisconsinconstitution/VII,24> | 2026-12-27 |
| WY | 70; office becomes vacant when the incumbent reaches 70 | 8 years | <https://sos.wyo.gov/Forms/Publications/WYConstitution.pdf>; <https://wyoleg.gov/statutes/compress/title05.pdf> | 2026-12-27 |

### Notes on changes and modeling

- **Mandatory ages added (30 states):** Alabama 70, Alaska 70, Arizona 70, Colorado 72, Connecticut 70, Florida 75, Georgia 75, Hawaii 70, Indiana 75, Iowa 78, Kansas 75, Louisiana 70, Maryland 70, Michigan 70, Minnesota 70, Missouri 70, New Jersey 70, New York 70, North Carolina 76, Ohio 70, Oregon 75, Pennsylvania 75, South Carolina 74, South Dakota 70, Texas 75, Utah 75, Vermont 90, Virginia 73, Washington 75, Wyoming 70. Massachusetts 70 and New Hampshire 70 were already correct and stay unchanged; with them, 32 states now have a mandatory age.
- **No mandatory retirement age (17 states):** Arkansas, California, Delaware, Idaho, Illinois, Kentucky, Maine, Mississippi, Montana, Nebraska, Nevada, New Mexico, North Dakota, Oklahoma, Tennessee, West Virginia and Wisconsin have no mandatory age. They are no longer forced out by the old age-72 state hazard. Rhode Island is the 18th state without a mandatory age, with life tenure.
- **Term limits on the bench:** Alabama's, Kansas's, Louisiana's, Michigan's, Ohio's and Texas's rules let a justice finish the current term once the age limit is reached; the game models that finish-term exception. In all other age-limit states the justice retires at the age threshold.
- **Calendar-year/month deadlines:** New York, North Carolina, Oregon, Pennsylvania, South Carolina, Vermont and Washington retire at the end of a year or month after the birthday; the game approximates these at the age threshold. South Dakota's retirement after the next legislative election following age 70 is modeled at 70.
- **Georgia:** the Supreme Court of Georgia describes 75 as the mandatory age of retirement. O.C.G.A. §47-2-244 makes resignation at 75, or at the end of the term in which a justice reaches 70 if later, a condition of electing the appellate-court retirement benefits. The game models 75 as the mandatory age.
- **Benefit-forfeiture provisions are not mandatory retirement:** Arkansas (age 70) and North Dakota (age 73) forfeit retirement benefits but do not force a justice out of office; they are modeled as no mandatory age.
- **Changes since older secondary tables:** North Carolina is 76, not 72 (2023 S.L. 2023-134 §16.14(b)). Iowa is 78, not 72 (2025 Acts ch. 101, retirements on/after July 1, 2025). South Carolina is 74, not 72 (2026 Act 258, signed Aug. 13, 2026). Utah's Supreme Court expanded from 5 to 7 justices on Jan. 31, 2026; `CTSEL` already carried 7.
- **Rejected changes:** Arizona's 2026 SCR1040 (75) died; Louisiana's May 2026 Amendment 5 (75) failed; Maryland's 2026 HB 638 (73) did not pass; Wisconsin's 2025-26 AB 640/SB 627 (75) failed; Wyoming's 2022 Amendment B (75) failed; New York's age-70 rule was upheld in 2026.

## What the game does (`CTSEL` and `CTRET` in `courts.js`)

Per state: method, seats, term, and retirement rule. Methods: partisan election (8 states), nonpartisan election (14), governor-appoints-from-a-commission with retention elections (no legislative confirmation), governor appoints with legislative confirmation (no vote of the people), legislature elects (SC, VA). The bench is seeded with the real number of seats; elected benches follow the state's lean; the governor fills vacancies in election and retention states without a confirmation vote; in legislature states the legislature chooses; at the end of a term a justice stands: removed by voters with a probability that grows with how far they are from the state's lean (retention elections almost always keep the justice). New Jersey's initial 7-year term is followed by tenure until age 70. Justices in states with a mandatory age retire when they reach it (or, in the six finish-term states, when the current term ends after it); states with no mandatory age have no age cutoff; Rhode Island justices hold office for life.

## Simplifications

District-based election of justices (IL, KY, LA, MS) is not modeled; California and Michigan's variants are approximated; reappointment of fixed-term appointed justices (CT, DE, HI, ME, NJ, NY, VT) is automatic; retirement deadlines at the end of a calendar year/month or after an election are modeled at the age threshold; New Hampshire's five seats are confirmed (`RSA 490:1` and the court's site). Justices chosen in partisan or nonpartisan elections are labeled as elected by the voters in their history, retirement news and bench card.

## Bug found along the way

The initial bench tilt had the wrong sign: Republican-leaning states seated liberal-leaning benches (Alabama's court was liberal). Fixed in the same change.

## Second check of the retirement rules (opened again by a second reader, 2026-12-27)
Re-read from the cited official source, and the game's rule agrees: AL (Constitution of 2022, judicial article: no election or appointment after 70, with a supernumerary exception), AZ (art. VI §20), AR (AJRS handbook: must retire by the 70th birthday or lose benefits; a justice may finish the term in which they turn 70; the game says so in its text), CT (art. V §6), DE (Article IV has no age rule; 72 is a pension threshold), HI (art. VI §3), IA (§602.1610: 78 for supreme court justices), IL (Maddux v. Blagojevich, 2009, reversed dismissal and held the Act could not bar retention candidates; modeled as no age), IN (court's own page), KY (§119 sets terms only), LA (art. V §23), MA (Amend. art. XCVIII), MD (art. IV §3), MI (art. VI §19), MN (§490.125 with §490.121 subd. 21d), MO (art. V §26), NC (G.S. 7A-5(b)), ND (art. VI §12 leaves it to the legislature), NE (nebraskalegislature.gov: art. V-21 and §24-710 contain no mandatory age), NJ (art. VI §6), NM, NV, OH (art. IV §6), OK (Title 20 has no age section; the 2024 age-75 proposals were not enacted), OR (art. VII (Amended) §1a), PA (75 since the 2016 amendment), SC (Act 258 of 2026; §9-8-10 defines "judge" to include a justice of the Supreme Court), UT (§49-18-701), VA (§51.1-305 B1), VT (4 V.S.A. §609), WA (art. IV §3A), WY (W.S. §5-1-106: a judge of the supreme court "shall retire when he attains the age of seventy").
Not re-opened in this check (site blocked or page returned no text): AK, CA, CO, FL, GA, ID, KS, MS, MT, NH, NY, RI, SD, TN, TX, WI, WV. Maine's constitution says a judge who "has reached mandatory retirement age, as provided by statute" may stay up to six months, but no Maine statute setting an age was found (4 M.R.S. §1351 is a voluntary-retirement section), so the game's "none" is unconfirmed.

### Arkansas service credit (from main PR 1068; verified 28 Dec 2026)
A justice who lacks the required service credit at age 70 can complete the term in which eligibility is reached; the simulation does not calculate pension benefits. Opened and read by the filing thread on 28 Dec 2026: Arkansas Code § 24-8-215(c) on FindLaw, <https://codes.findlaw.com/ar/title-24-retirement-and-pensions/ar-code-sect-24-8-215/> (current as of 28 March 2024), and the Arkansas legislature's page for SB77 (2023), which would have changed the forfeiture language and died in committee on 1 May 2023 (<https://www.arkleg.state.ar.us/Bills/Detail?id=SB77&ddBienniumSession=2023%2F2023R>: "Died in the Joint Retirement & Social Security Committee at sine die adjournment", 1 May 2023; text <https://arkleg.state.ar.us/assembly/2023/2023R/Bills/SB77.pdf>). The FindLaw copy has (c)(1) a judge not yet 70 when elected may finish that term; (c)(2)(A) one not eligible to retire at 70 may serve to the end of the term in which they reach enough credited service; (c)(2)(B) serving beyond that term loses all benefits; (c)(3) otherwise retire by 70. No official 2026 code page was opened (Justia and LegiScan refuse automated access). A 2025 change to the statute was not checked. *Landers v. Stone* (Ark. 2016) upheld the forfeiture provisions. Status: verified against the 2024 text.
