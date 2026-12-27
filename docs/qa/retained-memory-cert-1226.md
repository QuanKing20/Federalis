# Retained-heap certificate
Baseline for initial calibration: #974; candidate #978 d99033cf958b7d0178821088bcf584a32c475693. QA-only follow-up, no runtime, asset, or save format changes.

Separate subprocesses with Node --expose-gc record checkpoint raw save hash, byte size, heapUsed, RSS, external and arrayBuffers at quarters 30/60/90/120. Two explicit GC passes occur outside the normal timing benchmark. Compare Ohio/Texas, fresh and resumed, with raw checkpoint + terminal parity within each build. Gate sustained retention regressions (>10% and >8 MiB at two adjacent matched checkpoints) or catastrophic final excess (>25% and >32 MiB). Chosen as a conservative baseline-relative engineering guard, not proof of a memory leak. Existing p95/peak RSS gates remain untouched.

6/6 unit tests, 4/4 native end-to-end matched diagnostic cases against #974, all exact intra-build checkpoint comparisons. Worst terminal heap delta 1.53%; worst checkpoint delta 2.66%. Hosted Node22 validation required. No retries to select favorable data; initial exploratory and final hardened diagnostics separately recorded. Actual game-state save size is reported rather than treated as a leak.

| State | Reload | q120 base heap MiB | q120 candidate heap MiB | Change |
|---|---|---:|---:|---:|
| OH | false | 35.29 | 35.17 | -0.36% |
| OH | true | 42.75 | 42.85 | 0.24% |
| TX | false | 36.48 | 36.99 | 1.41% |
| TX | true | 44.35 | 45.03 | 1.53% |
