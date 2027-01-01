# Republic plugin pilot — 2026-12-30

**Draft, no production merge.** Shared candidate #1059 pinned at bd97e4bd783ae1b5327c017ce8277510adab28eb; its known Stories focus check is still a hold. Existing desktop UI/runtime pin owners #1187/#1188 and portrait review #1186 remain undisturbed. This branch changes only root GUI QA plus isolated pilot files; do not treat the root QA as the shipped desktop package.

## Figma
[Capitol Dossier token foundation](https://www.figma.com/design/3SGlbTUwSLJwglhhhUSQlL) contains 19 reusable color variables mapped to existing desktop-preview CSS names, with a visual specimen. Next: approved Chamber reference at 1440x900, components, state variants, and before/after evidence for each screen. Preserve established palette; do not apply a blind global reskin.

## Context7 / Playwright
Version-matched Playwright 1.62.1 tracing.start/stop docs were consulted. Root GUI QA now optionally records local synthetic-playthrough traces when a high-severity issue is recorded. Default behavior is unchanged; set REPUBLIC_QA_TRACE_DIR to an absolute private directory outside the repository. Clean passes discard traces. Never upload traces or real player data without review; delete after triage. Run node --test tests/gui-failure-trace.test.js. Local Chromium launch was blocked by missing executable, so real trace smoke and packaged UI QA are pending.

## Sound
Original 12-second stereo Ogg chamber crowd/room ambience, 158635 bytes. No external runtime API. Off by default, lazy, loop one instance, pause upon leaving chamber/menu/background, tolerate rejected autoplay. Controller and asset are isolated here rather than touching active UI/runtime owner files. Run node --test docs/plugin-pilot-1230/chamber-ambience.test.js.
Proposed integration after owner clearance:
- Copy ambience.js to desktop-preview/src/ambience.js and chamber-ambience.ogg to desktop-preview/assets/audio/chamber-ambience.ogg.
- In desktop-preview/index.html load src/ambience.js before src/menu.js.
- Add amb:0 to STD in src/menu.js; add Chamber ambience Settings switch via setRow/swc/stSet, just after Animations. Existing saved setting merge must preserve defaults.
- In src/ui.js render(), after restore(s);hdrPad(), call syncChamberAmbience(); add visibilitychange listener in src/main.js. Confirm tab id and menu flag on real desktop and any alternate render paths.
- Extend runtime launcher MIME map for .ogg and update desktop-preview/tools/runtime-profile/inventory.json and launcher inventory hash with exact changed file hashes via existing project process. Coordinate with both active owners; no pin changes in this draft.
- Verify with real browser: sound toggle, repeated navigation, focus/visibility, fallback when audio unavailable, no request while disabled, old save loading, disabled memory/performance baseline. Listen critically for seam and unwanted content. No audible review has been completed here.

## Jam bug intake
No Republic Jam recordings were available at inspection. No paid seats or upgrades authorized. Use real synthetic save, no personal data. Capture a recording in the existing Jam workspace if available at no added cost; paste private authorized Jam URL into an issue with commit SHA, build, seed, viewport, screen, repro steps, expected/actual, severity, screenshot, console evidence. Dedupe existing issues first. Use Jam-to-E2E where supported; reproduce using pinned desktop build and link a failing test before correction, then passing test and screenshot after correction. Never publish a confidential recording. This is an intake process, not an automated connection until a real recording is tested.

## Coordination and release gates
After active owner work only: Claude 1 — Figma Chamber-derived screen variants and accessible focus; Claude 2 — review audio integration and pin changes; Freebuff 1 — reproduce Stories focus on current canonical candidate and run trace smoke with local Chromium; Freebuff 2 — validate Jam-to-regression workflow with a real sample and independent gameplay review. Local workers — synthetic before/after screenshots, visual flags, 1000 careers on final consolidated candidate; record exact SHA and full logs. Not claimed picked up or assigned to any active session. ChatGPT coordinates and reviews. No production merge until current focus failure fixed, owner handoff, full workflows green, audio listening and browser evidence, 1000-career regression, existing independent rubric/category evidence, performance and save checks. Do not reset historical evidence pins.