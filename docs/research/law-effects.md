# What laws do: evidence behind the size and direction of each effect

All pages opened on 2026-12-29 unless marked "search only" (only a search summary was seen).

## Minimum wage (`econ.js`: MWJOB, MWLOSS, MWGAIN; `tests/law-effects-minwage.test.js`)
- Poverty falls when the floor rises: elasticity of the poverty rate -0.22 to -0.46. Dube 2019 (abstract), https://econpapers.repec.org/RePEc:aea:aejapp:v:11:y:2019:i:4:p:268-304
- The number of low-wage jobs is about unchanged over five years after 138 state raises. Cengiz and others 2019 (abstract), https://econpapers.repec.org/RePEc:oup:qjecon:v:134:y:2019:i:3:p:1405-1454.
- A $15 federal floor by 2025: 1.4 million fewer jobs, 900,000 fewer people in poverty (Congressional Budget Office, quoted by FactCheck because cbo.gov refused us), https://www.factcheck.org/?p=197368
- In the game: ordinary raises cost few jobs and lift the two lowest fifths; the cost per dollar grows once the floor nears typical pay.

## State taxes, payments and public jobs (SPMPC, SQZ, SQADJ, PUBADJ; `tests/law-effects-budget.test.js`)
- No stable link between state tax levels and growth across states. Gale, Krupkin and Rueben 2015, https://www.brookings.edu/wp-content/uploads/2016/07/relationshiptaxesgrowthstatelevel_gale_revised.pdf
- State spending supports jobs while it is new: about $50,000 a job (range $25,000 to $125,000). Chodorow-Reich, summarized at https://equitablegrowth.org/what-have-we-learned-about-geographic-cross-sectional-fiscal-multipliers/
- Money given to lower incomes is spent sooner than money given to high incomes (Congressional Budget Office multipliers, search only).
- In the game: a tax or payment moves local demand against the level households are used to, and the push fades. The unemployment effect of public spending fades by half in about 3.5 years.

## General rules on business (REGJOB, REGHARM)
- Rising federal regulation cannot explain the fall in business dynamism. Goldschlag and Tabarrok 2018 (abstract), https://econpapers.repec.org/RePEc:oup:ecpoli:v:33:y:2018:i:93:p:5-44.
- Randomly chosen safety inspections cut injuries 9.4% and injury cost 26%, with no detectable job loss. Levine, Toffel and Johnson 2012 (search only: abstract and press material).
- Work injuries cost $181.4 billion in 2024. National Safety Council, https://injuryfacts.nsc.org/work/costs/work-injury-costs/ (search only).
- An advocacy group finds larger job effects (Pacific Legal Foundation 2026, search only), so the game keeps a small job gain from lighter rules rather than none.
- In the game: a change of rules moves jobs a quarter as much as before, and lighter rules cost working families a little, most at the bottom. The strength of that cost is our judgment inside the injury figures above.

## Renewable and clean power standards (`energy.js`: RECP, RPSAHEAD)
- States have generally met their interim targets; compliance costs average roughly 4% of retail bills, 11 to 12% at the highest. Berkeley Lab, 2024 Status Update, https://eta-publications.lbl.gov/sites/default/files/lbnl_rps_ces_status_report_2024_edition.pdf
- Fixed: the credit that steers builders was counted as outside money, so a mandate lowered bills, and utilities did not build for the target. They now build three years ahead and buy credits for the rest.

