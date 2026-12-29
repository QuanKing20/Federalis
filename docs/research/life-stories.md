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

- `LEGAGE` holds the state minimums. A member made for a chamber first took office no younger than the state asks, and never below the game's own floor (21 for a state house, 25 for a state senate).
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
- The state minimums shape the people the game makes. The player's own minimum stays 21 for a state house and 25 for a state senate in every state (docs/research/candidacy.md).

## With the state minimum ages (2026-12-29)

- The table of state ages is `LEGAGE` in campaign.js (sources in candidacy.md). This file's own copy is gone; `lifeMin` reads `legAge`.
- Simplification: some states allow members at 18, but nobody made by the game first wins before 21, because every earlier job needs three years behind it (from 18). Real members of 18 to 20 exist and are rare. The player may run at the state's own age.
