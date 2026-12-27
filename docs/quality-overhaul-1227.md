# Republic — Quality and Immersion milestone

This is a **desktop-first, no-extra-spend** acceptance plan, not a certificate. Results must name the exact source and environment. No changes to production or portrait import without the corresponding evidence and independent review; do not count old PR runs as proof of a successor.

## Seven workstreams

| Workstream | Evidence / gate | Current action |
|---|---|---|
| Portraits | V2 exact-resume GPU health probe, checkpoint, 8 matched endpoints and 4 V1 controls; independent age/anatomy/style/identity review and owner blind comparison | Coordinate with PR #929; wait for actual local training proof; no 730-image batch |
| Graphics | Actual extracted desktop browser at 1280x720 and 1440x900, all tabs/variants, no clipped text, broken images, overflow, unreadable labels or overlapping controls; compare with Chamber | Keep existing desktop cert/visual suites; test historical vote explanation in both chamber modes |
| Gameplay | Seeded careers, causal outcomes, truthful historical records, save/reload parity, varied choices and pacing metrics | Check recorded votes against actual participants, not replacement seats; natural career matrix |
| Political AI | Natural player policies, plus existing controlled political correctness tests, tracked laws/relationships/candidacies/decision diversity and repeat ratios; compare distributions before changing behavior | Run natural play with the real desktop runtime; do not infer quality from exceptions alone or invent wins |
| Performance | Existing matched timing/retained heap/continuation gates; explicit isolated render benchmarks; real user-hardware interaction p95 target <100 ms, not a VM timing | Historical party count uses linear pass through recorded ballots; collect simulation-quarter p95 separately |
| Independent QA | Every applicable workflow on exact head and independent human/worker review without sharing preferred verdicts | Fix diagnostics to use modeled state-specific bench count and the incumbent 2020 House map during the bounded 2032 electoral transition without relaxing missing-seat checks; add resumable natural-play matrix |
| Integration | Exact current-head hosted tests, deterministic extracted-package hashes, compact and rollback/save-transfer certification; preserve prior builds | Stack on #990; no production merge before gates |

## Desktop natural-play campaign

The classic QA suite remains intact. This extra runner drives the actual shipped desktop script list using existing natural (non-state-editing) scripted players and the existing light simulation diagnostics. It records exact save round-trip, runtime exceptions, high/critical findings, decision/law/election and normalized repetition metrics and per-quarter strategy+simulation timings. It is **not** a browser, style evaluator, whole-game FPS benchmark or portrait evaluator. Heavy DOM-dependent assertions remain in the existing real browser gates rather than pretending a VM stub represents a real rendered page.

From the repository root (Node 22+):
```sh
node tools/qa/quality/desktop-campaign.cjs run --profile=smoke
node tools/qa/quality/desktop-campaign.cjs verify --profile=smoke
```

Smoke = four four-quarter careers: Alabama legislator, Nebraska networker, Nevada grassroots, California statesman. The existing Windows certification workflow runs it and retains the receipts. It is not milestone certification.

Full = 50 states × 2 parties × 10 natural play styles × 48 quarters (12 simulated years per trajectory); unique seeds, 1,000 trajectories, 48,000 quarter advances. The full run is voluntary/serial or partitioned, not an automatic new paid CI job.

```sh
node tools/qa/quality/desktop-campaign.cjs run --profile=full --shard=0/10 --out=qa-report/desktop-quality/full
# Repeat for shard indices 1 through 9 with the same exact source, Node version and output folder.
node tools/qa/quality/desktop-campaign.cjs verify --profile=full --out=qa-report/desktop-quality/full
```

Run shards sequentially on a resource-constrained laptop or schedule existing free compute only if authorized and available; never run alongside active LoRA training on the owner's GPU machine. Valid cases resume from their own receipt, invalid cases rerun. Source stamp covers validated desktop inventory, QA source hash, Node version and exact plan. A partial shard never qualifies the milestone. Visual and political-behavior ratings and 100-year endurance remain separate acceptance criteria; the 1,000-case run isn't sufficient by itself.

## UX rubric for future visual reviews

For every desktop tab at both target sizes, record screenshot, viewport, exact build, screen/state and issue location. Evaluate contrast and palette, type/spacing, hierarchy, state accuracy, contextual art/portrait quality, keyboard focus, and controls. Report failures with before/after evidence; independent reviewers must identify defects rather than rubber-stamp ratings. The Chamber is the visual cohesion reference, not a template to copy mechanically. Prioritize real defects and compare rendered results, not only CSS or subjective grades.
