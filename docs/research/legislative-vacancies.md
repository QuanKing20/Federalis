# Who fills a seat in a state legislature that empties early

Read 2026-12-30 and 2026-12-31. The game's list is `SEATV` in `desktop-preview/src/stories.js`; `tests/vacant-seat-1231.test.js` fails when it stops matching this page.

**Special election (25 states):** AL AR CA CT DE FL GA IA KY LA ME MA MI MN MS MO NH NY OK PA RI SC TX VA WI.
Source for the full list: Ballotpedia's count, quoted at https://capitolfax.com/2020/02/18/just-four-states-let-party-officials-fill-legislative-vacancies (opened 2026-12-31). The constitutions of AL AR CA DE FL IA KY LA ME MI MN MO MS NH OK PA RI TX WI say so themselves (https://50constitutions.org/<st>/constitution). For CT GA MA NY SC VA only the list was read.

**States using appointment in at least some cases**

| State | Rule | Read |
|---|---|---|
| AK | governor, same party, confirmed by that party's members of the chamber | AS 15.40.320-330 |
| AZ | county supervisors, from three named by the party's precinct committeemen | A.R.S. 41-1202 |
| CO | initial vacancy committee appointment, sometimes followed by a party election | Colorado Revised Statutes 1-12-203(1.5) |
| HI | governor, from the party's list of three | HRS 17-4, state House, opened 2026-12-31 |
| ID | governor, from the district committee's list of three | Idaho Code 59-904A |
| IL | appointment, same party, by the party's district committee | constitution, art. IV sec. 2(d); who decides: the list above |
| IN | party caucus for a party member, special election for an independent | IC 3-13-5-0.1, see below |
| KS | party's district convention elects, governor appoints | K.S.A. 25-3902 |
| MD | governor, from the party's central committee, same party | constitution, art. III sec. 13 |
| MT | county commissioners, from the party committee's list | MCA 5-2-402 |
| NE | governor, "a suitable person" | Neb. Rev. Stat. 32-566 |
| NV | county commissioners, same party | NRS 218A.260 |
| NJ | party's county committee, until the next general election | constitution, art. IV sec. 4 |
| NM | county commissioners; the governor when a district has several counties | constitution, art. IV sec. 4 |
| NC | governor must appoint the party committee's choice within seven days | G.S. 163-11 |
| ND | party's district committee | N.D.C.C. 44-02-03.1 |
| OH | members of the chamber of the same party | constitution, art. II sec. 11 |
| OR | county commissioners, from three to five named by the party | ORS 171.051, 171.060 |
| SD | governor | constitution, art. III sec. 10 |
| TN | special election when twelve months or more are left, otherwise the county legislative body | constitution, art. II sec. 15 |
| UT | governor must appoint the person the party names | Utah Code 20A-1-503 |
| VT | governor; may ask the party for names, not bound by them | 17 V.S.A. 2623 |
| WA | county commissioners or council, from three named by the party, same party | constitution, art. II sec. 15 |
| WV | governor, from the party committee's list of three | W. Va. Code 3-10-5 |
| WY | county commissioners, from three named by the party's precinct committeemen and women | W.S. 22-18-111 |

## Simplifications
- An appointment takes one quarter. The laws allow days to two months.
- Elections that follow some appointments early (New Jersey, Washington, Nebraska, Wyoming) are left to the regular calendar.
- New Mexico: the seat goes to the party the district leans to, because the game has no county commissions. Several-county districts are treated the same. Tennessee's county body is treated this way too.
- Nebraska and South Dakota: the governor is taken to pick from their own party. No law says so.
- Vermont: the governor is taken to follow the custom of keeping the seat with its party. The law does not bind them.
- The player may be appointed to any district in the state, as in the game's special elections. Real laws ask for residence in the district.
- A vacancy that would only be filled as the whole chamber is voted on is not offered: the regular election fills it.
- While a campaign of the player's is running, no such vacancy is offered: the game follows one race at a time.
- The chance of being chosen rests on work for the party and on colleagues' support. That is a judgement; no source gives rates.

