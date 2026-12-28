# The presidential desk (2026-12-28)

Why: a playthrough found the President's desk was a representative's desk at larger size (resident letters, "X is stuck in the Transportation department", the congressional delegation asking to meet). Code: `desktop-preview/src/presidency.js`, tests: `tests/presidency.test.js`.

## Sources opened 2026-12-28
- 42 U.S.C. 5170, https://www.law.cornell.edu/uscode/text/42/5170: "All requests for a declaration by the President that a major disaster exists shall be made by the Governor of the affected State"; the President "may declare" on that request. Used for: governors call Washington, the President decides.
- U.S. Const. art. II, sec. 2, cl. 1, https://www.law.cornell.edu/constitution/articleii: the President "may require the opinion, in writing, of the principal officer in each of the executive departments"; officers are appointed "by and with the Advice and Consent of the Senate". Used for: the cabinet is seven named people; replacing one opens a Senate-confirmed nomination (existing `openNom`).

## What was added
- The President no longer receives resident letters (`genCon`), constituent-case stories (`STY.con`) or the delegation meeting. Members of Congress and governors keep them (federal casework is a real congressional duty; governors run state departments).
- `pgv` Governor on the line: cause read from the state's own numbers (unemployment against the nation, unpaid bills, a storm below the declaration threshold, a disaster request the player denied). Options change federal money (`fxOneOff`), the state treasury (`s.res`), the governor's memory (`remember`) and approval (`ap`).
- `pcl` Cabinet clash: two secretaries with the widest ideological gap or lowest morale. Backing, splitting or replacing changes department staffing (`hx`), morale and both people's memories.

## Deliberate simplifications
- Grants are sized at 0.8-1.8% of a state's yearly revenue; this is the game's scale, not a real formula. Real federal aid also flows through statutes and cost shares (see `exec.js`, 75% federal share).
- A governor's call outside a disaster (jobs, unpaid bills) has no single statute; the President's discretion over grants is modeled as a one-off outlay.
- Cabinet disputes are fictional; topics are generic and no real person is named.
- No random numbers are drawn: chances come from `hn()`.
