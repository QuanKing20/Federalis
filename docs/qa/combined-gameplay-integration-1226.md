# Combined gameplay integration — 2026-12-26
Baseline: `2c52bec529f6950787af2c530070c8bfb579e5bc` (#974). Scope: #968 active-candidate endorsements, #975 deceased sponsor co-sign action and UI, #966 first-bill pacing, #970 state court retirement, plus NPC promotion serialization ordering.
 
Independently reviewed donors; exact whole-file import only for identical donor-parent blobs; three congress hunks and two court hunks matched uniquely against the baseline. Updated six inventory entries and the launcher inventory pin once. Local immutable launcher snapshot verified 2,114 paths. No existing package replaced. 

Native Node v26.14.0, Windows, with separate child processes and alternating order. First integration run found TX save continuation raw hash mismatch. Earliest quarter 71; first mismatching NPC seat had identical parsed values but differing key insertion order because undefined district keys disappear on JSON reload. Normalize undefined keys before NPC promotion; targeted tests cover both promotion and non-promotion seat assignment. Repeat run all 8 state/mode pairs identical across candidate fresh/resumed and baseline fresh/resumed independently. Expected changes vs baseline are pinned by full ordered index/script digest and before/after raw hash, not a broad parity waiver. No automatic hash regeneration or new JSON projection. Existing #940 historical rule unchanged. 

Native aggregate quarter p95 79.97 → 84.76 ms; peak RSS 289904 → 292208 KiB; both within existing +10% aggregate gates. GPU training was active; TX per-case p95 exceeds 100 ms and is a follow-up risk, not a global pass on all timings. Hosted Windows/Node22 evidence required. 

## Per-case receipts
| State | Reload | Base p95 ms | Candidate p95 ms | Base peak KiB | Candidate peak KiB |
|---|---|---:|---:|---:|---:|
| OH | false | 80.84 | 84.76 | 233172 | 236248 |
| OH | true | 99.02 | 86.86 | 289104 | 285072 |
| TX | false | 94.66 | 107.67 | 229712 | 232308 |
| TX | true | 102.61 | 116.92 | 289904 | 292208 |
| PA | false | 61.39 | 57.60 | 214440 | 207224 |
| PA | true | 67.10 | 71.37 | 275904 | 275912 |
| CA | false | 46.91 | 45.72 | 208368 | 210772 |
| CA | true | 48.96 | 50.24 | 276472 | 275188 |

Full raw hashes in tools/cert/gameplay-transition.cjs. The digest gate is limited to this exact source pair. NJ initial seven-year judicial term/reappointment simulation still needs separate work. No production merge, asset changes, paid services, or GPU job launched.
