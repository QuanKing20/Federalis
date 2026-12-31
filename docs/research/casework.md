# Casework: what a constituent can ask which office to chase

Opened 2026-12-31. Used by `STY.con` (stories.js: `CON_ISS`, `CON_ISF`) and answered letters (office.js: `CASEV`, `CASEVF`). Test: `tests/casework-level-1231.test.js`.

- A member of Congress helps with **federal** agencies. The sample letter for matters outside that says "our office cannot intervene in matters under the jurisdiction of local or state governments". Congressional Research Service, RL33209, https://www.everycrsreport.com/reports/RL33209.html . The same report: staff "cannot force an agency to expedite a case or act in favor of a constituent"; federal benefits, student loans, Medicare, housing and workers' compensation are on its lists.
- Department of Labor, unpaid wages: 29 U.S.C. 216(c), https://www.law.cornell.edu/uscode/text/29/216
- Housing and Urban Development, fair-housing complaints: 42 U.S.C. 3610, https://www.law.cornell.edu/uscode/text/42/3610
- Department of Education, loans canceled after 120 payments in public service: 20 U.S.C. 1087e(m), https://www.law.cornell.edu/uscode/text/20/1087e
- Department of Transportation, airline complaints: https://www.usa.gov/travel-complaints . Pilots' medical certificates (FAA): https://www.faa.gov/pilots/medical_certification
- Health and Human Services: Medicare claims and appeals, https://www.medicare.gov/claims-appeals ; Marketplace appeals, https://www.healthcare.gov/marketplace-appeals/
- dol.gov and transportation.gov refused automated access, so the statute and usa.gov are cited instead.

Simplifications
- State departments keep state matters. Their names vary by state; the game uses one set. Workers' compensation for private employees is a state matter, but some states run it outside the labor department.
- Letters from residents filed under "welfare" may concern Social Security for a federal office, although the Social Security Administration is not one of the game's departments.
- The Privacy Act release a real office must have is not shown as a step.