## What voters think of a law (`beliefs.js`: VPOLL; `tests/law-voters.test.js`)
Percent [Democrats for, against; Republicans for, against].
| Change | Figures | Source |
|---|---|---|
| Higher minimum wage ($15) | 87, 13; 28, 72 | Pew, April 2021, https://www.pewresearch.org/short-reads/2021/04/22/most-americans-support-a-15-federal-minimum-wage/ |
| More for schools | 72 overall | Pew, April 2019, https://www.pewresearch.org/politics/2019/04/11/little-public-support-for-reductions-in-federal-spending/ |
| More for roads; health care | 64/57; 73/27 | same |
| More for defense | 26, 31; 56, 10 | same |
| More for the poor | about 6 in 10 overall | AP-NORC, January 2025, https://www.pbs.org/newshour/politics/where-u-s-adults-think-the-government-is-spending-too-much-and-too-little-according-to-ap-norc-poll |
| Higher tax on corporations; on income over $400,000 | 81/43; 74/43 | Pew, March 2025, https://www.pewresearch.org/short-reads/2025/03/19/most-americans-continue-to-favor-raising-taxes-on-corporations-higher-income-households/ |
| Broad taxes | "too high": 49 and 60; "too low": 3 overall | Gallup, March 2026, https://news.gallup.com/poll/707951/americans-tax-views-remain-negative.aspx |
| Rules on business | too much: 20 and 68; too little: 40 (D), 23 overall | Gallup, 2017, https://news.gallup.com/poll/220400/americans-views-government-regulations-remain-steady.aspx |
| More for police | 34, 25; 61, 5 | Pew, October 2021, https://www.pewresearch.org/short-reads/2021/10/26/growing-share-of-americans-say-they-want-more-spending-on-police-in-their-area/ |
| Caps on rents | 86; 79 | Ipsos for Redfin, September 2024, https://www.redfin.com/news/?p=78738 |
| Higher tariffs | 7, 93; 71, 28 | Pew, January 2026, https://www.pewresearch.org/politics/2026/02/04/americans-largely-disapprove-of-trumps-tariff-increases/ |
| Immigration level | Republicans: 10 up, 48 down; all: 26 up, 30 down; Democrats 16 down (search only) | Gallup, July 2025, https://www.adn.com/nation-world/2025/07/11/us-views-of-immigration-have-changed-since-trump-took-office-according-to-gallup-polling/ |
| Carbon tax on companies; zero-carbon plants by 2040 | 70; 61 overall | Pew, June 2023, https://www.pewresearch.org/science/2023/06/28/majorities-of-americans-prioritize-renewable-energy-back-steps-to-address-climate-change/ |
| Legal marijuana | 85; 40 | Gallup 2025, https://norml.org/news/2025/11/13/gallup-nearly-two-thirds-of-adults-favor-legalizing-marijuana-but-support-dips-among-republicans/ |
| Ending mandatory drug terms; treatment first | 63, 32; 67, 26 overall | Pew 2014, https://cbsnews.com/news/in-drug-war-americans-support-treatment-not-prosecution |

Simplifications, on purpose:
- Where a poll gives no party split, both parties get the overall figure. Where it gives only "for", the rest count as against.
- Pew says no more than about a quarter would cut any program, so 25 stands for "against" more spending. The poll's real figures are lower for popular programs.
- Two figures are our estimates to fit the published totals: Democrats who want more immigration (41) and Republicans who want more business rules (6).
- The game's $200,000 and up counts as "high income" (the poll asked about $400,000). Approval of legal marijuana stands in for ending arrests, and the question about corporate carbon taxes for the power-plant carbon price.
- A law no poll covers, such as state-built homes, leaves voters neutral; the player still gets a little credit for getting something done.
- Voters are the district for a member, the state for a governor and the nation for a President, split by party lean. Independents are not separate.
- How many approval points a reaction is worth (from -2 to +5) is a game choice, set so an ordinary popular law gives about what every law gave before (+3).

## Teacher pay (`parser.js`: TEACHPER, TEACHPAY, TEACHSH; `tests/law-wording.test.js`)
3,231,992 public school teachers and an average salary of $74,495 in 2024-25; states provide 48.0% of school money in 2025-26. National Education Association, August 2026, https://www.nea.org/sites/default/files/2026-08/2026-rankings-and-estimates-report-august-update.pdf . Every state uses the national ratio, pay and share.
