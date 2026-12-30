# How many members sit on a committee

**Fault found 2026-12-30, by playing:** every committee held a third of its chamber: 145 members in the U.S. House, 34 in the Senate, 134 in the New Hampshire House. Real committees are far smaller.

## Sources opened 2026-12-30
- U.S. House, 119th Congress: Congressional Research Service, *House Committee Party Ratios*, R40478, April 29, 2025, https://www.everycrsreport.com/reports/R40478.html
- U.S. Senate, 119th Congress: Congressional Research Service, *Senate Committee Party Ratios*, RL34752, April 29, 2025, https://www.everycrsreport.com/reports/RL34752.html
- Michigan House (110 members), Rules revised February 25, 2026: https://www.legislature.mi.gov/documents/publications/rules/house_rules.pdf
- Michigan Senate (38), Rule 2.103: https://www.legislature.mi.gov/documents/publications/rules/senate_rules.pdf
- New York Assembly (150), Rule IV: https://nyassembly.gov/Rules/?sec=r4
- Texas Senate (31), S.R. 2, 89th Legislature: https://capitol.texas.gov/tlodocs/89R/billtext/html/SR00002F.htm
- Texas House (150), H.R. 4, 89th Legislature: https://capitol.texas.gov/tlodocs/89R/billtext/html/HR00004F.htm
- Louisiana House, a cap of eighteen members besides the chair: https://legis.la.gov/Legis/LawPrint.aspx?d=113336

## Congress: the real numbers
| Game committee | House | Senate |
|---|---|---|
| Finance | Ways and Means 45 | Finance 27 |
| Labor | Education and Workforce 37 | Agriculture 23 |
| Education | Appropriations 63 | Appropriations 29 |
| Health | Energy and Commerce 54 | Health, Education, Labor, and Pensions 23 |
| Infrastructure | Transportation and Infrastructure 67 | Environment and Public Works 19 |
| Housing | Financial Services 54 | Banking 24 |

## States: one line fitted to four chambers
| Chamber | Members | Real committees on these subjects | Game: finance / others |
|---|---|---|---|
| Texas Senate | 31 | finance 15, education 11, health 9, transportation 9 | 11 / 8 |
| Michigan Senate | 38 | appropriations 18, finance 8, housing 11, health 10, transportation 10, education 7 | 12 / 9 |
| Michigan House | 110 | appropriations 29, finance 15, health 17, transportation 17, education 11 | 22 / 16 |
| New York Assembly | 150 | ways and means 35, education 31, housing 28, health 26, transportation 26, social services 18 | 28 / 20 |

Rule: 5 members plus one for every ten in the chamber, at most 26; finance has two fifths more (`cmSize`, congress.js).

The larger party holds its share of the chamber and always at least one seat more than half (`cmMaj`). Before, a narrow majority could end with a tied committee, and a tie stops a bill.

## Simplifications, on purpose
- One rule serves all states. Texas House committees (9 to 15) are smaller than the rule gives, New York's larger.
- In the 119th House the majority holds more than its share on some committees (Ways and Means 58% with 51% of the House). The game keeps the plain share; the figures above are sizes only.
- Congress keeps its 119th sizes in later years; real sizes change a little with each Congress.
- The game has six committees, so in Congress and in large state houses many members are on none of them. They sit on committees the game does not show. The player always has a seat.
- Whoever leads a committee stays on it when committees are formed again, so a smaller committee does not unseat its chair.
- A running career changes to the new sizes the next time its committees are formed.

## Measured
Eight idle careers of four years, old against new: 73 laws before, 72 after; bills still in committee at the end 99 before, 93 after.

## Careers saved in an older build (checked 2026-12-30)
A save made at 8336f99be opens with exactly the same committees, members and chairs. The real sizes arrive the next time a chamber is organized, when newly elected members take their seats. Six careers played over that moment: of 120 chairs whose holder was still serving, 102 kept the same chair in the new build and 84 in the old one, because a sitting chair now has a claim to a seat on the committee.
