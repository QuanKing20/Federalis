# Desktop Energy report and policy correctness (CH161)

Base #872 `5f119b04bd789027fa4559aca42f3bfaef502713`, branch `opencode/ch161-energy-1225`, target `chatgpt/ch160-poll-accuracy-1225`. No production merge.

Scope is `desktop-preview/src/energyui.js`, `desktop-preview/src/ch107-energy.css` and Energy-specific tests/evidence. The simulation model (`energy.js` / `src/energy.js`) was not edited.

## Confirmed defects corrected

- **Generation-share rounding.** Six per-source `Math.round` calls and separately rounded grouped shares could total 101% or disagree with grouped figures. Shares now use largest-remainder allocation over all six `ENS` sources, so displayed source shares always total 100 and any group (clean power, wind and solar) is the sum of those same source shares in every measured state.
- **Imports, unserved demand and negative reserve.** The briefing, "What is moving it" reasoning and spare-capacity KPI now report imports when material, unserved demand, and a negative reserve margin instead of only the old placeholder thresholds.
- **Zero generation.** An empty-generation grid no longer renders an empty mix or a malformed briefing with stray periods; it states that no generation is recorded and avoids NaN/undefined.
- **Federal/state template eligibility and draft safety.** Template eligibility uses the actual drafting jurisdiction (`introOpts()`/`FEDQ`) instead of assuming a chamber. A citizen or a player with no filing office gets practice drafts and cannot claim filing authority; state-only templates are blocked only in federal jurisdiction. Cancel, blocked and confirmation-error paths preserve the draft, and opening a template keeps its chosen jurisdiction.
- **Pipeline stages, court delay and ETA.** Court delay (`lit`) is included in project totals, bars and scale; stalled construction is labeled truthfully for utility and public financing; legacy pipeline wording no longer forces a minimum one year; an empty pipeline says so.
- **Rate cases.** Pending cases show a real countdown or hold state; decided cases show the approved share and signed grant with dates, and old or malformed entries are guarded against NaN.
- **Desktop hierarchy, density and accessibility.** The subnavigation has group/button labels and focus-visible rings; the Policy workbench uses a 3-column layout at 1280–1649 px; short screens (1024x576) compact the masthead, KPIs, mix and Policy cards; status cards distinguish stalled projects, pending rate cases and zero generation.
- **Repeated national metric switches.** Switching a nation metric now replaces only the comparison card instead of rebuilding the whole shell; parity was verified against the pre-optimization capture.

## Verification receipts

All runs used the checked-in packaged launcher and local Chromium. Screenshots and raw logs are in `candidate-qa/ch161-evidence/`.

- Unit/regression: `tests/energy-ch161.test.js` 8/8; targeted gate suite 50/50 across `energy-ch161`, `state-energy-mix`, `centerpiece3-1225`, `faces2-1225`, `m14b`, `career-experience-sprint`, `launcher-inventory-pin`, `ch154-runtime-dependencies`, `ch156-runtime-scene-catalog`, `runtime-budget`, `tech-runtime-profile`, `tech-runtime-profile-accept`. The Windows `core.autocrlf` CRLF working copies under `tools/runtime-profile` were normalized to LF locally for its fixture test; no indexed file changed.
- `node tools/audit-m16.js`: `ERRORS: none`, `DEFECTS: none`, `OVERFLOW: none` at 1440x900, 900x760 and 420x860.
- Real route probe (`candidate-qa/ch161-energy-probe.cjs`): sidebar Energy route and Your grid / The nation / Policy at before Q1, after Q1 and 24-quarter mid-career, 1440x900 and 1024x576. 18 before and 18 after screenshots; zero page, console or HTTP errors; zero horizontal overflow; no NaN/undefined/Infinity.
- Keyboard (`candidate-qa/ch161-keyboard.cjs`): sidebar route and three subnav buttons; Tab + Enter activation and focus retention; metric Enter keeps focus with `aria-pressed`; select, map paths and Open draft show visible focus; zero errors.
- Metric profile (`candidate-qa/ch161-profile.cjs`, 7 warmed alternating switches): 1440x900 average script 18.41→15.50 ms (max 21→18.6), average frame 30.2→21.9 ms; 1024x576 17.64→15.27 ms (max 21→18.4), 28.54→21.01 ms. Parity `ok:true`: 11 views byte-identical, save SHA `34b39822a36c71d869c4b7e1c67fc5b9a3affe12ed7662a756b4d722c4611675`, R `-1543760040`, zero errors.
- Strict launcher HTTP: 2096/2096 files, 97,185,700 bytes; inventory SHA `ed12edce543b20ea3a61946be4b96cf7d56e1137e8f76ca1d612bf98f4203654`; launcher SHA `771ebac87db93ac5886c6ad5e6aa45bb8658a92e188f898ba253d12707ff08c5`. Inventory and launcher pin were regenerated last with `node tools/portrait-qc/regen-inventory.cjs desktop-preview`.

## Reproduce

```sh
node --test tests/energy-ch161.test.js
node --test tests/energy-ch161.test.js tests/state-energy-mix.test.js tests/centerpiece3-1225.test.js tests/faces2-1225.test.js tests/m14b.test.js tests/career-experience-sprint.test.js tests/launcher-inventory-pin.test.js tests/ch154-runtime-dependencies.test.js tests/ch156-runtime-scene-catalog.test.js tests/runtime-budget.test.js tests/tech-runtime-profile.test.js tests/tech-runtime-profile-accept.test.js
node candidate-qa/ch161-energy-probe.cjs
node candidate-qa/ch161-profile.cjs verify
node candidate-qa/ch161-profile.cjs profile
node candidate-qa/ch161-keyboard.cjs
NODE_PATH=... node candidate-qa/ch156-runtime-http.cjs
```

The probe and profile scripts require Playwright (`playwright-core` is also accepted by the probe) and a Chromium executable; set `CHROMIUM_EXECUTABLE` when it is not at the default Windows Chrome path. `profile capture` records the parity reference on the unmodified base; `verify` compares the current build with `candidate-qa/ch161-evidence/parity-before.json`.

## Remaining notes

- No known defects remain in the scoped desktop Energy files. Any simulation-model defect in `energy.js` would need a reproducible report and the overlap clearance required by #856 before editing.
- Route captures cover 1440x900 and 1024x576; 1920/2560 and non-Chromium browsers were not part of this scoped pass. `audit-m16.js` additionally covered 900x760 and 420x860.
- Root `src/` is an older snapshot and was intentionally not changed.
