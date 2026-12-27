# Desktop visual quality and immersion recovery — 1227

Branch: `freebuff2/desktop-visual-recovery-1227`

Combined with the latest graphics preview (`origin/claude/desktop-allscreens-1227` at `0a5c0fa2`) and the casting preview (`origin/claude/casting-preview-1227b` at `987d5f97`). The recovery layer is additive and keeps the existing banner, People, Press, Stories, Nation and Drafting work from Claude intact.

## Changed files

- `desktop-preview/src/visual-recovery-1227.css` (new, loaded after `src/ch151-focus.css`)
- `desktop-preview/index.html` (one stylesheet link)
- `desktop-preview/src/casting.js` (`castKnown` pins the current executive level cabinet heads so the painted cabinet is complete)
- `desktop-preview/tools/runtime-profile/inventory.json` and `desktop-preview/tools/runtime-profile/launch.cjs` (re-pinned runtime inventory)
- `qa/visual-recovery-1227/` (this report and evidence)
- No artwork, save format or gameplay code changed.

## What changed on screen

| Screen | Change | Evidence (1440×900) |
| --- | --- | --- |
| Elections (race board) | Campaign HQ painting behind the road-ahead mast, glass title card, map backing, quiet preview-layout toolbar with underline on selected button | [after](screens/after/1440x900/Elections-top.jpg) / [before](screens/before/1440x900/Elections-top.jpg) |
| Office | Balanced two-column desk file at wide desktop, quiet preview-layout toolbar, clearer selected/hover/focus states | [after](screens/after/1440x900/Office-top.jpg) / [before](screens/before/1440x900/Office-top.jpg), [bottom after](screens/after/1440x900/Office-bottom.jpg) / [before](screens/before/1440x900/Office-bottom.jpg) |
| Executive | Standard 200px painted banner, slim office ribbon without duplicate painting, preview switcher toolbar, painted cabinet portraits (all six seated heads; Commerce keeps the intended acting-head placeholder) | [after](screens/after/1440x900/Executive-top.jpg) / [before](screens/before/1440x900/Executive-top.jpg) |
| Justice | Restored 200px painted report masthead with readable issue date and emblem, five-stage strip in one row | [after](screens/after/1440x900/Justice-top.jpg) / [before](screens/before/1440x900/Justice-top.jpg), [bottom](screens/after/1440x900/Justice-bottom.jpg) |
| Legislature / Chamber | Calmer dark glass panels over painting, readable mast strip and kicker, member list backing, focus ring | [after](screens/after/1440x900/Legislature-top.jpg) / [before](screens/before/1440x900/Legislature-top.jpg) |
| Press / News | Cream search desk with dark labels, white inputs, dark submit, readable Clear/count, selected index row | [after](screens/after/1440x900/News-top.jpg) / [before](screens/before/1440x900/News-top.jpg), [bottom](screens/after/1440x900/News-bottom.jpg) |
| Draft | Dark action row with light text; darker small-caps field labels on cream paper | [after](screens/after/1440x900/Draft-top.jpg) / [before](screens/before/1440x900/Draft-top.jpg), [bottom after](screens/after/1440x900/Draft-bottom.jpg) / [before](screens/before/1440x900/Draft-bottom.jpg) |
| History | Selected chip gold fill against dark unselected chips, disabled chip dashed and dim, hover and focus states | [after](screens/after/1440x900/History-top.jpg) / [before](screens/before/1440x900/History-top.jpg) |
| Laws | Small masthead spacing adjustment so the kicker clears the header | [after](screens/after/1440x900/Laws-top.jpg) / [before](screens/before/1440x900/Laws-top.jpg) |
| Stories | Status counts (“need a decision / local / elsewhere”) now sit in a dark pill over the new painted page | [after](screens/after/1440x900/Stories-top.jpg) / [before](screens/before/1440x900/Stories-top.jpg) |

Screenshots for every changed screen exist at 1366×768, 1440×900, 1920×1080 and 2560×1440 in `screens/before/<viewport>/` and `screens/after/<viewport>/`. Bottom-of-page captures at 1440×900 are included for Office, Elections, Draft, Justice, Legislature and News. The original Campaign HQ view was also captured and inspected after the change; its layout and painting are unchanged and the original view no longer repeats the Campaign HQ painting inside the road panel.

