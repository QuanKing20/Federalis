# Life stories that add up: ages, schooling, jobs and first wins

Why: in the build of 2026-12-28 a State House member aged 29 had eight years in office and, before that, a working life as a pharmacist. Of about 935 State House members in six new careers, 144 (15%) had first won office before 25, some as lawyers, principals or pharmacists. Code: `desktop-preview/src/life.js`; biography lines: `living.js`. Tests: `tests/life-stories.test.js`.

## Sources (opened 2026-12-28)

- Minimum ages for state legislators: The Book of the States 2023, table 3.5, https://bookofthestates.org/tables/2023-3-5 (all 50 states read from the page itself). Two entries differ from the state constitutions and follow the constitutions instead:
  - Minnesota, 21 for both chambers (the table says 18 for the House): Minnesota Constitution, article VII, section 6, https://www.revisor.mn.gov/constitution/
  - South Carolina, 25 for the Senate (the table says 21): South Carolina Constitution, article III, section 7, https://www.scstatehouse.gov/scconstitution/A03.pdf
  - Not settled: the NCSL table (https://www.ncsl.org/elections-and-campaigns/eligibility-requirements-to-run-for-the-state-legislature) refused the request, so the other 48 states rest on one source.
- Schooling and experience a job asks for: U.S. Bureau of Labor Statistics, "Education and training assignments by detailed occupation", https://www.bls.gov/emp/tables/education-and-training-by-occupation.htm. Lawyers and pharmacists: doctoral or professional degree. Nurse practitioners: master's. School administrators: master's and five years or more of experience. Health services managers, loan officers: bachelor's and under five years. Teachers, social workers, accountants: bachelor's. Farm managers: high school and five years or more. Real estate brokers: high school and under five years. Electricians: high school and an apprenticeship. Firefighters: postsecondary award and long training on the job.
- Pharmacists: a Pharm.D. usually takes four years after at least two of college, or six straight from high school, https://www.bls.gov/ooh/healthcare/pharmacists.htm
- Retirement of firefighters at any age after 25 years of service: https://www.opm.gov/retirement-center/fers-information/types-of-retirement/ (the federal rule)

## Rules in the game

- `LEGAGE` holds the state minimums. A member made for a chamber first took office no younger than the state asks, and never below 21 (see the last section but one).
- `LFJ` holds, for each job, the youngest age somebody can have it: 18 at the end of high school, 22 with a bachelor's, 24 with a master's or a Pharm.D., 25 with a law degree, plus the experience above.
- Everybody made from now on has had the job at least three years before the first win. If they are up to four years short they are made older; a newcomer who would have to age more keeps the age and gets a job that fits it.
- Nobody is "retired" from a job unless old enough at the first win: 52 for a teacher (22 plus 30 years), 45 for a firefighter (20 plus 25). Otherwise "former teacher".
- A biography line that takes years for granted ("a working life", "for six years") is only used for somebody who had those years.
- The year of the first win is stored when a person is made (`m.fw`). It used to move back by a year in every fourth quarter.

## Careers saved before this

No age, face or stored job changes. Only wording changes: somebody who won office before they could have held the job is shown as what they were then ("former pharmacy student"), and the lines about the working years are left out.

## Simplifications

- College starts at 18 and is never interrupted; part-time study, second careers and people who finish early are left out, so that a printed age never raises a question.
- The jobs without a set path (owner, organizer, radio host, homebuilder) use 20 to 22, a judgment and not a sourced figure. So do 30 years for a teacher's career, 48 for a general and the three years in the job.
- The state minimums shape the people the game makes. The player's own minimum is the state's too; a career begun before 2026-12-28 keeps 21 and 25 where the law asks for more (docs/research/candidacy.md).

## With the state minimum ages (2026-12-29)

- The table of state ages is `LEGAGE` in campaign.js (sources in candidacy.md). This file's own copy is gone; `lifeMin` reads `legAge`.
- Simplification: some states allow members at 18, but nobody made by the game first wins before 21, because every earlier job needs three years behind it (from 18). Real members of 18 to 20 exist and are rare. The player may run at the state's own age.

## Senior posts: department heads, nominees and judges (sources opened 2026-12-29)

Why: heads and nominees get their earlier job from lists of their own, and none of those jobs had an age. A head of 40 "was a university president" before entering government at 37; a court nominee entered at 31 as a state supreme court justice.

Sources:
- Schooling and experience, U.S. Bureau of Labor Statistics, https://www.bls.gov/emp/tables/education-and-training-by-occupation.htm: chief executives, general managers and financial managers, bachelor's and five years or more; school administrators, master's and five years or more; college administrators, master's and under five; health services managers, bachelor's and under five; lawyers, a law degree and none; judges, a law degree and five years or more; law and health professors, a doctoral or professional degree and under five; economists and political scientists, master's and none; construction managers, bachelor's and none; property managers, under five years.
- "Provosts and deans often must have a Ph.D.", https://www.bls.gov/ooh/management/postsecondary-education-administrators.htm
- Median age at a doctorate, all fields, 2023: 31.4, National Center for Science and Engineering Statistics, NSF 24-336, table 3-7, https://ncses.nsf.gov/pubs/nsf24336/assets/data-tables/tables/nsf24336-tab003-007.pdf
- College presidents are 60 on average (American Council on Education survey, 2022), https://www.insidehighered.com/news/governance/executive-leadership/2023/04/14/moving-needle-college-presidency
- School superintendents: average age 50 in 2023-24, more than 85% aged 41 to 60, https://edweek.org/leadership/fewer-of-todays-superintendents-are-at-retirement-age/2024/03
- Circuit judges in office in 2017 were 50.4 at appointment (median); 3.1% were 35 to 39 and nobody was younger, Congressional Research Service R43426, https://www.everycrsreport.com/files/20170801_R43426_7ac32a5a5b0ee07f828b1daab44dfefcec4681b9.html
- Earliest age for Social Security retirement: "has attained age 62", 42 U.S.C. 402(a), https://www.law.cornell.edu/uscode/text/42/402

Rules, all in `LFJ` (life.js), as the youngest age for the job; three more years are added as for everybody else:
- Under a year or two of practice: lawyers 25 (the law degree), economists and scholars 24 (the master's), an investment banker 23, a federal prosecutor 27.
- Professors: law 29 (degree and four years), public health 33 (doctorate at 31 and two years).
- Executives, agency directors, deputy mayors and county administrators: 32, a bachelor's at 22, five years of experience to manage and five more to lead. State directors who lead engineers 37; a health commissioner 36.
- Schools: superintendent 34 (principal at 29 and five years), state commissioner 39 (superintendent and five years), dean 40, college or university president 45.
- Judges of appeal and of a state's highest court: 35, the youngest group in the figures. A state attorney general: 30.
- A court nominee's age is now fitted after the job is chosen, not before.
- Constituents and neighborhood leaders called "retired" are at least 62, or the job's own age (a teacher 52).

Simplifications:
- The years between the anchors above are judgments: how long somebody is a dean before a presidency, 35 for a big-city mayor or a union president, 30 for an attorney general, 28 for a state official. Younger people have held some of these posts, and are left out because the game does not explain an exception.
- Careers saved before this keep every age and face. Somebody who entered government too young for the job is shown as what they were then ("former professor").
