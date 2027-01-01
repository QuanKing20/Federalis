# Desktop gameplay regressions

Run the desktop and standalone scenarios from the repository root with Node.

```sh
node --test "tests/desktop*.test.js" "tests/hourly*.test.js"
```

The following additional scenarios use the desktop runtime. Browser tests require Playwright with Chromium installed. Run the browser test files listed below with node --test. The shared launcher-inventory-pin test verifies all desktop inventory entries.

The desktop runtime lives in `desktop-preview`. Older tests written before the directory split use that runtime here. The classic game at the repository root has separate behavior and tests.

This batch adds Senate conference tie breaks, sequential federal tax and grant estimates, permit and regulation validation, and wage agenda eligibility. It tests previously integrated behavior including the live-offer changes in #1044. A source PR in the table identifies the original scenario. Its entire branch is not imported.

| Source | Scenario | Regression file |
| --- | --- | --- |
| [#430](https://github.com/QuanKing20/Federalis/pull/430) | Release unavailable mentors so careers can recover | `tests/hourly-mentor-lifecycle.test.js` |
| [#431](https://github.com/QuanKing20/Federalis/pull/431) | Charge NPC campaigns only for actual purchases | `tests/hourly-npc-campaign-budget.test.js` |
| [#432](https://github.com/QuanKing20/Federalis/pull/432) | Use defense beliefs for military appropriations | `tests/hourly-defense-beliefs.test.js` |
| [#438](https://github.com/QuanKing20/Federalis/pull/438) | Honor temporary immigration policy expiry in legislative forecasts | `tests/hourly-immigration-projection-expiry.test.js` |
| [#439](https://github.com/QuanKing20/Federalis/pull/439) | Prevent duplicate county committee endorsements | `tests/hourly-county-endorsement.test.js` |
| [#442](https://github.com/QuanKing20/Federalis/pull/442) | Honor individual Supreme Court provision votes | `tests/hourly-court-provision-ties.test.js` |
| [#444](https://github.com/QuanKing20/Federalis/pull/444) | Reconcile prison population after court-ordered releases | `tests/hourly-court-release-accounting.test.js` |
| [#445](https://github.com/QuanKing20/Federalis/pull/445) | Preserve NPC disaster relief outside player executive decisions | `tests/hourly-npc-disaster-relief.test.js` |
| [#446](https://github.com/QuanKing20/Federalis/pull/446) | Honor minimum military readiness in NPC crisis responses | `tests/hourly-foreign-readiness.test.js` |
| [#448](https://github.com/QuanKing20/Federalis/pull/448) | Preserve repeated provisions in conference reports | `tests/hourly-conference-provision-multiplicity.test.js` |
| [#452](https://github.com/QuanKing20/Federalis/pull/452) | Correct debtor direction in legislative favors | `tests/hourly-favor-direction.test.js` |
| [#453](https://github.com/QuanKing20/Federalis/pull/453) | Prevent double penalties for broken vote commitments | `tests/hourly-vote-promise-penalty.test.js` |
| [#456](https://github.com/QuanKing20/Federalis/pull/456) | Fix independent NPC caucus creating fictitious player goodwill | `tests/hourly-independent-caucus-memory.test.js` |
| [#460](https://github.com/QuanKing20/Federalis/pull/460) | Preserve deferred court ruling follow-ups | `tests/hourly-court-story-selection.test.js` |
| [#466](https://github.com/QuanKing20/Federalis/pull/466) | Honor explicit quarter legislative sunsets | `tests/hourly-quarter-sunset.test.js` |
| [#487](https://github.com/QuanKing20/Federalis/pull/487) | Enforce co-sponsor cap on NPC bills | `candidate-qa/hourly-cosponsor-cap.cjs` |
| [#490](https://github.com/QuanKing20/Federalis/pull/490) | Correct nationwide presidential ballot estimates | `candidate-qa/hourly-national-ballot.cjs` |
| [#491](https://github.com/QuanKing20/Federalis/pull/491) | Correct NPC campaign strategy in three-way elections | `candidate-qa/hourly-three-way-strategy.cjs` |
| [#492](https://github.com/QuanKing20/Federalis/pull/492) | Restore rival organizer renewal after retirement | `candidate-qa/hourly-rival-renewal.cjs` |
| [#493](https://github.com/QuanKing20/Federalis/pull/493) | End endorsement interviews when a campaign exits its race | `candidate-qa/hourly-endorsement-race-lifecycle.cjs` |
| [#494](https://github.com/QuanKing20/Federalis/pull/494) | End private community project decisions upon taking office | `candidate-qa/hourly-project-office-lifecycle.cjs` |
| [#495](https://github.com/QuanKing20/Federalis/pull/495) | Validate independent ballot petitions at acceptance | `candidate-qa/hourly-independent-petition.cjs` |
| [#497](https://github.com/QuanKing20/Federalis/pull/497) | Remove stale caucus influence after policy amendments | `candidate-qa/hourly-caucus-amendment.cjs` |
| [#500](https://github.com/QuanKing20/Federalis/pull/500) | Reserve named opponents until the election count | `candidate-qa/hourly-comeback-eligibility.cjs` |
| [#503](https://github.com/QuanKing20/Federalis/pull/503) | Lapse emergency orders after a refused legislative extension | `candidate-qa/hourly-emergency-refusal.cjs` |
| [#504](https://github.com/QuanKing20/Federalis/pull/504) | Preserve independent NPC policy positions across caucus membership | `candidate-qa/hourly-independent-beliefs.cjs` |
| [#506](https://github.com/QuanKing20/Federalis/pull/506) | Allow NPC states to renew expired laws | `candidate-qa/hourly-npc-law-expiry.cjs` |
| [#507](https://github.com/QuanKing20/Federalis/pull/507) | Prevent War Powers funding limits from increasing defense spending | `candidate-qa/hourly-war-powers-funding.cjs` |
| [#509](https://github.com/QuanKing20/Federalis/pull/509) | Honor vice-presidential tie breaks in Senate reconciliation | `candidate-qa/hourly-reconciliation-vp.cjs` |
| [#511](https://github.com/QuanKing20/Federalis/pull/511) | End private crew decisions when taking office | `candidate-qa/hourly-crew-office-lifecycle.cjs` |
| [#518](https://github.com/QuanKing20/Federalis/pull/518) | Require sitting chamber colleagues for co-sponsorship | `candidate-qa/hourly-cosponsor-eligibility.cjs` |
| [#523](https://github.com/QuanKing20/Federalis/pull/523) | Correct federal legislative cost estimates at rate bounds | `candidate-qa/hourly-federal-tax-sequence.cjs` |
| [#524](https://github.com/QuanKing20/Federalis/pull/524) | End active legislative feuds when rivals leave office | `candidate-qa/hourly-feud-lifecycle.cjs` |
| [#530](https://github.com/QuanKing20/Federalis/pull/530) | Restore law scheduler status after appellate reversal | `candidate-qa/hourly-court-restoration-expiry.cjs` |
| [#538](https://github.com/QuanKing20/Federalis/pull/538) | Conserve prison stock during extreme release quarters | `candidate-qa/hourly-prison-release-bounds.cjs` |
| [#547](https://github.com/QuanKing20/Federalis/pull/547) | Rank campaign record ads by strongest legislative record | `candidate-qa/hourly-campaign-theme-ranking.cjs` |
| [#550](https://github.com/QuanKing20/Federalis/pull/550) | Poll active legislative re-elections by actual office | `candidate-qa/hourly-poll-race-office.cjs` |
| [#558](https://github.com/QuanKing20/Federalis/pull/558) | Honor valid petitions for independent incumbent ballot access | `candidate-qa/hourly-independent-incumbent-petition.cjs` |
| [#560](https://github.com/QuanKing20/Federalis/pull/560) | Count first public-service quarter once | `candidate-qa/hourly-service-record.cjs` |
| [#561](https://github.com/QuanKing20/Federalis/pull/561) | Prevent exhausted press teams from reversing forum response benefits | `candidate-qa/hourly-crew-press-fatigue.cjs` |
| [#562](https://github.com/QuanKing20/Federalis/pull/562) | Preserve accepted promises after a declined vote trade | `candidate-qa/hourly-declined-trade.cjs` |
| [#563](https://github.com/QuanKing20/Federalis/pull/563) | Honor vice-presidential tie breaks on War Powers authorization | `candidate-qa/hourly-war-powers-vp.cjs` |
| [#564](https://github.com/QuanKing20/Federalis/pull/564) | End candidate forums when their election campaign ends | `candidate-qa/hourly-candidate-forum-race.cjs` |
| [#565](https://github.com/QuanKing20/Federalis/pull/565) | Keep zero-emissions standards numerically stable | `candidate-qa/hourly-zero-emissions.cjs` |
| [#566](https://github.com/QuanKing20/Federalis/pull/566) | Honor vice-presidential tie breaks on Fed chair confirmations | `candidate-qa/hourly-fed-confirmation-tie.cjs` |
| [#567](https://github.com/QuanKing20/Federalis/pull/567) | Honor legislative confirmation votes for NPC cabinet nominees | `candidate-qa/hourly-confirmation-player-vote.cjs` |
| [#568](https://github.com/QuanKing20/Federalis/pull/568) | Attribute court penalties to executive order authors | `candidate-qa/hourly-order-attribution.cjs` |
| [#569](https://github.com/QuanKing20/Federalis/pull/569) | Settle returned legislative favors at the actual vote | `candidate-qa/hourly-favor-rollcall.cjs` |
| [#586](https://github.com/QuanKing20/Federalis/pull/586) | End active mentorship after a mentor dies | `candidate-qa/hourly-deceased-mentor.cjs` |
| [#588](https://github.com/QuanKing20/Federalis/pull/588) | Prevent deceased sponsors from participating in community projects | `candidate-qa/hourly-project-sponsor-lifecycle.cjs` |
| [#589](https://github.com/QuanKing20/Federalis/pull/589) | End crew rival decisions when their organizer retires | `candidate-qa/hourly-crew-rival-receipts.cjs` |
| [#590](https://github.com/QuanKing20/Federalis/pull/590) | Prevent spending on closed or completed citizen petition drives | `candidate-qa/hourly-petition-action-window.cjs` |
| [#591](https://github.com/QuanKing20/Federalis/pull/591) | Prevent spending schedule slots on closed higher-office petitions | `candidate-qa/hourly-higher-petition-window.cjs` |
| [#596](https://github.com/QuanKing20/Federalis/pull/596) | Prevent committee refusals from fulfilling constituent pledges | `candidate-qa/hourly-pledge-markup.cjs` |
| [#605](https://github.com/QuanKing20/Federalis/pull/605) | Bound justice clearance under cumulative police funding | `candidate-qa/hourly-justice-clearance.cjs` |
| [#611](https://github.com/QuanKing20/Federalis/pull/611) | Prevent stale mentorship and campaign invitations after NPC death | `candidate-qa/hourly-network-invitation-lifecycle.cjs` |
| [#618](https://github.com/QuanKing20/Federalis/pull/618) | Prevent duplicate interest-group endorsements in grassroots campaigns | `candidate-qa/hourly-grassroots-endorsement.cjs` |
| [#624](https://github.com/QuanKing20/Federalis/pull/624) | Preserve staggered state legislative seat classes after NPC turnover | `candidate-qa/hourly-npc-seat-class.cjs` |
| [#626](https://github.com/QuanKing20/Federalis/pull/626) | Correct prison spending signals in legislative voting | `candidate-qa/hourly-prison-spending-belief.cjs` |
| [#627](https://github.com/QuanKing20/Federalis/pull/627) | Cancel stale special elections after seat turnover | `candidate-qa/hourly-special-election-vacancy.cjs` |
| [#629](https://github.com/QuanKing20/Federalis/pull/629) | Prevent NPC fiscal deals from reversing tax direction | `candidate-qa/hourly-npc-tax-direction.cjs` |
| [#630](https://github.com/QuanKing20/Federalis/pull/630) | Prevent courts from restoring expired delayed laws | `candidate-qa/hourly-expired-court-restoration.cjs` |
| [#631](https://github.com/QuanKing20/Federalis/pull/631) | End co-sponsorship debts when a participant dies | `candidate-qa/hourly-deceased-cosponsor-debts.cjs` |
| [#635](https://github.com/QuanKing20/Federalis/pull/635) | Prevent visits and calls to deceased political contacts | `candidate-qa/hourly-deceased-network-contact.cjs` |
| [#639](https://github.com/QuanKing20/Federalis/pull/639) | Stop passive petition gains after filing closes or qualification | `candidate-qa/hourly-passive-petition-window.cjs` |
| [#853](https://github.com/QuanKing20/Federalis/pull/853) | Prevent duplicate Senate appointees after chamber changes | `tests/hourly-senate-appointee.test.js` |
| [#862](https://github.com/QuanKing20/Federalis/pull/862) | Correct community project opening credit and sponsor attendance | `tests/hourly-project-opening-credit.test.js` |
| [#904](https://github.com/QuanKing20/Federalis/pull/904) | Poll the officeholder's actual re-election cycle | `tests/hourly-held-seat-poll.test.js` |
| [#911](https://github.com/QuanKing20/Federalis/pull/911) | Resolve crew poaching decisions directly from the story inbox | `tests/hourly-story-inbox-options.test.js` |
| [#922](https://github.com/QuanKing20/Federalis/pull/922) | Price federal grant proposals at their actual bounded rates | `tests/hourly-federal-grant-estimate.test.js` |
| [#928](https://github.com/QuanKing20/Federalis/pull/928) | Gameplay • honor deterministic presidential electoral ties | `tests/hourly-presidential-tie.test.js` |
| [#932](https://github.com/QuanKing20/Federalis/pull/932) | Forecast campaign investments through the actual primary date | `tests/hourly-primary-forecast-calendar.test.js` |
| [#933](https://github.com/QuanKing20/Federalis/pull/933) | Honor legislative election of state justices | `tests/hourly-legislative-justice-selection.test.js` |
| [#940](https://github.com/QuanKing20/Federalis/pull/940) | Gameplay • close late co-sponsorship requests when obligation lapses | `tests/hourly-cosponsor-expiry.test.js` |
| [#941](https://github.com/QuanKing20/Federalis/pull/941) | Gameplay • retire executive invitations when the player leaves executive office | `tests/hourly-executive-invitation-office.test.js` |
| [#943](https://github.com/QuanKing20/Federalis/pull/943) | Prevent stale vice presidential ambition decisions | `tests/hourly-vp-lifecycle.test.js` |
| [#948](https://github.com/QuanKing20/Federalis/pull/948) | Prevent local fight requests to deceased representatives | `tests/hourly-local-fight-contact.test.js` |
| [#968](https://github.com/QuanKing20/Federalis/pull/968) | Exclude active electoral rivals from endorsement targets | `tests/hourly-active-candidate-endorsement.test.js` |
| [#975](https://github.com/QuanKing20/Federalis/pull/975) | Prevent new personal co-sponsorship with deceased sponsors | `tests/hourly-deceased-cosponsor.test.js` |
| [#983](https://github.com/QuanKing20/Federalis/pull/983) | Do not charge the state twice for the initiating insurance storm | `tests/hourly-insurance-second-storm.test.js` |
| [#988](https://github.com/QuanKing20/Federalis/pull/988) | Honor Senate tie breaks on conference reports | `tests/hourly-conference-vp-tie.test.js` |
| [#994](https://github.com/QuanKing20/Federalis/pull/994) | Honor campaign manager rest and retirement during quarterly programs | `tests/hourly-crew-manager-availability.test.js` |
| [#995](https://github.com/QuanKing20/Federalis/pull/995) | Keep welfare pledges tied to their actual program area | `tests/hourly-pledge-program-area.test.js` |
| [#997](https://github.com/QuanKing20/Federalis/pull/997) | Credit signature issues only for enacted provisions | `tests/hourly-signature-final-text.test.js` |
| [#998](https://github.com/QuanKing20/Federalis/pull/998) | Attribute War Powers approval to the President, not unrelated officeholders | `tests/hourly-foreign-accountability.test.js` |
| [#1000](https://github.com/QuanKing20/Federalis/pull/1000) | Direct crisis calls to the sitting governor | `tests/hourly-crisis-governor.test.js` |
| [#1001](https://github.com/QuanKing20/Federalis/pull/1001) | Reject stale junior mentorship invitations outside the current chamber | `tests/hourly-mentee-chamber.test.js` |
| [#1006](https://github.com/QuanKing20/Federalis/pull/1006) | Prevent attacks on unavailable candidate forum opponents | `tests/hourly-forum-opponent.test.js` |
| [#1013](https://github.com/QuanKing20/Federalis/pull/1013) | Reject explicit zero-percent permitting reforms | `tests/hourly-energy-permit-zero.test.js` |
| [#1016](https://github.com/QuanKing20/Federalis/pull/1016) | Prevent misinterpreted absolute regulation targets and no-op bills | `tests/hourly-regulation-target.test.js` |
| [#1027](https://github.com/QuanKing20/Federalis/pull/1027) | Enforce NPC wage uniformity agenda eligibility | `tests/hourly-wage-uniformity-eligibility.test.js` |
| [#1035](https://github.com/QuanKing20/Federalis/pull/1035) | Prevent renewal of unstarted sector relief programs | `tests/hourly-sector-aid-lifecycle.test.js` |
| [#426](https://github.com/QuanKing20/Federalis/pull/426) | Stop campaign activity and payroll after a missed filing deadline | `tests/hourly-filing-deadline.test.js` |
| [#433](https://github.com/QuanKing20/Federalis/pull/433) | Honor resting volunteers in community projects | `tests/hourly-project-crew-rest.test.js` |
| [#435](https://github.com/QuanKing20/Federalis/pull/435) | Respect volunteer rest in grassroots story decisions | `tests/hourly-crew-delegation-rest.test.js` |
| [#436](https://github.com/QuanKing20/Federalis/pull/436) | Enforce federal election calendar for House incumbents | `tests/hourly-federal-reelection-calendar.test.js` |
| [#441](https://github.com/QuanKing20/Federalis/pull/441) | Stop former governors receiving new gubernatorial events | `tests/hourly-governor-transition.test.js` |
| [#450](https://github.com/QuanKing20/Federalis/pull/450) | Preserve resolved federal budgets across fiscal-year rollover | `tests/hourly-player-federal-budget.test.js` |
| [#451](https://github.com/QuanKing20/Federalis/pull/451) | Preserve temporary federal tax expirations | `tests/hourly-tax-jurisdiction-expiry.test.js` |
| [#496](https://github.com/QuanKing20/Federalis/pull/496) | Preserve paid ballot access when returning to a filed campaign | `candidate-qa/hourly-filed-ballot-return.cjs` |
| [#583](https://github.com/QuanKing20/Federalis/pull/583) | Preserve incumbent campaigns after a refused race change | `candidate-qa/hourly-rejected-race-sitout.cjs` |
| [#628](https://github.com/QuanKing20/Federalis/pull/628) | Preserve federal tax rates when delayed relief expires | `candidate-qa/hourly-federal-tax-clamp.cjs` |
| [#642](https://github.com/QuanKing20/Federalis/pull/642) | CH153: desktop playtest fixes (People at short windows, Chamber Open profile) | `tests/people-short-window.test.js` |
| [#650](https://github.com/QuanKing20/Federalis/pull/650) | CH153: explain the empty crew panel for a new citizen | `tests/crew-empty-panel.test.js` |
| [#653](https://github.com/QuanKing20/Federalis/pull/653) | CH153: return to the top when the first-day briefing is dismissed | `tests/first-day-scroll.test.js` |
| [#657](https://github.com/QuanKing20/Federalis/pull/657) | CH153: show the first choice of a waiting story on short windows | `tests/story-first-choice.test.js` |
| [#659](https://github.com/QuanKing20/Federalis/pull/659) | CH153: show Volunteers as a whole number in the header | `tests/volunteers-chip.test.js` |
| [#663](https://github.com/QuanKing20/Federalis/pull/663) | Stories: say how much money is still cut when the federal dispute ends | `candidate-qa/hourly-story-outcomes.cjs` |
| [#667](https://github.com/QuanKing20/Federalis/pull/667) | Stories: the press profile ending says what you did | `candidate-qa/hourly-press-profile.cjs` |
| [#669](https://github.com/QuanKing20/Federalis/pull/669) | Stories: an unattended court ruling grows the agency backlog | `candidate-qa/hourly-ruling-guidance.cjs` |
| [#672](https://github.com/QuanKing20/Federalis/pull/672) | CH153: approving a proposed rule now finalizes it | `tests/rule-approve.test.js` |
| [#674](https://github.com/QuanKing20/Federalis/pull/674) | Stories: the housing ending names the steps you took | `candidate-qa/hourly-housing-ending.cjs`, `candidate-qa/hourly-waiting-not-acting.cjs` |
| [#675](https://github.com/QuanKing20/Federalis/pull/675) | CH153: signature desk shows the choice and what a veto will meet | `tests/signature-desk-feedback.test.js` |
| [#676](https://github.com/QuanKing20/Federalis/pull/676) | CH153: open the budget desk from its decision | `tests/budget-desk-open.test.js` |
| [#680](https://github.com/QuanKing20/Federalis/pull/680) | Stories: a legislator can hold a hearing on a failing structure | `candidate-qa/hourly-inspection-hearing.cjs` |
| [#681](https://github.com/QuanKing20/Federalis/pull/681) | Stories: a housing hearing acts on the Housing department backlog | `candidate-qa/hourly-housing-hearing.cjs` |
| [#682](https://github.com/QuanKing20/Federalis/pull/682) | CH153: unfunded budget steps weigh on deficit-minded members (balance, easy to drop) | `tests/budget-deficit.test.js` |
| [#683](https://github.com/QuanKing20/Federalis/pull/683) | CH153: outbreak mandates now cost jobs as the text says (balance fix) | `tests/outbreak-tradeoff.test.js` |
| [#684](https://github.com/QuanKing20/Federalis/pull/684) | Name and record the independent who steps aside on a ballot petition | `tests/independent-line.test.js` |
| [#685](https://github.com/QuanKing20/Federalis/pull/685) | Stories: the energy employer ending says why it stayed or left | `candidate-qa/hourly-energy-ending.cjs` |
| [#687](https://github.com/QuanKing20/Federalis/pull/687) | Stories: the grid story names your steps; legislators can hurry permits | `candidate-qa/hourly-grid-story.cjs` |
| [#693](https://github.com/QuanKing20/Federalis/pull/693) | Stories: the plant fight ending gives the opposition level and your steps | `candidate-qa/hourly-plant-ending.cjs` |
| [#694](https://github.com/QuanKing20/Federalis/pull/694) | Stories: the corruption ending states the outcome and your steps | `candidate-qa/hourly-corruption-ending.cjs` |
| [#696](https://github.com/QuanKing20/Federalis/pull/696) | Stories: the plant-closing ending says what the company did and what you did | `candidate-qa/hourly-closing-ending.cjs` |
| [#699](https://github.com/QuanKing20/Federalis/pull/699) | Campaign tile: shorten the town hall description so it fits three lines | `tests/town-hall-tile.test.js` |
| [#702](https://github.com/QuanKing20/Federalis/pull/702) | Election night: a legislator who lost their seat is no longer told they keep it | `tests/lost-seat-text.test.js` |
| [#706](https://github.com/QuanKing20/Federalis/pull/706) | Office desk: say why a rally is unavailable and where to raise funds | `tests/rally-funds-note.test.js` |
| [#713](https://github.com/QuanKing20/Federalis/pull/713) | Stories: an ally story that ends because someone left says who left | `candidate-qa/hourly-ally-ending.cjs` |
| [#729](https://github.com/QuanKing20/Federalis/pull/729) | A first-time US House candidate with some standing is an Underdog, not a Long shot | `tests/viability-label.test.js` |
| [#730](https://github.com/QuanKing20/Federalis/pull/730) | Settle endorsements by their election result | `tests/endorse-settle.test.js` |
| [#736](https://github.com/QuanKing20/Federalis/pull/736) | Economy explanation: leave out zero terms | `tests/econ-why-zero.test.js` |
| [#692](https://github.com/QuanKing20/Federalis/pull/692) | Announce a chamber that changes hands and what it means for the player | `tests/chamber-swing.test.js` |
| [#710](https://github.com/QuanKing20/Federalis/pull/710) | Comeback episodes: no repeated openers, name why you are out and your last move | `tests/comeback-text.test.js` |
| [#715](https://github.com/QuanKing20/Federalis/pull/715) | Chair offers must pass the chair's own test; say plainly when none will | `tests/chair-honest-offer.test.js` |
| [#754](https://github.com/QuanKing20/Federalis/pull/754) | Issue moments: another issue becomes the story of the race | `tests/issue-moments.test.js` |
| [#756](https://github.com/QuanKing20/Federalis/pull/756) | Executive orders are reviewed two quarters later | `tests/order-followup.test.js` |
| [#783](https://github.com/QuanKing20/Federalis/pull/783) | Opening: portrait filters and Pick for me, design switches in Settings | `tests/opening-1225.test.js` |
| [#797](https://github.com/QuanKing20/Federalis/pull/797) | Wide screens: candidates side by side, story pairs, two-column provisions | `tests/midcareer-1225.test.js` |
| [#884](https://github.com/QuanKing20/Federalis/pull/884) | Desktop integration • eligible State House districts, state colors and Poll Watch | `tests/hourly-staggered-recruitment.test.js` |
| [#939](https://github.com/QuanKing20/Federalis/pull/939) | Desktop • preserve report scroll while sticky dossier metric retains focus | `tests/desktop-header-focus-scroll.test.js` |
| [#951](https://github.com/QuanKing20/Federalis/pull/951) | Desktop • prepare Chamber, Justice and Courts on entry and correct incumbent election timing | `tests/bar-own-election.test.js` |
| [#956](https://github.com/QuanKing20/Federalis/pull/956) | Reconcile bounded belief caches with roster lifecycle and Windows packaging | `tests/desktop-career-cache-release.test.js` |
| [#814](https://github.com/QuanKing20/Federalis/pull/814) | Vary shared stories by state, record and verdict | `tests/office-law-evidence.test.js`, `tests/storylines.test.js` |
| [#1055](https://github.com/QuanKing20/Federalis/pull/1055) | Check eligibility before delegating a community project | `tests/hourly-project-crew-availability.test.js` |
| [#640](https://github.com/QuanKing20/Federalis/pull/640) | Stories: correct next-election label and special-election win text | `candidate-qa/hourly-filing-off-cycle.cjs`, `candidate-qa/hourly-stories-election-label.cjs`, `candidate-qa/hourly-legacy-void-promise.cjs` |
| [#644](https://github.com/QuanKing20/Federalis/pull/644) | Deals: stop offering trades and pledges on bills the chair will never hear (draft) | `tests/deal-payoff.test.js` |
| [#648](https://github.com/QuanKing20/Federalis/pull/648) | CH153: Elections race card shows its brief when clicked | `tests/elections-card-reveal.test.js`, `tests/state-default-tabs.test.js` |
| [#649](https://github.com/QuanKing20/Federalis/pull/649) | Elections: explain your result as circumstances versus campaign levers | `candidate-qa/hourly-race-explanation.cjs` |
| [#652](https://github.com/QuanKing20/Federalis/pull/652) | Office: lead with local work when the seat is off-cycle; advance message matches the desk | `candidate-qa/hourly-first-steps.cjs` |
| [#665](https://github.com/QuanKing20/Federalis/pull/665) | CH153: open Chamber and People on the chamber that fits the office | `tests/home-chamber.test.js` |
| [#666](https://github.com/QuanKing20/Federalis/pull/666) | CH153: do not let an order in force be signed again | `tests/order-no-duplicate.test.js` |
| [#668](https://github.com/QuanKing20/Federalis/pull/668) | CH153: say why the Senate rejected a nominee | `tests/confirmation-reason.test.js` |
| [#671](https://github.com/QuanKing20/Federalis/pull/671) | CH153: report a veto override as an override | `tests/override-news-text.test.js` |
| [#677](https://github.com/QuanKing20/Federalis/pull/677) | CH153: budget desk explains why a chamber would not pass the draft | `tests/budget-why.test.js` |
| [#678](https://github.com/QuanKing20/Federalis/pull/678) | Stories: waiting no longer counts as acting | `candidate-qa/hourly-waiting-not-acting.cjs` |
| [#686](https://github.com/QuanKing20/Federalis/pull/686) | Law outcome review: match the true effect and say when a result is within the normal swing | `tests/law-review-accuracy.test.js` |
| [#691](https://github.com/QuanKing20/Federalis/pull/691) | Warn the player when the executive would veto their bill | `tests/veto-notice.test.js` |
| [#695](https://github.com/QuanKing20/Federalis/pull/695) | Let a scaled-back or pilot bill ask less of an executive who would veto it | `tests/size-aware-signature.test.js` |
| [#697](https://github.com/QuanKing20/Federalis/pull/697) | Remember a governor's or President's decision on a bill | `tests/exec-decision-echo.test.js` |
| [#698](https://github.com/QuanKing20/Federalis/pull/698) | Expire a governor's briefings when the player becomes President | `tests/stale-exec-items.test.js` |
| [#701](https://github.com/QuanKing20/Federalis/pull/701) | Tell the player what low experience costs in the presidential race | `tests/experience-note.test.js` |
| [#717](https://github.com/QuanKing20/Federalis/pull/717) | Letters: spread constituent letters across writers | `candidate-qa/hourly-letter-rotation.cjs` |
| [#718](https://github.com/QuanKing20/Federalis/pull/718) | Executives pick fewer fights: fewer vetoes of override-proof bills | `tests/veto-fights.test.js` |
| [#720](https://github.com/QuanKing20/Federalis/pull/720) | Stories: a decision you put off says so when it comes back | `candidate-qa/hourly-story-return.cjs` |
| [#723](https://github.com/QuanKing20/Federalis/pull/723) | Casework: report back on cases the office takes | `tests/casework-result.test.js` |
| [#724](https://github.com/QuanKing20/Federalis/pull/724) | Campaign buttons forecast a purchase and say early money fades | `tests/ad-outlook.test.js` |
| [#725](https://github.com/QuanKing20/Federalis/pull/725) | Law review news: remove the doubled 'but' in the six-quarter line | `candidate-qa/hourly-review-wording.cjs` |
| [#726](https://github.com/QuanKing20/Federalis/pull/726) | Wording: one year, and a level debate is a draw | `candidate-qa/hourly-small-wording.cjs` |
| [#727](https://github.com/QuanKing20/Federalis/pull/727) | Wording: run-together bill titles, equal-number comparison, Next: Next | `tests/wording-sweep.test.js` |
| [#728](https://github.com/QuanKing20/Federalis/pull/728) | Executive desk card: stop showing two Your desk headings | `tests/exec-desk-kicker.test.js` |
| [#740](https://github.com/QuanKing20/Federalis/pull/740) | New officeholders start with the office budget | `tests/new-office-budget.test.js` |
| [#660](https://github.com/QuanKing20/Federalis/pull/660) | Calendar: show one correct next election for players with no seat | `candidate-qa/hourly-next-election-date.cjs` |
| [#688](https://github.com/QuanKing20/Federalis/pull/688) | Show each nominee's confirmation outlook on the court vacancy item | `tests/court-vacancy-outlook.test.js` |
| [#704](https://github.com/QuanKing20/Federalis/pull/704) | First day: honest inbox step, step buttons, rail shortcuts not read as counts | `tests/first-day-steps.test.js` |
| [#836](https://github.com/QuanKing20/Federalis/pull/836) | Executives: first-day briefing, department-head roles and chamber summary written for a governor or President | `tests/exec-first-day.test.js` |
| [#838](https://github.com/QuanKing20/Federalis/pull/838) | Cabinet keeps its own party; dispute cards show cost and legal risk | `tests/dispute-costs.test.js`, `tests/cabinet-own-party.test.js` |
| [#849](https://github.com/QuanKing20/Federalis/pull/849) | Court fixes from Freebuff (nominee age, precedent, tenure rules, elected justices) | `tests/court-consensus-vm.test.js`, `tests/court-nominee-age.test.js`, `tests/chamber-swing-vm.test.js`, `tests/court-elected-justice-text.test.js`, `tests/court-legislative-election-text.test.js`, `tests/court-precedent-reversal.test.js`, `tests/court-initial-elected-bench.test.js`, `tests/court-retirement-age.test.js` |
| [#855](https://github.com/QuanKing20/Federalis/pull/855) | CH154 — combined runtime, Senate and court correctness candidate with legacy-save guard | `tests/ch154-court-consensus-vm.test.js`, `tests/ch154-confirmation-wording.test.js`, `tests/ch154-runtime-dependencies.test.js`, `tests/ch154-court-legacy-precedent.test.js`, `tests/ch154-senate-stale-shortlist.test.js` |
| [#858](https://github.com/QuanKing20/Federalis/pull/858) | CH155 — legacy save packing performance and exact determinism checks | `tests/ch155-pack-checksum.test.js`, `tests/ch155-deterministic-power.test.js` |
| [#860](https://github.com/QuanKing20/Federalis/pull/860) | Integrate six regression fixes on the combined desktop candidate and preserve package pins | `tests/integration-court-consensus.test.js`, `tests/court-consensus.test.js`, `tests/lieutenant-governor.test.js`, `tests/integration-chamber-swing.test.js` |
| [#750](https://github.com/QuanKing20/Federalis/pull/750) | President disaster-aid aftermath and audit | `tests/aid-aftermath.test.js` |
| [#753](https://github.com/QuanKing20/Federalis/pull/753) | Dismissed officials react two quarters later | `tests/fired-official.test.js` |
| [#762](https://github.com/QuanKing20/Federalis/pull/762) | Accuracy fixes, scene ledger with gate test, round 2 paintings | `tests/scene-accuracy.test.js` |
| [#765](https://github.com/QuanKing20/Federalis/pull/765) | Election night: the call (party light, win/loss tone, reduced-motion safe) | `tests/election-night-agreement.test.js`, `tests/election-night-call.test.js` |
| [#770](https://github.com/QuanKing20/Federalis/pull/770) | Correct election-night wording about taking the oath | `tests/handover-wording.test.js` |
| [#771](https://github.com/QuanKing20/Federalis/pull/771) | Taking office becomes a moment (sworn in / re-elected) | `tests/office-moment.test.js` |
| [#776](https://github.com/QuanKing20/Federalis/pull/776) | Make the approved-aid audit differ between worlds | `tests/aid-aftermath.test.js` |
| [#777](https://github.com/QuanKing20/Federalis/pull/777) | Losing a race becomes a moment (defeat card) | `tests/office-moment.test.js` |
| [#780](https://github.com/QuanKing20/Federalis/pull/780) | Data pass 2: real unemployment, minimum wage and primary runoffs | `tests/clemency.test.js`, `tests/governor-age.test.js`, `tests/court-selection.test.js`, `tests/emergency-duration.test.js`, `tests/law-baseline.test.js`, `tests/deal-chair.test.js`, `tests/relief-fund.test.js`, `tests/primary-runoff.test.js`, `tests/standing-staff.test.js`, `tests/stall-warning.test.js` |
| [#796](https://github.com/QuanKing20/Federalis/pull/796) | Line-item veto desk for player governors, with override | `tests/line-item-veto.test.js` |
| [#1024](https://github.com/QuanKing20/Federalis/pull/1024) | Fix dead buttons after a loss and in stalled-bill warnings | `tests/lost-seat-letters.test.js` |
| [#1025](https://github.com/QuanKing20/Federalis/pull/1025) | Vary and space out governor attack headlines | `tests/governor-headlines.test.js` |
| [#819](https://github.com/QuanKing20/Federalis/pull/819) | Chamber: who decides your next bill, as likelihoods | `tests/chair-outlook.test.js` |
| [#831](https://github.com/QuanKing20/Federalis/pull/831) | Justice, Nation and Press get their own centerpieces | `tests/centerpiece4-1225.test.js` |
| [#843](https://github.com/QuanKing20/Federalis/pull/843) | Faces and maps where they tell the player something (Laws, Press, Office, Economy, Energy) | `tests/faces2-1225.test.js` |
| [#880](https://github.com/QuanKing20/Federalis/pull/880) | Poll Watch • show the gap to the strongest rival and reject inconsistent ballot trends | `tests/desktop-poll-standing.test.js` |
| [#891](https://github.com/QuanKing20/Federalis/pull/891) | Energy • reconcile source shares and handle zero generation on the actual CH76 grid | `tests/desktop-generation-display.test.js` |
| [#923](https://github.com/QuanKing20/Federalis/pull/923) | Desktop • fix term-limit bypass, restore 50-state Justice and correct tied indicators | `tests/desktop-tenure-reports.test.js` |
| [#966](https://github.com/QuanKing20/Federalis/pull/966) | Faster first bills for pressed, widely backed majority-party bills | `tests/first-bill-pace.test.js` |
| [#974](https://github.com/QuanKing20/Federalis/pull/974) | Test budget formatting semantics, not the old implementation | `tests/grammar-helpers.test.js` |
| [#982](https://github.com/QuanKing20/Federalis/pull/982) | Model New Jersey's initial judicial term and reappointment | `tests/nj-court-reappointment.test.js` |
| [#878](https://github.com/QuanKing20/Federalis/pull/878) | CH160A: desktop graphics and interaction polish (draft) | `tests/ch160a-desktop-polish.test.js` |
| [#879](https://github.com/QuanKing20/Federalis/pull/879) | CH161C — integrate Buff 1 campaign-first layout, Justice strip and desktop zoom polish | `tests/ch160a-desktop-polish.test.js` |
| [#970](https://github.com/QuanKing20/Federalis/pull/970) | Apply verified state supreme court retirement and term rules for all 50 states | `tests/court-retirement-all-states.test.js` |
| [#982](https://github.com/QuanKing20/Federalis/pull/982) | Model New Jersey's initial judicial term and reappointment | `tests/nj-court-reappointment.test.js` |
| [#1005](https://github.com/QuanKing20/Federalis/pull/1005) | Judge retirement rules: second source check and Arkansas benefit text | `tests/court-retirement-all-states.test.js` |
| [#852](https://github.com/QuanKing20/Federalis/pull/852) | Restore three missing desktop resources and catch incomplete launcher inventories | `candidate-qa/preview-resource-coverage.cjs` |
| [#854](https://github.com/QuanKing20/Federalis/pull/854) | CH154 — runtime resource repair + resilient Senate appointment decisions (combined QA candidate) | `tests/hourly-senate-appointee.test.js`, `tests/ch154-senate-stale-shortlist.test.js`, `tests/ch154-runtime-dependencies.test.js` |
| [#865](https://github.com/QuanKing20/Federalis/pull/865) | CH157 — correct lawbook chart accuracy, compact layout and browser confirmation fixture | `candidate-qa/ch157-lawbook-geometry.cjs` |
| [#1007](https://github.com/QuanKing20/Federalis/pull/1007) | Keep the out-of-office rebuild desk open with diminishing returns | `tests/comeback-continuity.test.js` |
| [#1008](https://github.com/QuanKing20/Federalis/pull/1008) | Make rebuild paths bank different campaign assets | `tests/comeback-continuity.test.js` |
| [#1028](https://github.com/QuanKing20/Federalis/pull/1028) | Choices that matter: costed casework, group follow-ups, decisive votes, notices | `tests/meaningful-choices.test.js` |
| [#1029](https://github.com/QuanKing20/Federalis/pull/1029) | Out of office: a named rival and a filing scoreboard | `tests/rival-out-of-office.test.js`, `tests/standing-staff.test.js` |
| [#1002](https://github.com/QuanKing20/Federalis/pull/1002) | Road chart: clearer wording for races within reach | `tests/centerpiece3-1225.test.js` |
| [#1009](https://github.com/QuanKing20/Federalis/pull/1009) | First-bill coach, consent route for minority first bills, first-passage moment | `tests/national-tide.test.js`, `tests/first-bill-coach.test.js`, `tests/first-bill-pace.test.js` |
| [#1010](https://github.com/QuanKing20/Federalis/pull/1010) | Make the big moments cinematic: moment cards and election night | `tests/moments-1227.test.js` |
| [#1012](https://github.com/QuanKing20/Federalis/pull/1012) | Chamber: put the seating plan first | `tests/leaders-surname-1227.test.js`, `tests/office-district-1227.test.js`, `tests/versus-1227.test.js` |
| [#1014](https://github.com/QuanKing20/Federalis/pull/1014) | Graphics: Laws leads with rules in force; Stories lead case and side-by-side closed cases | `tests/drafting-starters-1227.test.js`, `tests/screens2-1227.test.js` |
| [#1015](https://github.com/QuanKing20/Federalis/pull/1015) | Graphics: Drafting bill as a printed page with analysis beside it | `tests/bill-document-1227.test.js` |
| [#1017](https://github.com/QuanKing20/Federalis/pull/1017) | Graphics: History leads with your record in numbers | `tests/history-record-1227.test.js` |
| [#1018](https://github.com/QuanKing20/Federalis/pull/1018) | Graphics: Press front page on newsprint; People trust meters | `tests/press-people-1227.test.js`, `tests/bill-document-1227.test.js` |
| [#1020](https://github.com/QuanKing20/Federalis/pull/1020) | Nation scorecards and compact Courts bench cards | `tests/nation-courts-1227.test.js` |
| [#1034](https://github.com/QuanKing20/Federalis/pull/1034) | Fix Executive cabinet test: acting-head placeholder is not a missing face | `tests/screens2-1227.test.js` |
| [#894](https://github.com/QuanKing20/Federalis/pull/894) | Elections • show the correct seats, filing requirements and term limits | `tests/desktop-election-road.test.js` |
| [#896](https://github.com/QuanKing20/Federalis/pull/896) | Combined desktop • correct election calendars on the roster and power grid audit | `tests/desktop-election-road.test.js` |
| [#899](https://github.com/QuanKing20/Federalis/pull/899) | Desktop • exclude barred governor races from recommendations and eliminate roster label reflows | `tests/desktop-election-road.test.js` |
| [#905](https://github.com/QuanKing20/Federalis/pull/905) | Desktop • show live chamber majorities, committee peers, payroll risk and election briefs | `tests/desktop-career-paths.test.js` |
| [#920](https://github.com/QuanKing20/Federalis/pull/920) | Small polish from a new player's seat | `tests/stories-header-honest.test.js`, `tests/laws-singular.test.js`, `tests/people-show-all.test.js`, `tests/stalled-bill-guidance.test.js` |
| [#936](https://github.com/QuanKing20/Federalis/pull/936) | Court polish: bench card label once, state confirmation wording | `tests/court-bench-card-label.test.js`, `tests/confirmation-reason.test.js` |
| [#989](https://github.com/QuanKing20/Federalis/pull/989) | Desktop integration: insurance recurrence, record accuracy and bounded coalition rendering | `tests/desktop-record-accuracy-1227.test.js` |
| [#990](https://github.com/QuanKing20/Federalis/pull/990) | Integrate Senate conference tie-break and truthful recorded-division displays | `tests/desktop-rollcall-record-1227.test.js` |
| [#877](https://github.com/QuanKing20/Federalis/pull/877) | Career setup • explain the three-promise limit without losing focus | `candidate-qa/desktop-platform-limit.cjs` |
| [#900](https://github.com/QuanKing20/Federalis/pull/900) | Desktop • keep full campaign outreach consequences readable in the expanded file | `candidate-qa/desktop-campaign-tiles.cjs` |
| [#902](https://github.com/QuanKing20/Federalis/pull/902) | Desktop • keep orders available during nominations and stop repeat signing prompts | `tests/order-no-duplicate.test.js` |
| [#1064](https://github.com/QuanKing20/Federalis/pull/1064) | Preserve existing federal deficit cuts in annual NPC appropriations | `tests/hourly-npc-appropriation-bounds.test.js` |
| [#1070](https://github.com/QuanKing20/Federalis/pull/1070) | Reject fractional prison bed counts in state legislation | `tests/hourly-prison-bed-count.test.js` |
| [#881](https://github.com/QuanKing20/Federalis/pull/881) | Career setup • match state lean colors and verify keyboard focus | `candidate-qa/desktop-state-focus.cjs` |
| [#885](https://github.com/QuanKing20/Federalis/pull/885) | Desktop integration • eligible staggered races, state selection and verified launcher | `candidate-qa/desktop-state-focus.cjs`, `tests/hourly-staggered-recruitment.test.js` |
| [#886](https://github.com/QuanKing20/Federalis/pull/886) | Desktop • restore Project vote beside co-sign and improve small labels | `candidate-qa/desktop-vote-visibility.cjs` |
| [#887](https://github.com/QuanKing20/Federalis/pull/887) | People • keep the selected row focused after a rapid search and sort | `candidate-qa/desktop-roster-navigation.cjs` |
| [#889](https://github.com/QuanKing20/Federalis/pull/889) | Combined desktop • Chamber voting, People focus, ballot eligibility and polling | `candidate-qa/desktop-roster-navigation.cjs` |
| [#901](https://github.com/QuanKing20/Federalis/pull/901) | Desktop • isolate roster responsiveness checks on a clean runner | `candidate-qa/desktop-roster-navigation.cjs`, `candidate-qa/desktop-chamber-roster.cjs`, `candidate-qa/ch153-people-search-performance.cjs`, `candidate-qa/ch154b-roster-fill-regression.cjs`, `candidate-qa/ch156-runtime-http.cjs` |
| [#903](https://github.com/QuanKing20/Federalis/pull/903) | Desktop • run the complete isolated roster suite on the combined executive fixes | `candidate-qa/desktop-roster-navigation.cjs`, `candidate-qa/desktop-chamber-roster.cjs`, `candidate-qa/ch153-people-search-performance.cjs`, `candidate-qa/ch154b-roster-fill-regression.cjs`, `candidate-qa/ch156-runtime-http.cjs`, `candidate-qa/ch153-ch79-incremental.cjs` |
| [#906](https://github.com/QuanKing20/Federalis/pull/906) | Desktop • show committee majorities and speed up People filters and keyboard navigation | `candidate-qa/desktop-chamber-roster.cjs` |
| [#908](https://github.com/QuanKing20/Federalis/pull/908) | Desktop • illustrated career opening, office actions, ballot calendar, judicial portraits and live energy mix | `candidate-qa/desktop-civic-desks.cjs`, `candidate-qa/desktop-energy-display.cjs` |
| [#909](https://github.com/QuanKing20/Federalis/pull/909) | Desktop • prevent ballot brief overlap and show actual generation leaders | `candidate-qa/desktop-energy-display.cjs` |
| [#910](https://github.com/QuanKing20/Federalis/pull/910) | Desktop • bound the civic glow to stop expensive repaints on long screens | `candidate-qa/desktop-roster-navigation.cjs`, `candidate-qa/desktop-chamber-roster.cjs`, `candidate-qa/ch153-people-search-performance.cjs`, `candidate-qa/ch154b-roster-fill-regression.cjs`, `candidate-qa/ch156-runtime-http.cjs`, `candidate-qa/ch153-ch79-incremental.cjs` |
| [#937](https://github.com/QuanKing20/Federalis/pull/937) | Desktop • constant-work Chamber keyboard focus and stable politician identity | `tests/desktop-chamber-seat-focus.test.js` |
| [#981](https://github.com/QuanKing20/Federalis/pull/981) | Drafting desk says who runs the chambers a bill must pass | `tests/draft-chamber-control.test.js` |
| [#984](https://github.com/QuanKing20/Federalis/pull/984) | Integrate drafting chamber clarity and short-desktop graphics fixes | `tests/draft-chamber-control.test.js`, `candidate-qa/ch160a-desktop-polish.cjs` |
| [#123](https://github.com/QuanKing20/Federalis/pull/123) | Correct South Carolina and South Dakota election calendars with version compatibility | `tests/calendar.test.js` |
| [#807](https://github.com/QuanKing20/Federalis/pull/807) | Press prose and Why-you-won chart; Office career timeline and Elections road-ahead | `tests/midcareer-1225.test.js` |
| [#808](https://github.com/QuanKing20/Federalis/pull/808) | Add signature-issue, protégé and Vice President storylines | `tests/storylines.test.js` |
| [#811](https://github.com/QuanKing20/Federalis/pull/811) | Painted banners (law library, archives, economy, campaign HQ, nation) and Economy, Executive, Courts centerpieces | `tests/midcareer-1225.test.js`, `tests/scene-accuracy.test.js` |
| [#817](https://github.com/QuanKing20/Federalis/pull/817) | Governor stories from the state: budget standoff, industry strain, fit gating | `tests/storylines.test.js` |
| [#819](https://github.com/QuanKing20/Federalis/pull/819) | Chamber: who decides your next bill, as likelihoods | `tests/bill-path-1225.test.js`, `tests/chair-outlook.test.js`, `tests/desk-repeats.test.js`, `tests/law-review-accuracy.test.js` |
| [#820](https://github.com/QuanKing20/Federalis/pull/820) | Laws and Stories get their own centerpieces | `tests/midcareer-1225.test.js` |
| [#829](https://github.com/QuanKing20/Federalis/pull/829) | Office: warn before election day while there is time to raise money; slot cost on every button | `tests/office-election-prep.test.js`, `tests/office-slot-labels.test.js` |
| [#831](https://github.com/QuanKing20/Federalis/pull/831) | Justice, Nation and Press get their own centerpieces | `tests/centerpiece4-1225.test.js` |
| [#832](https://github.com/QuanKing20/Federalis/pull/832) | Guide audit: sessions, term limits, runoffs, money, vacancies, clemency, disasters, starting numbers | `tests/guide-governing.test.js` |
| [#833](https://github.com/QuanKing20/Federalis/pull/833) | Shared faces and maps, proven on Chamber, Elections and Executive | `tests/faces-1225.test.js`, `tests/bill-path-1225.test.js` |
| [#835](https://github.com/QuanKing20/Federalis/pull/835) | Guide sweep: fix stale text, merge overlapping topics | `tests/guide-governing.test.js`, `tests/grammar-helpers.test.js`, `tests/encyc.test.js` |
| [#843](https://github.com/QuanKing20/Federalis/pull/843) | Faces and maps where they tell the player something (Laws, Press, Office, Economy, Energy) | `tests/faces2-1225.test.js` |

## Desktop layout checks

Install Playwright Core and set `FEDERALIS_BROWSER` to your Chromium executable if you use a local browser. Run each script below from the repository root with `desktop-preview` as its first argument. For example, `node candidate-qa/desktop-layout/density.cjs desktop-preview` checks four election layouts at two scales and four widths in two states. It also verifies that browsing keeps the save unchanged and a campaign action survives reloading.

| Source | Scenario | Browser check |
| --- | --- | --- |
| [#457](https://github.com/QuanKing20/Federalis/pull/457) | OVER­NIGHT desktop V5 — restore all Chamber graphics choices | `candidate-qa/desktop-layout/v5-layout.cjs` |
| [#458](https://github.com/QuanKing20/Federalis/pull/458) | OVERNIGHT desktop V6 — keep Justice state comparisons readable at large scale | `candidate-qa/desktop-layout/v6-justice.cjs` |
| [#459](https://github.com/QuanKing20/Federalis/pull/459) | OVERNIGHT desktop V7 — responsive Ledger career and command bars | `candidate-qa/desktop-layout/v7-shell.cjs` |
| [#461](https://github.com/QuanKing20/Federalis/pull/461) | OVERNIGHT desktop V8 — readable Energy and History reports | `candidate-qa/desktop-layout/v8-reports.cjs` |
| [#465](https://github.com/QuanKing20/Federalis/pull/465) | CH110 desktop • Align handbook search with Enter and fit enlarged displays | `candidate-qa/desktop-layout/handbook.cjs` |
| [#478](https://github.com/QuanKing20/Federalis/pull/478) | Draft: Elections density on V11 (state each metric once above the moves) | `candidate-qa/desktop-layout/density.cjs` |

## Dispatch keyboard navigation and desktop package checks

Run `node candidate-qa/desktop-layout/v9-dispatch.cjs desktop-preview` to check focus after closing Settings, Tab navigation, and the visibility of status values and controls.

Run `npm run package:check` to verify the inventory and launcher without writing files. The regular Node test suite performs the same check on pull requests. After reviewing changes to existing desktop files, list every changed inventory path relative to `desktop-preview` in one command, for example `npm run package:repin -- src/career.js src/contest.js`. Review the resulting inventory and launcher diff before committing. This command cannot add new files.

| Source | Scenario | Check |
| --- | --- | --- |
| [#462](https://github.com/QuanKing20/Federalis/pull/462) | CH110 V9 • Keep Dispatch status readable at enlarged desktop scales | `candidate-qa/desktop-layout/v9-dispatch.cjs` |
| [#938](https://github.com/QuanKing20/Federalis/pull/938) | Engineering • prevent recurring stale desktop package inventory hashes | `tests/desktop-package-repin.test.js` |

## Career events and player-facing text

Run the Node regression tests from the repository root. For the two browser scans install Playwright Core and run `node --test candidate-qa/generated-text.cjs candidate-qa/ui-grammar.cjs`. The scans check generated news, role-specific screens, labels, tooltips and reference text.

This group also retains negotiation and cabinet tests from #703 and #719, the lost-sponsor scenarios from #722 and the state energy, election and law review checks from #822. These tests cover selected changes from those branches.

| Source | Scenario | Check |
| --- | --- | --- |
| [#705](https://github.com/QuanKing20/Federalis/pull/705) | Balance: NPC court nominees the Senate can confirm | `tests/court-confirmation-balance.test.js`, `tests/court-consensus.test.js`, `tests/court-vacancy-outlook.test.js` |
| [#707](https://github.com/QuanKing20/Federalis/pull/707) | Balance: court news only when it matters, with varied wording | `tests/court-news-quiet.test.js` |
| [#708](https://github.com/QuanKing20/Federalis/pull/708) | Election headlines say what happened; routine other-state races stay out of the news | `tests/election-headlines.test.js` |
| [#709](https://github.com/QuanKing20/Federalis/pull/709) | An NPC President can die in office; the Vice President succeeds | `tests/president-succession.test.js` |
| [#711](https://github.com/QuanKing20/Federalis/pull/711) | Floor calendar: tell the player when the leader has not scheduled their bill (stacked on #658) | `tests/calendar-notice.test.js` |
| [#712](https://github.com/QuanKing20/Federalis/pull/712) | A computer-run Vice President: ties, succession, shown in the Senate | `tests/vice-president.test.js` |
| [#714](https://github.com/QuanKing20/Federalis/pull/714) | After each presidential election, say who governs and what it means | `tests/election-meaning.test.js`, `tests/chamber-swing.test.js` |
| [#721](https://github.com/QuanKing20/Federalis/pull/721) | Veto warning and executive price say what the margin already decides | `tests/veto-notice.test.js`, `tests/size-aware-signature.test.js` |
| [#767](https://github.com/QuanKing20/Federalis/pull/767) | Signing and vetoing become moments (seal and stamp) | `tests/desk-moments.test.js` |
| [#784](https://github.com/QuanKing20/Federalis/pull/784) | Mid-career pass: lawbook and story folds, budget text | `tests/midcareer-1225.test.js` |
| [#800](https://github.com/QuanKing20/Federalis/pull/800) | Write large amounts as billions | `tests/midcareer-1225.test.js` |
| [#804](https://github.com/QuanKing20/Federalis/pull/804) | Graphics review fixes: press face, banners, cards, charts, brief | `tests/midcareer-1225.test.js` |
| [#828](https://github.com/QuanKing20/Federalis/pull/828) | Grammar read-through 2: veto voice, race names, rivalry counts, campaign copy | `tests/guide-governing.test.js`, `candidate-qa/generated-text.cjs` |
| [#840](https://github.com/QuanKing20/Federalis/pull/840) | Grammar: true minus signs, points wording and health care across preview text | `tests/grammar-helpers.test.js`, `tests/ad-outlook.test.js`, `tests/law-review-accuracy.test.js`, `candidate-qa/ui-grammar.cjs` |

## Save recovery and concurrent windows

With Playwright Core installed, run these checks from the repository root using disposable browser profiles.

```sh
node --test candidate-qa/autosave-keeps-career.cjs
node candidate-qa/ch148-two-tab-save-review.cjs desktop-preview
node candidate-qa/desktop-layout/v4-continue.cjs desktop-preview
```

The desktop archive builds on #1065 and the save drawer changes in #1079. When you replay a quarter from an older save, the game keeps the newer autosave before replacing it. Two saves in the same quarter can contain different decisions. The desktop checks the actual saved content before reusing a backup. When no space is available, the game keeps the existing autosave and warns you to export your current career.

The browser cases cover concurrent edits and stale confirmations, manual slots, storage failures, archive capacity, exact recovery and the file storage fallback. The bookmark test checks normal and rollback launches, including the current launcher’s normalization of incomplete profile URLs.

| Source | Scenario | Check |
| --- | --- | --- |
| [#427](https://github.com/QuanKing20/Federalis/pull/427) | OVERNIGHT — Keep desktop saves and renderer active on view-only bookmarks | `tests/overnight-desktop-query.test.js` |
| [#455](https://github.com/QuanKing20/Federalis/pull/455) | OVER­NIGHT desktop v4 — confirm latest saved career across tabs | `candidate-qa/desktop-layout/v4-continue.cjs` |
| [#619](https://github.com/QuanKing20/Federalis/pull/619) | CH148 follow-up: two-tab same-slot save test on packaged desktop #610 | `candidate-qa/ch148-two-tab-save-review.cjs` |

## Scene reviews and desktop behavior

The deal tests cover promises after conference votes, explanations in the digest, committee refusals, stalled bills, favor eligibility and handing a bill to another sponsor. The desktop uses the session deadline in its stall warning and counts each settled promise once.

Use the packaged desktop for the roster checks. Run ch153-people-roster-performance.cjs with the desktop directory and a receipt filename. Append --scaled for a 1152 by 720 viewport at 125% scaling. Both sizes must show all 435 members, allow filtering and opening the final profile, and leave the saved career and random state unchanged.

The Energy banner uses the control room from #846. Justice and Press keep the paintings from #778 with their matching descriptions. The House artwork from #762 includes the earlier frame correction in #743. The scene tests compare every painting with the manifest and check the drawn flag. The governor tests use a state with Senate confirmation, and the law review tests use the packaged desktop model. Browser tests require Playwright.

| Source | Scenario | Check |
| --- | --- | --- |
| [#645](https://github.com/QuanKing20/Federalis/pull/645) | CH153 — skip off-screen People roster row paint | `candidate-qa/ch153-people-roster-performance.cjs` |
| [#647](https://github.com/QuanKing20/Federalis/pull/647) | Deals: conference-vote settlement and reshape-for-the-chair trade (draft, stacked on #644) | `tests/deal-conference.test.js`, `tests/deal-handoff.test.js`, `tests/deal-press.test.js` |
| [#651](https://github.com/QuanKing20/Federalis/pull/651) | Deals: the digest explains why each promise ended (draft, stacked on #647) | `tests/deal-explain.test.js` |
| [#656](https://github.com/QuanKing20/Federalis/pull/656) | Deals: tell the player when a chair refuses a hearing on their bill (draft, stacked on #654) | `tests/deal-chair.test.js` |
| [#658](https://github.com/QuanKing20/Federalis/pull/658) | Tell the player when a chair stalls a bill for lack of momentum | `tests/deal-chair.test.js` |
| [#664](https://github.com/QuanKing20/Federalis/pull/664) | Do not offer a favor call-in to a member who could never back the bill | `tests/deal-favor.test.js` |
| [#670](https://github.com/QuanKing20/Federalis/pull/670) | Warn before declaring that unsponsored bills die if you leave your chamber | `tests/deal-leave.test.js` |
| [#673](https://github.com/QuanKing20/Federalis/pull/673) | Let a player hand a chair-blocked bill to a colleague in the chair's party | `tests/deal-handover.test.js` |
| [#689](https://github.com/QuanKing20/Federalis/pull/689) | Let a governor facing a hostile Senate fill a court seat | `tests/court-consensus.test.js`, `tests/court-vacancy-outlook.test.js` |
| [#690](https://github.com/QuanKing20/Federalis/pull/690) | Law news: quote the review's own figures at six quarters | `tests/law-news-consistency.test.js` |
| [#716](https://github.com/QuanKing20/Federalis/pull/716) | CH153: apply CH79 editorial styling to added nodes after list updates | `candidate-qa/ch153-ch79-incremental.cjs`, `tests/desktop-editorial-bounded-work.test.js` |
| [#722](https://github.com/QuanKing20/Federalis/pull/722) | Say why a bill lost its sponsor: term ended or moved chamber | `tests/abandon-text.test.js` |
| [#743](https://github.com/QuanKing20/Federalis/pull/743) | House office painting: remove leftover frame outline | `tests/scene-accuracy.test.js` |
| [#762](https://github.com/QuanKing20/Federalis/pull/762) | Accuracy fixes, scene ledger with gate test, round 2 paintings | `tests/scene-accuracy.test.js` |
| [#775](https://github.com/QuanKing20/Federalis/pull/775) | Senate office: Russell-style suite with accuracy entry | `tests/scene-accuracy.test.js` |
| [#778](https://github.com/QuanKing20/Federalis/pull/778) | Justice lobby and newsroom paintings with accuracy entries | `tests/scene-accuracy.test.js`, `tests/first-day-steps.test.js`, `tests/law-baseline.test.js` |
| [#846](https://github.com/QuanKing20/Federalis/pull/846) | Paint the grid control room on the Energy banner | `tests/scene-accuracy.test.js` |
| [#961](https://github.com/QuanKing20/Federalis/pull/961) | State senator defaults for Economy and Courts | `tests/state-senator-defaults.test.js`, `tests/timeline-won-not-began.test.js` |
| [#962](https://github.com/QuanKing20/Federalis/pull/962) | Reconcile state senator jurisdiction and incumbent career timeline | `tests/state-senator-defaults.test.js`, `tests/timeline-won-not-began.test.js`, `tests/desktop-editorial-bounded-work.test.js` |

## Career replay, polling and energy

Run node tools/qa/realism/probe.js --q=12 --all --out=careers.json twice with different output filenames. Compare each job, save digest and outcome in the two res arrays. Timing can vary. The matrix uses six strategies in eight states, including the existing legislator strategy in place of the older strategist that depended on a separate simulation module. The scripted negotiator can now collect favors and trade for hearings.

The desktop career workflow runs the current launcher on Linux and Windows. It checks polling scope after changes of race or district, independent candidates, stale inbox messages, energy deadlines and chart rendering, keyboard navigation and compact layouts. The five reviewed age portraits from #551 and #553 are already in the package. The browser check decodes the packaged files. For package updates use the path-specific repin command described above.

| Source | Scenario | Check |
| --- | --- | --- |
| [#551](https://github.com/QuanKing20/Federalis/pull/551) | CH132: correct legislative reelection polling and stage two oldest-age portrait corrections | `candidate-qa/ch132-poll-save.cjs`, `candidate-qa/hourly-poll-race-office.cjs` |
| [#553](https://github.com/QuanKing20/Federalis/pull/553) | CH133 — current campaign Poll Watch across five views and three native age corrections | `candidate-qa/ch133-pollwatch-scope.cjs`, `candidate-qa/ch133-pollwatch-browser.cjs` |
| [#557](https://github.com/QuanKing20/Federalis/pull/557) | CH136: scope active challenger polls to the actual contest district | `candidate-qa/ch136-poll-district.cjs`, `candidate-qa/ch136-poll-district-browser.cjs` |
| [#600](https://github.com/QuanKing20/Federalis/pull/600) | CH144 — improve Elections filing rail and Press editorial density | `candidate-qa/ch144-refinement-browser.cjs` |
| [#606](https://github.com/QuanKing20/Federalis/pull/606) | CH146: integrate career causality fixes on the exact #600 pin | `tests/career-causality-ch145.test.js` |
| [#607](https://github.com/QuanKing20/Federalis/pull/607) | CH146 — Enforce statutory coal plant phaseout and prevent post-deadline construction | `candidate-qa/ch146-coal-deadline.cjs`, `candidate-qa/ch146-energy-chart.cjs`, `candidate-qa/ch146-energy-chart-browser.cjs` |
| [#608](https://github.com/QuanKing20/Federalis/pull/608) | CH146 provisional combined — career outcomes, justice bounds, energy simulation and charts | `tests/career-causality-ch145.test.js`, `candidate-qa/ch146-coal-deadline.cjs`, `candidate-qa/hourly-justice-clearance.cjs`, `candidate-qa/ch146-energy-chart.cjs` |
| [#615](https://github.com/QuanKing20/Federalis/pull/615) | CH147 — Pure independent polling, legacy campaign continuity and portable desktop bar | `candidate-qa/ch147-independent-save-purity.cjs`, `candidate-qa/hourly-independent-contest-init.cjs`, `candidate-qa/ch146-desktop-ui.cjs` |
| [#616](https://github.com/QuanKing20/Federalis/pull/616) | CH147 — Bind campaign inbox effects to the correct contest | `candidate-qa/ch147-campaign-message-lifecycle.cjs` |
| [#617](https://github.com/QuanKing20/Federalis/pull/617) | CH148: poll lifecycle correctness and rendering work reduction | `candidate-qa/hourly-independent-contest-init.cjs`, `candidate-qa/ch148-poll-lifecycle.cjs` |
| [#620](https://github.com/QuanKing20/Federalis/pull/620) | CH149: campaign, legislature and executive decision lifecycle correctness | `candidate-qa/poll-snapshot.cjs`, `candidate-qa/ch147-campaign-message-lifecycle.cjs`, `candidate-qa/hourly-grassroots-endorsement.cjs`, `candidate-qa/poll-snapshot-browser.cjs` |
| [#621](https://github.com/QuanKing20/Federalis/pull/621) | CH149 — Political realism and career progression (draft) | `tests/realism-ch149.test.js`, `tools/qa/realism/probe.js` |
| [#654](https://github.com/QuanKing20/Federalis/pull/654) | Deals: favors owed to the player are visible, collectable and lapse (draft, stacked on #651) | `tests/deal-favor.test.js`, `tests/negotiation-choices.test.js` |
| [#655](https://github.com/QuanKing20/Federalis/pull/655) | CH153 — keep keyboard focus on other-screen view rebuilds | `candidate-qa/ch153-focus-continuity.cjs` |
| [#662](https://github.com/QuanKing20/Federalis/pull/662) | CH153: keep People roster and search responsive on the CH80 desk | `candidate-qa/ch153-people-search-performance.cjs` |
| [#703](https://github.com/QuanKing20/Federalis/pull/703) | Balance: NPC executives name cabinet nominees the chamber can confirm | `tests/first-day-scroll.test.js`, `tests/deal-conference.test.js`, `tests/deal-chair.test.js`, `tests/deal-handoff.test.js` |
| [#719](https://github.com/QuanKing20/Federalis/pull/719) | Desk: repeated warnings, rulings, endorsements, group stances and run prompts | `tests/first-day-scroll.test.js`, `tests/deal-leave.test.js`, `tests/vice-president.test.js`, `tests/rule-approve.test.js` |

## Save recovery and energy proposals

The desktop save workflow checks disposable profiles in Chromium. All scenarios use synthetic careers. The upgrade, interruption, transfer and two-tab checks verify the package inventory and exercise both successful saves and failures. The legacy conflict test uses the QA launcher so one tab can still access local storage. The rollback test reuses one origin across launches and checks that the same save store is served.

The electricity proposal checks build on #1084. A cut to a bill or to an existing rate is different from a ceiling on future increases. A relative reduction cannot become a positive cap. When a proposal lowers an increase cap from five percent to two percent, the parser uses two percent. The Ohio and Texas tests repeat the parse after a save and reload.

| Source | Scenario | Check |
| --- | --- | --- |
| [#428](https://github.com/QuanKing20/Federalis/pull/428) | OVERNIGHT — Protect newer legacy careers and honor desktop rollback on restored tabs | `candidate-qa/overnight-legacy-conflict.cjs`, `tests/overnight-rollback-profile.test.js` |
| [#434](https://github.com/QuanKing20/Federalis/pull/434) | OVERNIGHT — Protect imported careers until a desktop save succeeds | `candidate-qa/overnight-import-status.cjs`, `tests/overnight-import-status.test.js` |
| [#437](https://github.com/QuanKing20/Federalis/pull/437) | OVERNIGHT — Keep Continue on the newest save when the clock moves backward | `candidate-qa/overnight-continue-order.cjs`, `tests/overnight-continue-order.test.js` |
| [#440](https://github.com/QuanKing20/Federalis/pull/440) | OVERNIGHT — Recover Retry autosave when the desktop worker cannot load | `candidate-qa/overnight-worker-recovery.cjs`, `tests/overnight-worker-recovery.test.js` |
| [#443](https://github.com/QuanKing20/Federalis/pull/443) | OVERNIGHT — Warn before reloading an unsaved quarter after autosave fails | `candidate-qa/overnight-unsaved-quarter.cjs`, `tests/overnight-unsaved-quarter.test.js` |
| [#637](https://github.com/QuanKing20/Federalis/pull/637) | CH151 — Independent desktop save-upgrade and two-tab regression audit (tests only) | `candidate-qa/ch151-backup-transfer.cjs`, `candidate-qa/ch151-save-helpers.cjs`, `candidate-qa/ch151-two-tab-slots.cjs`, `candidate-qa/ch151-interrupted-saves.cjs`, `candidate-qa/ch151-save-upgrades.cjs` |

## Desktop Energy reports and proposals

The state comparison tests use raw grid readings before rounding. The policy checks exercise state and federal eligibility, late starts and draft preservation. The Chromium checks cover keyboard focus, generation totals and the Energy screen at three career stages. The profile script supports paired captures to compare save data and random state across display changes.

| Source | Scenario | Check |
| --- | --- | --- |
| [#408](https://github.com/QuanKing20/Federalis/pull/408) | CH107: Energy national comparison and project timeline accuracy | `tests/energy-comparison.test.js`, `candidate-qa/desktop-energy-display.cjs` |
| [#476](https://github.com/QuanKing20/Federalis/pull/476) | V12 Energy • policy workbench, jurisdiction and effective-date corrections (source-only) | `tests/energy-templates.test.js` |
| [#1004](https://github.com/QuanKing20/Federalis/pull/1004) | CH161 fix desktop Energy report and policy defects | `tests/energy-ch161.test.js`, `candidate-qa/ch161-energy-probe.cjs`, `candidate-qa/ch161-keyboard.cjs`, `candidate-qa/ch161-profile.cjs` |

## Preview saves, campaigns and career continuity

Earlier comparison saves are copied to separate preview storage. The Designs dialog offers to load that exact copy using the existing career confirmation. If another tab changes the copy, the player must select it again. The local and IndexedDB checks cover cancellation, duplicate and damaged data, full storage, a write failure and a replaced copy.

The field test follows a petition through filing and exercises the campaign trail at three viewport sizes in both desktop modes. The poll checks include empty and incomplete fields. The History check accepts a baseline and candidate entry point so archived builds can also be compared. CI uses the current entry for both to check that opening History preserves the same future as skipping it.

On a short desktop, the Office agenda uses wider cards and a compact heading. The density check compares the same jurisdiction before and after enabling the stylesheet. The rating of a layout includes the full height of each button above the quarter bar. At enlarged interface zoom, the player may still need to scroll.

Run the browser audit with `node candidate-qa/ch149-interface-refinement.cjs desktop-preview shots receipt.json` and verify it with `node candidate-qa/verify-ch149.cjs desktop-preview receipt.json shots`. The report checks both court jurisdictions and uses a viewport-relative limit for banners. The older fixture assumed the Draft editor was clipped when this stylesheet was disabled. Set CH149_HISTORICAL_BASE=1 only when reproducing that historical condition. The current editor must remain clear of the bottom bar.

The campaign tests cover late decisions, payroll and dismissal in live and lost races. The active career check replays decisions in four careers over 40 quarters. The paired performance check accepts two desktop-preview directories and compares save bytes and random state after each quarter.

| Source | Scenario | Check |
| --- | --- | --- |
| [#372](https://github.com/QuanKing20/Federalis/pull/372) | CH85: protect current saves when importing earlier preview careers | `candidate-qa/ch85-import-test.cjs` |
| [#375](https://github.com/QuanKing20/Federalis/pull/375) | CH88: protect exact save confirmation destination (internal comparison) | `candidate-qa/ch88-confirm-test.cjs` |
| [#391](https://github.com/QuanKing20/Federalis/pull/391) | CH98 — Read-only History and Poll Watch keyboard safety | `candidate-qa/ch98-info-audit.cjs`, `candidate-qa/ch98-history-test.cjs`, `candidate-qa/ch98-panel.json` |
| [#404](https://github.com/QuanKing20/Federalis/pull/404) | CH106: exact poll sample accounting and legacy disclosure | `candidate-qa/ch106-unit.cjs`, `candidate-qa/ch106-edge.cjs` |
| [#469](https://github.com/QuanKing20/Federalis/pull/469) | CH110 • Citizen petition rallies, quarter planning and race-board filing checks | `candidate-qa/desktop-field-drive.cjs` |
| [#470](https://github.com/QuanKing20/Federalis/pull/470) | CH110 • Canvass the campaign trail and prevent opponentless ad spending | `candidate-qa/desktop-field-drive.cjs` |
| [#471](https://github.com/QuanKing20/Federalis/pull/471) | CH110 V12 • Apply the held chamber’s campaign rules to incumbent elections | `candidate-qa/desktop-incumbency.cjs` |
| [#472](https://github.com/QuanKing20/Federalis/pull/472) | V12 Courts • Restore player argument decisions and truthful docket visuals | `candidate-qa/desktop-judicial-arguments.cjs`, `candidate-qa/desktop-judicial-arguments-browser.cjs` |
| [#473](https://github.com/QuanKing20/Federalis/pull/473) | V12 Laws • Native searchable register and exact repeal targeting (source-only hold) | `candidate-qa/desktop-law-register.cjs` |
| [#474](https://github.com/QuanKing20/Federalis/pull/474) | Campaign • Illustrated districts and time-limited field teams (source-only hold) | `candidate-qa/desktop-field-drive.cjs` |
| [#475](https://github.com/QuanKing20/Federalis/pull/475) | V12 Economy • signed federal budget ledger and national NPC fiscal estimates (source-only) | `candidate-qa/desktop-federal-ledger.cjs` |
| [#623](https://github.com/QuanKing20/Federalis/pull/623) | CH149 — Desktop interface refinement (presentation CSS + interface tests) | `candidate-qa/ch149-interface-refinement.cjs`, `candidate-qa/verify-ch149.cjs` |
| [#632](https://github.com/QuanKing20/Federalis/pull/632) | CH151 — Desktop report stability and six political simulation fixes | `candidate-qa/ch149-interface-refinement.cjs`, `candidate-qa/hourly-special-election-vacancy.cjs`, `candidate-qa/hourly-deceased-cosponsor-debts.cjs`, `candidate-qa/hourly-federal-tax-clamp.cjs`, `candidate-qa/hourly-npc-tax-direction.cjs`, `candidate-qa/hourly-prison-spending-belief.cjs`, `candidate-qa/hourly-expired-court-restoration.cjs` |
| [#633](https://github.com/QuanKing20/Federalis/pull/633) | CH152 • Office deadlines, bounded fiscal changes and report scroll checks | `candidate-qa/hourly-office-deadlines.cjs`, `candidate-qa/advance-summary.cjs`, `candidate-qa/hourly-deceased-network-contact.cjs`, `candidate-qa/hourly-npc-tax-direction.cjs` |
| [#634](https://github.com/QuanKing20/Federalis/pull/634) | CH151: Fix campaign staff retention and payroll | `candidate-qa/hourly-campaign-staff.cjs`, `candidate-qa/campaign-payroll-browser.cjs` |
| [#636](https://github.com/QuanKing20/Federalis/pull/636) | CH152 — gameplay correctness, desktop density, active careers and large Lawbook performance | `candidate-qa/ch152-refile-levels.cjs`, `candidate-qa/advance-summary.cjs`, `candidate-qa/ch152-wage-schedule.cjs`, `candidate-qa/ch152-law-receipt-ui.cjs`, `candidate-qa/ch152-absolute-repeal.cjs`, `candidate-qa/ch152-policy-clamps.cjs`, `candidate-qa/ch152-advance-preflight.cjs`, `candidate-qa/ch152-active-career.cjs`, `candidate-qa/ch152-performance-paired.cjs`, `candidate-qa/ch152-prison-capacity.cjs`, `candidate-qa/ch152-defense-fiscal-floor.cjs`, `candidate-qa/campaign-payroll-browser.cjs`, `candidate-qa/ch152-state-rate-overlap.cjs`, `candidate-qa/ch152-contractor-wage.cjs`, `candidate-qa/ch152-desktop-density.cjs`, `candidate-qa/ch152-lawbook-performance.cjs` |
| [#867](https://github.com/QuanKing20/Federalis/pull/867) | CH154B: save integrity and roster performance fixes | `tests/save-continue-order-two-tabs.test.js`, `tests/save-import-render-stale-error.test.js`, `tests/save-rng-zero-roundtrip.test.js`, `candidate-qa/ch154b-852-browser-audit.cjs`, `candidate-qa/ch154b-roster-fill-regression.cjs` |
| [#926](https://github.com/QuanKing20/Federalis/pull/926) | Desktop • integrate fiscal bounds, repair portrait fallback and speed press/story rendering | `tests/desktop-portrait-render-recovery.test.js`, `tests/hourly-federal-grant-estimate.test.js`, `tests/faces-1225.test.js` |
