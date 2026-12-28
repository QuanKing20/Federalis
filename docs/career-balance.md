# Career progression and election balance recovery

Evidence for the 40-year California zero-win replay and the campaign/progression fixes on branch `freebuff1/career-balance-recovery-1227`.

- Base: `7e86a6a5a2` (PR #1032, `codex/california-career`). PR #1032's national ad-price/reach fixes are included below this work.
- Fix checkpoint: `8d096262f5` (source, regression tests, simulation tool and baseline evidence).
- Evidence files: `docs/career-balance/before.json` (base `7e86a6a5a2`) and `docs/career-balance/after.json` (fix `8d096262f5`).
- No production merge. No changes to `tools/qa/play/` strategies or Bot, and no opponent weakening.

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

# Base 7e86a6a5a2: check out the base, copy this tool in without changing source, then run
node tools/qa/career-balance-sim.js --jobs=8 --quarters=40 --out=docs/career-balance/before.json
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

- The 1,080-career matrix is 10 years (40 quarters) per career, not 40 years for every combination; the 40-year evidence is the four same-seed replays. Longer careers and more seeds would narrow the remaining uncertainty.
- Scripted strategies are not people. `idle` and `cautious` still perform poorly at adverse difficulty because doing nothing or declining every ask is genuinely weak; the fixes do not guarantee wins, weaken opponents or alter strategies.
- Campaign "bankruptcy" here means an unfunded active campaign after funds were raised, not a formal bankruptcy mechanic; it is unchanged because it is largely a strategy behavior (stopping fundraising after a defeat), not a simulation bug.
- The `networker` replay shows slightly fewer wins by rate (same 50%) despite a much higher approval floor; long-run outcomes remain seed- and office-dependent.