## Audit results

Tool: existing `tools/qa/visual/{core,collect,png}.js` through a local audit script against the real preview launcher URL. State: Ohio State Representative, Dana Whitfield, 20 quarters, `pid75Sync("q")`; 15 tabs × 4 viewports, plus 1440×900 bottom views. Before is the same merged preview tree with `visual-recovery-1227.css` and its link removed, the cabinet-head pin removed and the inventory re-pinned. After is this branch.

| Measure | Before | After |
| --- | ---: | ---: |
| Total findings | 907 | 717 |
| High (all) | 431 | 376 |
| High (real, excluding intentional clipped screen-reader labels, dossier ribbon, `#bar` timer and `.sr` table caption) | 52 | **0** |
| Medium (all) | 132 | 105 |
| Medium (real) | 42 | 15 |
| `contrast.text` findings | 54 | **0** |
| `state.indistinct` findings | 10 | **0** |
| `state.colour-only` findings | 25 | 25 |
| `contrast.comfort` (low) | 270 | 161 |
| `clip.text` (mostly intentional rail-foot screen-reader labels) | 484 | 466 |

The remaining 15 real medium findings are pre-existing heuristics in the merged preview: People “Neutral” duplicate labels, Elections table cell heading “100.0%” flagged as empty, Legislature Caucuses flagged as empty (it has content), and Stories duplicate “What will you be known for?” heading. No contrast or clipping defect remains on the changed screens. Full data: [summary](evidence/summary.json), [before results](evidence/audit-before.json), [after results](evidence/audit-after.json).

## Performance and memory

Measured in a quiet loop: four rounds of all 15 tab switches per viewport, comparing the recovery stylesheet ON and OFF in the same page session; figures are click-to-first-frame and synchronous render (including forced layout). Headless Chrome on this computer. The audit screenshot loop timings were noisier and are not used for this claim.

| Viewport | On: max tab frame median (ms) | On: max frame sample (ms) | On: max sync render (ms) | Off: max frame median (ms) | Used JS heap (MB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1366×768 | 75.1 | 82.9 | 71.8 | 61.6 | 61.6 |
| 1440×900 | 58.5 | 62.2 | 51.0 | 54.6 | 40.5 |
| 1920×1080 | 67.7 | 74.3 | 63.8 | 52.8 | 38.6 |
| 2560×1440 | 61.2 | 65.5 | 56.1 | 52.8 | 39.0 |

All measured interaction samples are below the 100 ms target. At 1440×900 the slowest tab render is Elections at 33.3 ms. DOM size stays at about 799 nodes and 77 stylesheets with the recovery layer on or off. Full data: [perf.json](evidence/perf.json).

## Tests run

`NODE_PATH=<local playwright modules> node --test tests/banner-standard-1227.test.js tests/casting.test.js tests/launcher-inventory-pin.test.js tests/people-nation-1227.test.js`

Result: **18 passed, 0 failed** (includes the 10 casting tests, launcher inventory pin and mounted hash checks, banner standard, and the People/Nation/Stories/Press checks).

Known issue in the base preview, reproduced on `origin/claude/desktop-allscreens-1227` without this branch: `tests/painted-contrast-1227.test.js` fails for Office (`1.11 Now`) and Stories (`3.00–3.86` text over the new painted page). It was not weakened or waived by this pass.

## What was inspected manually and limits

- Manually viewed after screenshots at desktop sizes: Office (1366, 1440), Elections (1366, 1440, 2560 and original Campaign HQ at 1440), Executive (1440, 1366, 2560), Justice (1440, 1366), Legislature (1440), News (1366, 1440), Draft (1440), History (1440), Laws (1440), Stories (1366, 1440), State/Economy/Energy (1366), People after aligning with the preview (1440, 1366, 2560). Not every changed screen was viewed manually at all four sizes; the automated audit covers all four.
- Desktop only. Chrome (headless) on Windows. No mobile, Firefox or Safari checks.
- Hover, selected, disabled and focus states were verified through CSS, computed-state checks and the audit heuristics; no separate pointer-hover screenshot set was captured.
- Stories contrast-test failure above is inherited from the latest graphics preview and recorded as a limitation, not hidden.
- No production merge; no paid services.
