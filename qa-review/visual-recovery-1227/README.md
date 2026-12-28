# Desktop visual quality and immersion recovery — 1227

Branch: `freebuff2/desktop-visual-recovery-1227`

Built on the latest graphics preview (`origin/claude/desktop-allscreens-1227` at `8710a12c`, merged as `b0456a5e`) and the casting preview (`origin/claude/casting-preview-1227b` at `987d5f97`). The branch head also merges the later Courts-only preview commit `f32f20e5`; the refreshed after audit and Office screenshots below include that commit. The recovery layer is additive and keeps Claude's banner, People, Press, Stories, Nation, Drafting, Report-screen and Executive work intact.

## Changed files

- `desktop-preview/src/visual-recovery-1227.css` (new, loaded after `src/ch151-focus.css`)
- `desktop-preview/index.html` (one stylesheet link)
- `desktop-preview/src/casting.js` (`castKnown` pins the current executive-level cabinet heads so the painted cabinet is complete)
- `desktop-preview/tools/runtime-profile/inventory.json` and `desktop-preview/tools/runtime-profile/launch.cjs` (re-pinned runtime inventory)
- `qa-review/visual-recovery-1227/` (this report and evidence)
- No artwork, save format or gameplay code changed.

## What changed on screen

| Screen | Change | Evidence (1440×900) |
| --- | --- | --- |
| Elections (race board) | Campaign HQ painting behind the road-ahead mast, glass title card, map backing, quiet preview-layout toolbar with underline on the selected button | [after](screens/after/1440x900/Elections-top.jpg) / [before](screens/before/1440x900/Elections-top.jpg), [bottom after](screens/after/1440x900/Elections-bottom.jpg) |
| Office | Balanced two-column desk file at wide desktop, quiet preview-layout toolbar, clearer selected/hover/focus states; the career strip gets dark glass backing and more room between the portrait ring and the “Now” label so its gold text clears AA | [after](screens/after/1440x900/Office-top.jpg) / [before](screens/before/1440x900/Office-top.jpg), [bottom after](screens/after/1440x900/Office-bottom.jpg) / [before](screens/before/1440x900/Office-bottom.jpg) |
| Executive | 200px painted banner over Claude's new department-head hero, slim office ribbon, preview switcher toolbar, and painted cabinet portraits for all six seated heads (Commerce keeps the intended acting-head placeholder) | [after](screens/after/1440x900/Executive-top.jpg) / [before](screens/before/1440x900/Executive-top.jpg) |
| Justice | Restored painted report masthead with emblem, readable issue date and a five-stage strip that no longer overlaps | [after](screens/after/1440x900/Justice-top.jpg) / [before](screens/before/1440x900/Justice-top.jpg), [bottom](screens/after/1440x900/Justice-bottom.jpg) |
| Legislature / Chamber | Calmer dark glass panels over painting, readable mast strip and kicker, member list backing, focus ring | [after](screens/after/1440x900/Legislature-top.jpg) / [before](screens/before/1440x900/Legislature-top.jpg) |
| Press / News | Cream search desk with dark labels, white inputs, dark submit, readable Clear/count, selected index row | [after](screens/after/1440x900/News-top.jpg) / [before](screens/before/1440x900/News-top.jpg), [bottom](screens/after/1440x900/News-bottom.jpg) |
| Draft | Dark action row with light text; darker small-caps field labels on cream paper | [after](screens/after/1440x900/Draft-top.jpg) / [before](screens/before/1440x900/Draft-top.jpg), [bottom after](screens/after/1440x900/Draft-bottom.jpg) / [before](screens/before/1440x900/Draft-bottom.jpg) |
| History | Filter chips: readable default, gold selected fill, dashed disabled, hover and focus states | [after](screens/after/1440x900/History-top.jpg) / [before](screens/before/1440x900/History-top.jpg), [bottom after](screens/after/1440x900/History-bottom.jpg) / [before](screens/before/1440x900/History-bottom.jpg) |
| Laws | Small masthead spacing adjustment so the kicker clears the header | [after](screens/after/1440x900/Laws-top.jpg) / [before](screens/before/1440x900/Laws-top.jpg) |
| Stories | Status counts (“need a decision / local / elsewhere”) now sit in a dark pill over the painted page | [after](screens/after/1440x900/Stories-top.jpg) / [before](screens/before/1440x900/Stories-top.jpg) |

Screenshots for every changed screen exist at 1366×768, 1440×900, 1920×1080 and 2560×1440 in `screens/before/<viewport>/` and `screens/after/<viewport>/`. Bottom-of-page captures at 1440×900 are included for Office, Elections, Draft, Justice, Legislature, News and History. The original Campaign HQ view (`elx=0`) was also captured and inspected after the change; its layout and painting are unchanged and the road panel no longer repeats the Campaign HQ painting inside it.