### Indiana and Tennessee correction, checked 2026-12-31 UTC
[National Conference of State Legislatures, Filling Legislative Vacancies](https://www.ncsl.org/elections-and-campaigns/filling-legislative-vacancies) lists 25 special-election states, 22 appointment states and three with mixed rules in its overview. Its detailed appointment list includes Colorado. The game models the initial committee appointment there. It omits the later party election required in some cases. Indiana uses a party appointment for a party seat and a special election for an independent seat. See also [Indiana Code 3-13-5-0.1](https://codes.findlaw.com/in/title-3-elections/in-code-sect-3-13-5-0-1/). The game uses the member's current independent status as a proxy for status at election. It has no separate minor-party committee procedure. The existing two-quarter election cutoff approximates election timing and does not model the 74-day cutoff exactly. Tennessee's split at twelve months is unchanged. Tested in tests/vacant-seat-1231.test.js.

## Additional sources opened 2026-12-31 UTC

- [AK](https://law.justia.com/codes/alaska/title-15/chapter-40/article-3/section-15-40-320/)
- [AK additional provision](https://law.justia.com/codes/alaska/title-15/chapter-40/article-3/section-15-40-330/)
- [AZ](https://www.azleg.gov/viewdocument/?docName=https%3A%2F%2Fwww.azleg.gov%2Fars%2F41%2F01202.htm)
- [CO](https://olls.info/crs/crs2026-title-01.htm)
- [HI](https://data.capitol.hawaii.gov/hrscurrent/Vol01_Ch0001-0042F/HRS0017/HRS_0017-0004.htm)
- [ID](https://legislature.idaho.gov/statutesrules/idstat/title59/t59ch9/sect59-904a/)
- [IL](https://codes.findlaw.com/il/chapter-10-elections/il-st-sect-10-5-25-6/)
- [IN](https://codes.findlaw.com/in/title-3-elections/in-code-sect-3-13-5-0-1/)
- [KS](https://kslegislature.gov/b2025_26/laws/025_000_0000_chapter/025_039_0000_article/025_039_0003_section/025_039_0003_k)
- [MD](https://msa.maryland.gov/msa/mdmanual/43const/html/03art3.html)
- [MT](https://mca.legmt.gov/bills/mca/title_0050/chapter_0020/part_0040/section_0020/0050-0020-0040-0020.html)
- [NC](https://ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_163/GS_163-11.html)
- [ND](https://ndlegis.gov/cencode/t44c02.pdf#page=2)
- [NE](https://nebraskalegislature.gov/laws/statutes.php?print=true&statute=32-566)
- [NJ](https://www.njleg.state.nj.us/constitution)
- [NM](https://law.justia.com/constitution/new-mexico/article-iv/section-4/)
- [NV](https://codes.findlaw.com/nv/title-17-state-legislative-department/nv-rev-st-218a-260/)
- [OH](https://codes.ohio.gov/ohio-constitution/section-2.11)
- [OR](https://oregon.public.law/statutes/ors_171.060)
- [OR additional provision](https://law.justia.com/codes/oregon/volume-05/chapter-171/section-171-051/)
- [SD](https://law.justia.com/constitution/south-dakota/article-3/section-10/)
- [TN](https://www.ncsl.org/elections-and-campaigns/filling-legislative-vacancies)
- [UT](https://law.justia.com/codes/utah/title-20a/chapter-1/part-5/section-503/)
- [VT](https://legislature.vermont.gov/statutes/section/17/053/02623)
- [WA](https://lawfilesext.leg.wa.gov/Law/Constitution/Articles/Article%20%202/Article%20%202.15.htm)
- [WV](https://code.wvlegislature.gov/3-10-5/)
- [WY](https://law.justia.com/codes/wyoming/title-22/chapter-18/section-22-18-111/)
