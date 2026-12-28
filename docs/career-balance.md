# Career progression and election balance recovery

Evidence for the 40-year California zero-win replay and the campaign/progression fixes on branch `freebuff1/career-balance-recovery-1227`.

- Base: `7e86a6a5a2` (PR #1032, `codex/california-career`). PR #1032's national ad-price/reach fixes are included below this work.
- Fix checkpoint: `8d096262f5` (source, regression tests, simulation tool and baseline evidence).
- Evidence files: `docs/career-balance/before.json` (base `7e86a6a5a2`), `docs/career-balance/after.json` (fix `8d096262f5`), and the 40-year expansion check: `docs/career-balance/long-before.json` (base `7e86a6a5a2`) and `docs/career-balance/long-after.json` (fixed source `73d296aec0`, source logic same as `8d096262f5`). Desktop-runtime evidence for the combined-runtime mission: `docs/career-balance/desktop-before.json`, `desktop-after.json`, `desktop-long-after.json` and `desktop-replays-after.json` (see section 6).
- No production merge. No opponent weakening. Sections 1–5 did not change Bot, strategies or vote formulas. Section 6 only changes the `climber` QA strategy's office targeting (prepare a viable office; otherwise keep or recover the seat) and restores desktop runtime parity; the original CA R seed 159 root comparison is unchanged.

## 1. Reported replay and root causes

The QA long matrix runs `climber` in CA with party R, seed 159 (40 years, 160 quarters). It was reproduced as **0 wins in 20 elections** on the base commit.

Three confirmed simulation defects were found and corrected.

### A. Sitting legislators' re-election campaigns used State House scale and environment

`G.run = "seat"` is the automatic re-election alias for whichever chamber the player holds. `buildContest` correctly set `C.ch` to `USH`, `USS` or `SS`, but the rest of the campaign engine compared `C.k == "seat"` and therefore treated those re-elections as a **State House** race:

- `adAmt`, `adReach`, `buyAds`, `buyField`, `aiAct`, `csNew`, `fundRaise`, `hqQuote` used `FS.seat`/`UNT("seat")` instead of the real office. Example for a sitting U.S. House member in CA: tier-1 national ad price was **$29k instead of $96k**; staff salary, opponent war chests and fundraising were on the State House scale.
- `termsOf` and `recordTerms` treated the race as local: `fq` was false, so the **governor's party** and the local mood were used for a federal election, and the experience bar was the State House bar.
- Labels and election-night titles said **"State legislative seat election"** for U.S. House/Senate re-elections (`KN`, `kn`, `mkNight`, filing logs).

Example: `statesman` CA R seed 159 at quarter 53 had `G.off=4`, `C.ch="USH"`, `C.k="seat"`, title `"State legislative seat"`, and `adAmt(C,1,"nat")=29` (correct: `96`).

**Fix:** `RK(C)` in `src/campaign.js` resolves the actual office kind (`seat/ss/ush/uss`) from `C.ch`; campaign pricing, reach, fundraising, staff cost, experience bar, federal environment, labels, filing logs and poll-watch race names now use it. State House campaigns remain on the `seat` scale. Ballot-access logic was already mapped by `balKey` in `src/candidacy.js`; only its user-facing labels needed the same mapping.

### B. Private constituent pledges generated stacked public betrayal scandals

A constituent letter offers `Pledge to act` / `Take the case` / `Don't reply`. Answering the first option (which the `AFFIRM` strategies do) created a pledge due in 6 quarters. `pledgesDue` only counted a bill on the issue if it had reached markup/passage/law. When it lapsed, `closeDeal` recorded `G.rep.b++` **and** a public `pub("betray", -3, ...)` event. Public approval sums `pub` events with a 30-quarter half-life, so a career that answered letters accumulated 25+ stacked `-3` events. In the CA R seed 159 replays:

| Strategy | Broken private pledges (80q probe) | Broken public/group pledges | Approval minimum |
| --- | ---: | ---: | ---: |
| statesman | 25 | 9 | 5 |
| networker | 25 | 9 | 13 |

`statesman` won re-election in 2032–2038, then approval fell from 49 to 8 and it lost every race from 2040 onward. This is an unfair mechanic: a private promise to one constituent became a career-ending national scandal, while ignoring the letter had no equivalent public cost.

**Fix in `src/office.js`:**
- A bill filed on the promised issue after the pledge counts as acting on it; markup is no longer required. The lapse text now says "no bill on the issue was filed in time".
- Breaking a **private constituent** pledge (`d.k == "pledge"` with `cid`, no `grp`) still increments the broken-promise record and reduces that constituent's mood (`-2`); it no longer adds a public `betray` approval event, rumor memories or group penalty.
- Public/group pledges (`grp`), vote trades and signing promises keep the public `-3` betrayal event, rumor memories, group relation `-12`, and word-of-mouth consequences.

### C. Delivered platform promises were penalized every year

`platTick` (`src/world.js`) penalized every platform issue each year when no *new* player bill on it was filed in the last 4 quarters. It ignored laws already enacted (`G.me.acc`), even though `promises()` reported those issues as `delivered` and the UI said "delivered". A law passed once still produced yearly `pub("platform", -0.6)` and "slipping" stories.

**Fix:** if `G.me.acc` contains a law on the issue, that platform plank is settled and skipped. An unaddressed plank still penalizes as before (existing rule/test), and a bill filed on the issue still answers the yearly check.

### Checks that did not find a defect

- Filing/ballot access: `balKey` already maps the `seat` alias to the real office key; PR #1026 restored former legislators' eligibility. In the 1,080-career matrix, **0** careers had a missed filing deadline before and after.
- PR #1032 already fixed national ad prices, purchased reach and expired/contrary contrast-ad warnings; those changes are in the base and its 9 tests still pass.
- Opponent campaign AI, fundraising, incumbency and general-election formulas were compared across strategies, states, parties and difficulties. The fixes correct the shared calculation rules for both the player and NPCs; no opponent stats were reduced and no scripted strategy was edited (`git diff 7e86a6a5a2..HEAD -- tools/qa/play/` is empty).

## 2. Deterministic simulation method

Tool: `tools/qa/career-balance-sim.js`. It uses the repository's own `Bot` and `STRATEGIES`, with only `Bot.after` replaced by cheap counters. The same matrix and seeds were run on the base source and on the fixed source:

- **1,080 careers**: 6 strategies × 10 states × 2 parties × 3 difficulty settings × 3 seeds × 40 quarters (10 years).
- Strategies: passive `idle` and `cautious`; legislative/incumbent `legislator`; intelligent `statesman` and `networker`; aggressive `climber`.
- States: OH, TX, NE, CA, VT, FL, NH, WA, KY, NY. Parties: D, R. Difficulty: `safe`, `comp`, `up`. Seeds: 159, 1735, 2221.
- **4 replays** at 160 quarters (40 years), including the reported CA R seed 159 `climber` replay and the same-seed `statesman`, `networker` and `legislator` careers.
- **Expanded 40-year matrix**: 96 careers per phase (192 careers across both phases) on the four materially changed strategies (`statesman`, `networker`, `climber`, `legislator`), two additional states (PA, GA), both parties, all three difficulty settings, two new seeds (271, 733), 160 quarters each = 3,416 resolved races across both phases. Passive `idle` and `cautious` were excluded from the long matrix because `idle` was exactly unchanged and `cautious` changed only slightly in the 10-year matrix.
- 0 crashes and 0 strategy/game exceptions in both runs.

Definitions used in the tables:

- **Win rate**: wins / resolved player campaigns (`G.en.pl`), where a primary loss counts as a loss.
- **Reached higher office**: ever held State Senate, U.S. House, U.S. Senate, Governor or President (above the starting State House).
- **Never won**: no win in any resolved campaign.
- **Stagnant**: never won, or out of office at the end with a longest losing streak of 3 or more.
- **Campaign funds exhausted**: an active campaign reached $0 after having raised money before the election quarter, or staff left because campaign funds could not cover salaries. This is mainly automatic unfunded campaigns after a defeat; it is not changed by these fixes, so the rate stays 66.7%.
- **Missed filing**: a missed filing-deadline notice in `G.me.nr.missed` or the campaign inbox.
- **Approval**: `appr()` at the end and at its lowest observed quarter.

Reproduction:

```bash
# After fixes (current branch)
node tools/qa/career-balance-sim.js --jobs=8 --quarters=40 --out=docs/career-balance/after.json
node tools/qa/career-balance-sim.js --replays-only --quarters=160 --out=/tmp/replays-after.json

# Expanded 40-year check (same command on fixed source and base copy of the tool)
node tools/qa/career-balance-sim.js --jobs=6 --quarters=160 \
  --strategies=statesman,networker,climber,legislator --states=PA,GA \
  --parties=D,R --diffs=safe,comp,up --seeds=271,733 --skip-replays \
  --out=docs/career-balance/long-after.json

# Base 7e86a6a5a2: check out the base, copy this tool in without changing source, then run
node tools/qa/career-balance-sim.js --jobs=8 --quarters=40 --out=docs/career-balance/before.json
# and the same expanded command with --out=docs/career-balance/long-before.json
```

The full JSON outputs include `meta.commit`, per-group aggregates and the replay election lists.

## 3. Results

### Overall

| Measure | Before | After |
| --- | ---: | ---: |
| Races contested | 5292 | 5277 |
| Election wins | 2604 | 2813 |
| Win rate | 49.2% | 53.3% |
| Careers with at least one win | 71.8% | 74.4% |
| Reached higher office | 24.5% | 31.2% |
| No progression above State House | 75.5% | 68.8% |
| Never won any election | 28.2% | 25.6% |
| Stagnant (never won or out with 3+ losses) | 35.6% | 31.2% |
| Out of office at end | 43.1% | 36.4% |
| Campaign funds exhausted (unfunded active campaign) | 66.7% | 66.7% |
| Career with missed filing deadline | 0.0% | 0.0% |
| Missed filings per career | 0.00 | 0.00 |
| 5+ consecutive losses | 27.6% | 26.0% |
| Average longest losing streak | 2.35 | 2.16 |
| Average lowest approval | 39.40 | 48.20 |
| Average final approval | 43.10 | 57.00 |
| Average laws enacted | 2.44 | 2.60 |
| Average bills filed | 6.83 | 7.04 |
| Crashes | 0 | 0 |
| Exceptions | 0 | 0 |

### By strategy

| Group | Before win | After win | Before higher office | After higher office | Before never won | After never won | Before approval | After approval |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| idle (passive) | 41.4% | 41.4% | 0.0% | 0.0% | 47.8% | 47.8% | 47.6 | 47.6 |
| cautious (passive) | 43.8% | 43.4% | 0.0% | 0.0% | 49.4% | 49.4% | 53.4 | 53.9 |
| legislator (incumbent) | 74.0% | 77.4% | 0.0% | 0.0% | 12.2% | 11.1% | 47.4 | 71.4 |
| statesman (intelligent) | 59.6% | 65.8% | 54.4% | 66.1% | 10.6% | 10.0% | 34.3 | 57.8 |
| networker (intelligent) | 56.7% | 64.3% | 45.0% | 57.2% | 8.3% | 6.7% | 35.2 | 57.0 |
| climber (aggressive) | 19.9% | 27.8% | 47.8% | 63.9% | 41.1% | 28.3% | 41.0 | 54.0 |

Passive `idle` is accurately unchanged (it makes no decisions). `cautious` is nearly unchanged. Engaged and aggressive strategies improve, and the gap between doing nothing and making campaign/legislative decisions grows.

### By difficulty

| Group | Before win | After win | Before higher office | After higher office | Before never won | After never won | Before approval | After approval |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| safe | 78.6% | 81.3% | 28.9% | 34.7% | 8.1% | 5.6% | 41.1 | 57.7 |
| comp | 50.2% | 54.8% | 28.3% | 36.1% | 22.8% | 21.4% | 42.5 | 57.7 |
| up | 19.1% | 23.9% | 16.4% | 22.8% | 53.9% | 49.7% | 45.8 | 55.5 |

### By party

| Group | Before win | After win | Before higher office | After higher office | Before never won | After never won | Before approval | After approval |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| D | 52.7% | 56.7% | 27.4% | 33.5% | 25.2% | 21.7% | 42.1 | 56.5 |
| R | 45.8% | 50.0% | 21.7% | 28.9% | 31.3% | 29.4% | 44.2 | 57.4 |

### By state

| State | Before win | After win | Before higher office | After higher office | Before never won | After never won |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| OH | 50.0% | 53.4% | 24.1% | 30.6% | 27.8% | 25.9% |
| TX | 51.7% | 55.6% | 26.9% | 29.6% | 25.0% | 22.2% |
| NE | 48.5% | 52.3% | 25.9% | 29.6% | 25.0% | 23.2% |
| CA | 50.1% | 55.6% | 25.9% | 34.3% | 35.2% | 28.7% |
| VT | 45.6% | 50.3% | 16.7% | 25.0% | 36.1% | 29.6% |
| FL | 49.2% | 54.7% | 23.2% | 30.6% | 27.8% | 25.0% |
| NH | 48.2% | 53.9% | 25.0% | 34.3% | 24.1% | 23.2% |
| WA | 51.5% | 54.0% | 29.6% | 37.0% | 26.9% | 26.9% |
| KY | 46.0% | 49.0% | 15.7% | 25.9% | 28.7% | 26.9% |
| NY | 51.6% | 54.8% | 32.4% | 35.2% | 25.9% | 24.1% |

### By strategy and difficulty (win rate)

| Strategy | Difficulty | Before | After |
| --- | --- | ---: | ---: |
| idle | safe / comp / up | 99.7% / 24.3% / 0.3% | 99.7% / 24.3% / 0.3% |
| cautious | safe / comp / up | 100.0% / 31.3% / 0.0% | 100.0% / 30.3% / 0.0% |
| legislator | safe / comp / up | 100.0% / 88.3% / 33.0% | 100.0% / 93.7% / 37.8% |
| statesman | safe / comp / up | 80.9% / 70.4% / 28.6% | 85.5% / 78.0% / 34.3% |
| networker | safe / comp / up | 70.9% / 64.1% / 35.4% | 75.1% / 74.3% / 44.2% |
| climber | safe / comp / up | 18.4% / 23.1% / 18.2% | 25.8% / 29.2% / 28.4% |

(Higher-office rates by strategy × difficulty are in `docs/career-balance/*.json`; for example `statesman` safe/comp/up rose from 73.3%/68.3%/21.7% to 88.3%/85.0%/25.0%, and `climber` from 43.3%/51.7%/48.3% to 58.3%/63.3%/70.0%.)

### Reported 40-year CA R seed 159 replays

| Replay | Before wins/races | After wins/races | Before min approval | After min approval | Before final approval | After final approval | Before laws | After laws |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| reported: climber CA R 159, 40 years | 0/20 | 3/17 | 37 | 46 | 55 | 61 | 0 | 6 |
| statesman CA R 159, 40 years | 6/20 | 15/17 | 5 | 50 | 54 | 60 | 2 | 5 |
| networker CA R 159, 40 years | 10/20 | 9/18 | 13 | 50 | 17 | 56 | 5 | 7 |
| legislator CA R 159, 40 years | 20/20 | 20/20 | 41 | 50 | 43 | 64 | 44 | 45 |

The reported `climber` replay after the fixes wins **2052 President, 2056 President and 2064 U.S. House**; it still loses the other 14 races (including all CA governor races). Its improvement comes from no longer receiving stacked public betrayal penalties for private constituent letters; the aggressive strategy itself is unchanged and still runs for the highest office every cycle. `statesman` after the fixes wins **2028 State House, 2030 U.S. House, 2034/2036 State House, 2038 U.S. House, 2040/2044 President, 2050/2052 State House, 2054 U.S. House, 2058/2060 State House, 2062/2064/2066 U.S. House**, and loses the 2032 and 2056 U.S. Senate races. `networker` wins 9 of 18 instead of 10 of 20; its approval floor rises from 13 to 50 and final approval from 17 to 56.

### Expanded 40-year matrix: PA, GA, both parties, all difficulty settings, seeds 271/733

The 10-year matrix answers whether careers progress; this check asks whether longer careers keep improving approval and wins without running into a ceiling or turning uphill races into automatic wins. It runs the same 96 careers on base `7e86a6a5a2` and on the fixed source (`73d296aec0`), with 8 careers per strategy × difficulty cell. The files are `docs/career-balance/long-before.json` and `long-after.json`.

| Measure | Before | After | Change |
| --- | ---: | ---: | ---: |
| Careers / races | 96 / 1,781 | 96 / 1,635 | -146 races |
| Election wins | 1,193 | 1,279 | +86 |
| Win rate | 67.0% | 78.2% | +11.3 pts |
| Careers with at least one win | 99.0% | 99.0% | 0.0 pts |
| Reached higher office | 70.8% | 74.0% | +3.1 pts |
| No progression above State House | 29.2% | 26.0% | -3.1 pts |
| Never won any election | 1.0% | 1.0% | 0.0 pts |
| Stagnant | 14.6% | 3.1% | -11.5 pts |
| Out of office at end | 15.6% | 5.2% | -10.4 pts |
| Campaign funds exhausted | 100.0% | 100.0% | 0.0 pts |
| Career with missed filing deadline | 0.0% | 0.0% | 0.0 pts |
| Average longest losing streak | 4.13 | 2.80 | -1.33 |
| 5+ consecutive losses | 38.5% | 22.9% | -15.6 pts |
| Average lowest approval | 12.3 | 43.4 | +31.1 |
| Average final approval | 23.5 | 60.1 | +36.6 |
| Average laws enacted | 10.4 | 13.7 | +3.3 |
| Average bills filed | 31.2 | 32.6 | +1.5 |
| Crashes / exceptions | 0 / 0 | 0 / 0 | 0 |

By strategy:

| Strategy | Win before | Win after | Higher office before | Higher office after | Final approval before | Final approval after | Min approval before | Min approval after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| statesman | 76.5% | 78.6% | 91.7% | 100.0% | 11.6 | 51.5 | 6.5 | 41.0 |
| networker | 65.3% | 78.5% | 95.8% | 100.0% | 20.7 | 56.8 | 8.5 | 41.8 |
| climber | 38.9% | 63.1% | 95.8% | 95.8% | 18.2 | 59.3 | 10.3 | 42.9 |
| legislator | 83.1% | 89.8% | 0.0% | 0.0% | 43.4 | 72.8 | 24.0 | 47.9 |

By difficulty:

| Difficulty | Win before | Win after | Higher office before | Higher office after | Final approval before | Final approval after | Min approval before | Min approval after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| safe | 78.1% | 86.8% | 75.0% | 75.0% | 22.1 | 61.7 | 12.9 | 43.2 |
| comp | 63.5% | 76.8% | 68.8% | 71.9% | 28.5 | 59.9 | 13.3 | 44.2 |
| up | 59.6% | 71.2% | 68.8% | 75.0% | 19.8 | 58.8 | 10.8 | 42.9 |

By party and state:

| Group | Win before | Win after | Higher office before | Higher office after | Final approval before | Final approval after | Min approval before | Min approval after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| D | 71.6% | 84.4% | 75.0% | 75.0% | 21.6 | 59.0 | 9.8 | 42.0 |
| R | 62.5% | 72.4% | 66.7% | 72.9% | 25.3 | 61.2 | 14.9 | 44.8 |
| PA | 71.5% | 80.5% | 72.9% | 75.0% | 24.3 | 60.0 | 12.5 | 43.8 |
| GA | 62.5% | 75.9% | 68.8% | 72.9% | 22.6 | 60.2 | 12.2 | 43.0 |

By strategy × difficulty (8 careers per cell):

| Strategy | Difficulty | Win before | Win after | Final approval before | Final approval after | Min approval before | Min approval after |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| statesman | safe | 89.4% | 92.1% | 6.5 | 50.1 | 5.0 | 38.5 |
| statesman | comp | 71.1% | 80.8% | 21.0 | 53.5 | 9.4 | 44.0 |
| statesman | up | 70.3% | 63.3% | 7.3 | 50.9 | 5.0 | 40.4 |
| networker | safe | 75.9% | 88.1% | 17.0 | 57.6 | 7.4 | 41.8 |
| networker | comp | 62.1% | 75.2% | 23.9 | 58.5 | 7.9 | 42.8 |
| networker | up | 58.3% | 72.8% | 21.1 | 54.3 | 10.1 | 41.0 |
| climber | safe | 43.0% | 63.8% | 16.8 | 59.9 | 9.5 | 43.5 |
| climber | comp | 34.3% | 61.5% | 19.3 | 59.3 | 9.6 | 42.6 |
| climber | up | 39.4% | 64.1% | 18.5 | 58.9 | 11.9 | 42.5 |
| legislator | safe | 100.0% | 100.0% | 48.1 | 79.1 | 29.6 | 48.9 |
| legislator | comp | 81.9% | 87.5% | 49.8 | 68.4 | 26.3 | 47.3 |
| legislator | up | 67.3% | 81.9% | 32.4 | 71.0 | 16.3 | 47.6 |

**Overcorrection check:** the gains are large but do not show a global overcorrection.

- **Approval recovers from a floor, not to a ceiling.** Before the fixes, approval collapsed over 40 years to a final average of 23.5 and a lowest average of 12.3; `statesman` ended at 11.6. After the fixes, final approval averages 60.1 (strategy means 51.5–72.8) and lowest approval averages 43.4. No strategy or difficulty group averages 80+ final approval; the highest cell is `legislator/safe` at 79.1 (and that cell was already 100% wins before). The 40-year final approval of 60.1 is close to the 10-year fixed-branch overall average of 57.0, so approval does not keep climbing toward 100 as careers get longer.
- **Wins rise, but not to automatic victory.** Overall win rate rises 67.0% → 78.2%, but higher-office reach rises only 70.8% → 74.0%, no progression falls only 29.2% → 26.0%, and never-won stays at 1.0%. Difficulty still separates outcomes: 86.8% safe, 76.8% comp, 71.2% up, versus 78.1%/63.5%/59.6% before; uphill still has 28.8% losses. Party and state differences remain (D 84.4% vs R 72.4%; PA 80.5% vs GA 75.9%). No new group reaches 100% except the pre-existing `legislator/safe` cell, and `statesman` uphill actually falls 70.3% → 63.3% (8-career cell; small sample).
- **Climber improves most, but stays the weakest of the four.** Its win rate rises 38.9% → 63.1% and approval 18.2 → 59.3; it still has the lowest win rate, the longest average losing streak (4.42) and the highest 5+ loss-streak rate (45.8%, down from 70.8%). Aggressive play is viable but not dominant.
- **Watch list:** `legislator` has the highest approval after the fixes (72.8 overall; 79.1 in safe) and 89.8% win rate; `legislator/up` rises 67.3% → 81.9%. This is a high-safety incumbent lane, not a ceiling hit, but it is where further approval or win changes would overcorrect first. `statesman` uphill and other 8-career cells have wide sampling error, so read those cells as directional only. Full per-career distributions are not in the JSON; the 96-career aggregates and 3,416 races are the evidence base.

## 4. Regression tests and checks

New tests in `tests/career-balance-recovery.test.js` (all pass after the fixes; they fail on the base source):

1. A sitting U.S. House member's automatic re-election uses U.S. House scale, title and the federal environment (`RK`, ad price, staff salary, governor-party independence, election-night title).
2. Filing a bill on a promised issue keeps a constituent pledge; breaking a private pledge lowers only that constituent's mood and the promise record, with no public betrayal event or approval move.
3. A delivered platform law is not penalized yearly; an ignored platform still costs approval.

Checks run on the fix checkpoint `8d096262f5`:

- `node --test tests/career-balance-recovery.test.js` — 3/3 pass.
- Related suites (`campaign-ad-prices`, `career-balance`, `m5`, `m11`, `m6`, `m7`) — 106/106 pass.
- `node tools/qa/qa.js static` — clean.
- `node tools/qa/qa.js quick` — 0 findings.
- `node --test --test-concurrency=1 tests/qa-diag.test.js` — 86/86 pass.
- `node --test tests/qa-lab.test.js` — 21/21 pass.
- Full parallel `npm test` on this machine reported 791/794 passing; the three failures were QA-tooling environment issues (a static syntax probe seeing empty errors, `git init --bare` returning Windows status `3221225794`, and a `pool: resume` timeout). All three passed when rerun standalone; no campaign/pledge/platform/career test failed.
- Existing save format and migration code were not changed; no save keys were added or removed.

## 5. Limitations

- The 1,080-career matrix is 10 years (40 quarters) per career, not 40 years for every combination. The expanded 40-year matrix adds 96 careers per phase on the four changed strategies, PA/GA, both parties, all difficulty settings and seeds 271/733, plus the four CA seed-159 replays; it does not cover every strategy/state combination at 40 years, and each strategy × difficulty long-run cell has only 8 careers.
- Scripted strategies are not people. `idle` and `cautious` still perform poorly at adverse difficulty because doing nothing or declining every ask is genuinely weak; the fixes do not guarantee wins, weaken opponents or alter strategies.
- Campaign "bankruptcy" here means an unfunded active campaign after funds were raised, not a formal bankruptcy mechanic; it is unchanged because it is largely a strategy behavior (stopping fundraising after a defeat), not a simulation bug.
- The `networker` replay shows slightly fewer wins by rate (same 50%) despite a much higher approval floor; long-run outcomes remain seed- and office-dependent.

## 6. Desktop runtime reconciliation and combined-runtime mission

This section continues PR #1038 for the mission **“Career Progression and Combined Runtime Reconciliation”**. It explains the reported CA Republican seed 159 `climber` difference (3 wins / 17 races on the root simulation, 0 wins / 20 races on the combined desktop build), fixes the confirmed desktop runtime defects, improves the QA strategy’s realistic office targeting and recovery, separates the old “bankruptcy” metric, and adds desktop evidence. Draft PR only; no production merge.

### 6.1 Why the root and desktop results differed

Root tests and the earlier root `career-balance-sim.js` loaded the classic `src/` runtime. The desktop app loads `desktop-preview/src/` (181 source files; some game rules differ). Two confirmed desktop defects broke former officeholders after a loss:

1. **Ballot-access estimate (`balEst`) dropped prior experience.** Root `balEst` treats a former state legislator as eligible for the State House seat (`G.me.fld` / `!G.me.cit`). Desktop `balEst` only counted the office currently held; its own comment still said former representatives and prior filers should qualify. After a loss, a former representative was treated like a first-time citizen and could not file for the seat without a new petition.
2. **Default campaign reset (`sim.js`) went to `none`.** At an election reset desktop set `G.run = G.off < 0 ? "none" : "seat"`. Root restored the default seat campaign for former officeholders/legislators. On desktop, a former representative who had lost had no campaign and no ballot route, so the old `climber` strategy kept declaring for president or governor and losing primaries.
3. **The old `climber` strategy ignored viability.** It picked the highest legally open office every cycle. On the root simulation three late runs happened to win; on the stricter desktop primary model (with `stdTerm` and a realistic primary field) those unready runs were not competitive. The 3/17 root result was not evidence that a first-quarter House member should run for president.

Additional desktop behaviour that is intentional and kept: the desktop primary model is stricter than the root model. The fix does not weaken primaries or lower win thresholds.

### 6.2 Changes

- `desktop-preview/src/candidacy.js`: `balEst(key)` now accepts the current office, any prior filed candidacy (`G.me.fld[key]`), and the State House seat for a former state legislator (`key == "seat" && !G.me.cit`). This matches the root rule and the desktop comment.
- `desktop-preview/src/sim.js`: after an election, reset `G.run` to `seat` when the player held office or is a former officeholder; only a true first-time citizen goes to `none`. New citizens still need a petition for the State House.
- `desktop-preview/src/career.js` and `src/career.js`: the out-of-office fundraising penalty (0.7×) now applies only to a citizen who has never held office; former officials keep their donor network (ally and group relationships), so a comeback is funded realistically rather than blocked.
- `tools/qa/play/strategies.js`: `climber` now picks the highest office that is available, filing is open, eligibility is not barred, and `viab(k).s >= .65` (competitive). It prepares ballot access, then runs for that office. If no viable higher office is open, it keeps or recovers the State House seat with `b.climb(["seat"])`. Strategy id, seeds, and all vote/primary formulas are unchanged.
- `tools/qa/career-balance-sim.js`: added `--runtime=desktop` (loads `tests/desktop-runtime.js` before `Bot`, because `Bot` captures `harness.load` at require time); split finance metrics; records `onBallot` and `myShare` in desktop snapshots and election records.
- `tests/desktop-runtime.js`: reusable desktop runtime loader. `tests/desktop-career-balance.test.js`: five desktop regression tests (former representative filing; donor network; climber seat recovery after the 2028 loss; payroll shortfall vs negative cash; old save compatibility).
- `tests/qa-classic-followup.test.js` and `tests/consistent-careers.test.js`: expectations updated for the new `climber` targeting and former-official seat recovery.
- `desktop-preview/tools/runtime-profile/inventory.json` and `launch.cjs`: refreshed hashes for the three changed desktop source files and the new inventory pin (`9117c086e8dbb45699880a23b3ea869ba3f4b79da0f3bdda334b193ae360a726`).
- Relationships are not given a new artificial bonus. The existing relationship system (donor allies/groups, word, endorsements, viability) now works for former officials because the desktop runtime no longer wipes their seat eligibility or campaign; recovering a seat campaign is what lets them rebuild relationships and run again.

### 6.3 Metric split: temporary low cash, missed payroll and insolvency

The old “bankruptcy” metric was misleading. It combined a campaign reaching $0 before an election with a payroll failure. On the 1,080-career desktop baseline, 553 rows had temporary zero cash but **zero** payroll failures and **zero** negative-cash/debt careers. The new fields are:

- **Temporary low cash (career)** (`lowCashCareer`): an active campaign reached cash ≤ 0 after the campaign had raised money before the election. This is mostly normal cash-flow timing (strategies spend down funds near the election). It is not insolvency.
- **Missed payroll (career)** (`missedPayrollCareer`): at least one distinct payroll-shortfall event (`could not cover salaries`, or staff released for lack of funds). Repeated quarters of the same shortfall are counted once; `missedPayrollEventsPerCareer` counts events. When payroll cannot be covered, staff leave and cash stays clamped at 0.
- **Genuine insolvency (career)** (`insolvencyCareer`): negative cash (`G.cash < -1e-9` or campaign debt > 0). The game clamps cash at 0, so this should normally be 0; if a future debt mechanic allows negative balances, it will be counted here, not as low cash.

### 6.4 Desktop 1,080-career matrix results

Baseline: owner combined desktop build inventory `27f63da64e081b100ba9b60a57a4daa00f4605292ed13e993e529f1a96cd5304` (`docs/career-balance/desktop-before.json`, mapped from the combined run; old `campaignBroke` fields mapped to the separated fields). After: branch desktop-preview inventory `9117c086e8dbb45699880a23b3ea869ba3f4b79da0f3bdda334b193ae360a726` (`docs/career-balance/desktop-after.json`, 1,508 s, 1,080 careers × 40 quarters + 4 replays, 0 crashes, 0 exceptions, 0 missed filings). The matrix is 6 strategies × 10 states × 2 parties × 3 difficulties × 3 seeds × 40 quarters.

| Measure | Before | After |
| --- | ---: | ---: |
| Careers / races / wins | 1080 / 3980 / 2366 | 1080 / 4778 / 3140 |
| Win rate | 59.5% | 65.7% |
| Careers with a win | 65.6% | 88.7% |
| Reached higher office | 18.1% | 22.4% |
| No progression above State House | 81.9% | 77.6% |
| Never won | 34.4% | 11.3% |
| Stagnant | 37.0% | 15.5% |
| Out of office at end | 55.9% | 43.0% |
| Temporary low cash (career) | 51.2% | 66.7% |
| Missed payroll (career) | 0.0% | 0.0% |
| Genuine insolvency (career) | 0.0% | 0.0% |
| Missed filing (career) | 0.0% | 0.0% |
| Avg final approval | 55.4 | 42.3 |
| Avg lowest approval | 47.9 | 39.0 |
| Avg laws enacted | 1.24 | 1.45 |
| Crashes / exceptions | 0 / 0 | 0 / 0 |

**By strategy**

| Group | Before win | After win | Before higher office | After higher office | Before never won | After never won | Before final approval | After final approval |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| idle | 73.3% | 52.6% | 0.0% | 0.0% | 53.3% | 17.2% | 48.2 | 47.3 |
| cautious | 73.4% | 69.8% | 0.0% | 0.0% | 52.8% | 46.7% | 52.7 | 52.2 |
| legislator | 84.3% | 74.7% | 0.0% | 0.0% | 13.3% | 2.2% | 62.2 | 43.9 |
| statesman | 72.8% | 65.8% | 63.3% | 59.4% | 1.7% | 0.6% | 57.2 | 36.4 |
| networker | 74.3% | 68.0% | 42.2% | 37.2% | 9.4% | 1.1% | 57.9 | 38.1 |
| climber | 5.4% | 65.6% | 2.8% | 37.8% | 76.1% | 0.0% | 54.0 | 35.7 |

**By difficulty**

| Group | Before win | After win | Before higher office | After higher office | Before never won | After never won |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| safe | 76.8% | 88.6% | 25.6% | 35.6% | 13.1% | 0.0% |
| comp | 55.5% | 62.8% | 20.0% | 23.9% | 37.2% | 14.4% |
| up | 37.6% | 44.1% | 8.6% | 7.8% | 53.1% | 19.4% |

**By party**

| Group | Before win | After win | Before higher office | After higher office | Before never won | After never won |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| D | 63.0% | 71.2% | 20.6% | 26.3% | 30.0% | 8.0% |
| R | 55.6% | 60.4% | 15.6% | 18.5% | 38.9% | 14.6% |

Reading the table:

- **Climber is repaired without becoming dominant.** Win rate rises 5.4% → 65.6%, higher-office reach 2.8% → 37.8%, never-won 76.1% → 0%, and average longest losing streak falls below the baseline. It is still behind `statesman` for higher office and rank-and-file win rate is similar to `networker`; difficulty still separates outcomes strongly (safe 88.6%, comp 62.8%, up 44.1% wins; higher office 35.6%, 23.9%, 7.8%).
- **All active strategies recover campaigns after losses**, not only climber: final out-of-office falls 55.9% → 43.0%, and `statesman` / `networker` / `legislator` replays now contest 12 / 14 / 19 races instead of 8 / 1 / 2. `idle` and `cautious` remain weak; `legislator` and `statesman` remain the strongest lanes.
- **Approval is not like-for-like.** The combined owner build has 2,125 files; the branch desktop-preview has 2,114 and a different approval baseline. This mission changes no approval formula, but the after runtime produces lower approval (42.3 vs 55.4); within the after run, approval floors vary by strategy and difficulty and no strategy reaches a ceiling. Do not read the approval column as an effect of the career fixes.
- **Temporary low cash rises** (51.2% → 66.7%) because more strategies keep active campaigns alive; it is still 100% cash timing, with 0 missed payroll, 0 insolvency and 0 missed filings.

### 6.5 Forty-year desktop expansion (200+ careers)

`docs/career-balance/desktop-long-after.json` (desktop runtime inventory `9117c086e8dbb45699880a23b3ea869ba3f4b79da0f3bdda334b193ae360a726`, 551.9 s): **216 careers × 160 quarters** = 6 strategies × 6 states (OH, TX, NE, CA, VT, FL) × 2 parties × 3 difficulties × seed 159. Total: 2,482 races, 1,748 wins, 0 crashes, 0 exceptions, 0 missed filings, 0 missed payroll, 0 insolvencies. This is an after-only expansion; the baseline combined run has four 160-quarter replays, not a 200+ baseline matrix.

| Measure | 216-career 40-year result |
| --- | ---: |
| Careers / races / wins | 216 / 2482 / 1748 |
| Win rate | 70.4% |
| Careers with at least one win | 94.0% |
| Reached higher office | 41.2% |
| No progression above State House | 58.8% |
| Never won | 6.0% |
| Stagnant | 16.7% |
| Out of office at end | 61.1% |
| Temporary low cash (career) | 66.7% |
| Missed payroll / insolvency / missed filing | 0.0% / 0.0% / 0.0% |
| Avg longest losing streak / 5+ loss streak | 1.83 / 8.3% |
| Avg final approval / avg lowest approval | 42.1 / 28.5 |
| Avg laws enacted / bills filed | 4.32 / 16.69 |

**By strategy (36 careers each)**

| Strategy | Win rate | Higher office | Never won | Out of office at end | Avg final approval | Avg laws |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| idle | 54.3% | 0.0% | 0.0% | 75.0% | 48.9 | 0.00 |
| cautious | 74.9% | 0.0% | 36.1% | 83.3% | 51.8 | 3.31 |
| legislator | 82.0% | 0.0% | 0.0% | 66.7% | 53.6 | 11.64 |
| statesman | 76.2% | 88.9% | 0.0% | 47.2% | 24.2 | 2.36 |
| networker | 68.5% | 75.0% | 0.0% | 69.4% | 45.1 | 5.17 |
| climber | 69.6% | 83.3% | 0.0% | 25.0% | 29.2 | 3.44 |

**By difficulty (72 careers each)**

| Difficulty | Win rate | Higher office | Never won | Stagnant | Out of office at end |
| --- | ---: | ---: | ---: | ---: | ---: |
| safe | 85.9% | 48.6% | 0.0% | 2.8% | 51.4% |
| comp | 67.9% | 41.7% | 6.9% | 19.4% | 62.5% |
| up | 56.6% | 33.3% | 11.1% | 27.8% | 69.4% |

State win rates range from CA 54.9% to TX 77.5% (OH 65.2%, NE 69.3%, VT 74.8%, FL 72.9%); party D 72.8% / R 68.3%; higher-office reach D 39.8% / R 42.6%. Long-run results keep real spread: no strategy reaches 90% wins, `climber` reaches higher office often (83.3%) but keeps a 2.64 average longest losing streak and 19.4% with a 5+ loss streak, and uphill still loses 43.4% of races. `legislator` is the safe incumbent lane (82.0% wins, 11.64 laws) but never seeks higher office; `statesman` reaches higher office most (88.9%) but ends with lower approval.

### 6.6 Replays and ballot evidence

`docs/career-balance/desktop-replays-after.json` (desktop runtime, 4 replays × 160 quarters, 153 s, 0 errors):

| Replay (CA, R, seed 159, comp) | Before races / wins | After races / wins | After on November ballot | After max loss streak | After low-cash quarters / missed payroll / insolvent |
| --- | ---: | ---: | ---: | ---: | ---: |
| climber | 20 / 0 | 20 / 7 | 20 / 20 | 5 | 22 / 0 / no |
| statesman | 8 / 4 | 12 / 5 | 12 / 12 | 2 | 10 / 0 / no |
| networker | 1 / 0 | 14 / 8 | 14 / 14 | 2 | 13 / 0 / no |
| legislator | 2 / 0 | 19 / 5 | 19 / 19 | 9 | 57 / 0 / no |

- Before, `climber` ran for president/governor every cycle (2028–2066) and lost all 20 races; on desktop its record is 0 wins. After, it begins with the State House seat, loses in 2028/2030, wins the seat in 2032, builds a record, then moves to viable U.S. House and governor races: 7 wins in 20 races (seat 2032/2038/2040/2042, U.S. House 2044/2048/2056; losses are competitive general elections, not primary no-shows). Every one of the 20 elections reached the November ballot (`onBallot: true`).
- The root simulation comparison is preserved as reported: original root CA R 159 `climber` had 3 wins / 17 races before this mission; the root sim after the strategy update has 17 races / 9 wins with the same seeds and no engine vote changes. The desktop after result (7/20) is the actual desktop runtime result.
- Save compatibility: the desktop save test loads a save missing newer optional `me.sv` / `me.fld` fields and restores a former representative’s eligibility. No save keys were added or removed by the game changes; only optional derived fields are tolerated.

### 6.7 Regression tests and checks

- `node --test tests/desktop-career-balance.test.js` — 5/5 pass (former representative filing, first-time citizen still petitions, donor network 15 vs 21, climber stays in seat and recovers campaign after 2028, payroll shortfall vs negative cash, old-save load).
- `node --test tests/desktop-career-balance.test.js tests/consistent-careers.test.js tests/qa-classic-followup.test.js tests/filing-calendar.test.js tests/career-balance-recovery.test.js` — 26/26 pass.
- `npm test` — 799/799 pass (full suite, 416 s), including the desktop and root career tests.
- `node tools/qa/qa.js static` — clean.
- Desktop matrix and 4 replays — 0 crashes, 0 exceptions.
- Root matrix and prior tests from sections 1–5 remain unchanged; `desktop-preview/tools/runtime-profile/launch.cjs` pin updated to the refreshed inventory hash.

### 6.8 Limitations

- The combined baseline was run on the owner’s combined desktop build, not on the branch before-fix preview; the owner build has different extra files and approval baseline. The 1,080-career before/after comparison is therefore directional for approval, while the specific defects and fixes are verified by regression tests and the exact replay traces.
- The 40-year expansion was run on the fixed desktop runtime only; the combined baseline contains four 160-quarter replays, not a 200+ baseline matrix.
- The game has no formal bankruptcy/debt mechanic: it clamps cash at 0. `insolvencyRate` is a guard for a future debt balance; today the honest result is 0% and the old “bankruptcy” label is split into temporary low cash and missed payroll.
- Relationships were repaired indirectly (donor network preserved for former officials, seat recovery reachable, viability uses existing relationship data). No new relationship bonus or targeted relationship AI was added, to avoid artificial career boosts.
- Scripted QA strategies are not voters. The desktop after-run still has difficulty separation, general-election losses and state/party variation; no promotion or victory is guaranteed.