## Audit results

Tool: existing `tools/qa/visual/{core,collect,png}.js` through a local audit script against the real preview launcher URL. State: Ohio State Representative, Dana Whitfield, 20 quarters, `pid75Sync("q")`; 15 tabs × 4 viewports, plus 1440×900 bottom views. Before is the merged preview tree (`8710a12c`) with `visual-recovery-1227.css` and its link removed, the cabinet-head pin removed and the inventory re-pinned. After is the current branch head, which includes the later Courts-only preview commit `f32f20e5` and the Office career-strip fix.

| Measure | Before | After |
| --- | ---: | ---: |
| Total findings | 858 | 656 |
| High (all) | 427 | 375 |
| High (real, excluding intentional clipped screen-reader labels, dossier ribbon, `#bar` timer and `.sr` table caption) | 51 | **0** |
| Medium (all) | 125 | 106 |
| Medium (real) | 35 | 16 |
| `contrast.text` findings | 53 | 1 |
| `state.indistinct` findings | 10 | **0** |
| `state.colour-only` findings | 25 | 25 |
| `contrast.comfort` (low) | 233 | 98 |
| `clip.text` (mostly intentional rail-foot screen-reader labels) | 474 | 465 |

The remaining 16 real medium findings are one new inherited Courts item plus pre-existing heuristics: Claude's later Courts-only commit `f32f20e5` adds a `contrast.text` medium on the Courts disclosure “How a case moves through the courts” (3.89:1 at 1440×900); People has “Neutral” duplicate labels, Elections has the “100.0%” table cell flagged as empty, Legislature has Caucuses flagged as empty (it has content), and Stories has the duplicate “What will you be known for?” heading. The recovery layer itself has no contrast or clipping defect on its changed screens; the Office career-strip change clears AA and the painted-contrast test below passes. Full data: [summary](evidence/summary.json), [before results](evidence/audit-before.json), [after results](evidence/audit-after.json).

## Performance and memory

Measured in a quiet loop: four rounds of all 15 tab switches per viewport, comparing the recovery stylesheet ON and OFF in the same page session; figures are click-to-first-frame and synchronous render (including forced layout). Headless Chrome on this computer. The audit screenshot-loop timings were noisier and are not used for this claim.

| Viewport | On: max tab frame median (ms) | On: max frame sample (ms) | On: max sync render (ms) | Off: max frame median (ms) | Used JS heap (MB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1366×768 | 61.8 | 62.2 | 51.2 | 49.2 | 38.2 |
| 1440×900 | 55.6 | 66.6 | 53.9 | 61.4 | 61.1 |
| 1920×1080 | 62.8 | 77.2 | 48.3 | 62.6 | 60.5 |
| 2560×1440 | 68.1 | 76.7 | 57.7 | 55.0 | 39.5 |

All measured interaction samples are below the 100 ms target. Across all viewports, the slowest render-only median is 27.8 ms and the slowest tab at 1440×900 is Elections (55.6 ms frame median, 25.9 ms render). DOM size stays at about 799 nodes and 77 stylesheets with the recovery layer on or off. Full data: [perf.json](evidence/perf.json).

## Tests run

`NODE_PATH=<local playwright modules> node --test tests/banner-standard-1227.test.js tests/casting.test.js tests/launcher-inventory-pin.test.js tests/people-nation-1227.test.js`

Result on the branch head: **19 passed, 0 failed** (includes the casting suite, launcher inventory pin and mounted hash checks, banner standard, and the People/Nation/Stories/Press checks).

`tests/painted-contrast-1227.test.js` passes on the branch head (**1 passed, 0 failed**, test unchanged). The inherited Office failure (`1.11 Now`) came from the gold portrait ring touching the measured line box of the career “Now” label plus the translucent career card letting the painted desk show through. The additive Office rule in `visual-recovery-1227.css` gives the career strip a dark glass background and adds 5 px of gap between the portrait ring and the label. The Stories failures from the earlier preview were fixed by Claude's later commits.

## What was inspected manually and limits

- On the merged latest preview I manually viewed after screenshots of Executive (1440, 1366), Justice (1440, 1366), Stories (1440), Economy (1440), Energy (1440), History (1440 and 1440 bottom), News (1440), Courts (1440), and earlier preview states of Office (1366, 1440), Elections (1366, 1440, 2560 and original Campaign HQ at 1440), Legislature (1440), Draft (1440 and 1440 bottom), Laws (1440), People (1440, 1366, 2560), State (1366). Not every changed screen was viewed manually at all four sizes; the automated audit covers all four.
- Desktop only. Chrome (headless) on Windows. No mobile, Firefox or Safari checks.
- Hover, selected, disabled and focus states were verified through CSS, computed-state checks and the audit heuristics; no separate pointer-hover screenshot set was captured.
- No production merge; no paid services.
