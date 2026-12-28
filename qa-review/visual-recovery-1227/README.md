# Desktop visual quality and immersion recovery — 1227

Branch: `freebuff2/desktop-visual-recovery-1227`

Built on the latest graphics preview (`origin/claude/desktop-allscreens-1227` at `aedb3de0`) and the casting preview (`origin/claude/casting-preview-1227b` at `987d5f97`). The recovery layer is additive and keeps Claude's banner, People, Press, Stories, Nation, Drafting, Report-screen, Courts, Justice, Economy, Energy, History and Executive work intact.

## Changed files

- `desktop-preview/src/visual-recovery-1227.css` (new, loaded after `src/ch151-focus.css`)
- `desktop-preview/index.html` (one stylesheet link)
- `desktop-preview/src/casting.js` (`castKnown` pins the current executive-level cabinet heads so the painted cabinet is complete)
- `desktop-preview/src/ch80.js` (People relationship value is a span, not a bold heading look-alike)
- `desktop-preview/src/raceview.js` (Elections field percentage is a span, not a bold heading look-alike)
- `desktop-preview/src/chamber-ch67.js` (Stories decision card drops the repeated title when it equals the card heading)
- `desktop-preview/tools/runtime-profile/inventory.json` and `desktop-preview/tools/runtime-profile/launch.cjs` (re-pinned runtime inventory)
- `qa-review/visual-recovery-1227/` (this report, evidence, screenshots and the two local QA scripts in `tools/`)
- No artwork, save format or gameplay code changed.

## What changed on screen

| Screen | Change | Evidence (1440×900) |
| --- | --- | --- |
| Elections (race board) | Campaign HQ painting behind the road-ahead mast, glass title card, map backing, quiet preview-layout toolbar with underline on the selected button; field share is plain emphasis, not a heading look-alike | [after](screens/after/1440x900/Elections-top.jpg) / [before](screens/before/1440x900/Elections-top.jpg), [bottom after](screens/after/1440x900/Elections-bottom.jpg) |
| Office | Balanced two-column desk file at wide desktop, quiet preview-layout toolbar, clearer selected/hover/focus states; career strip gets dark glass backing and more room between the portrait ring and the “Now” label so its gold text clears AA | [after](screens/after/1440x900/Office-top.jpg) / [before](screens/before/1440x900/Office-top.jpg), [bottom after](screens/after/1440x900/Office-bottom.jpg) / [before](screens/before/1440x900/Office-bottom.jpg) |
| Executive | Keeps Claude's governor portrait hero, painted office scene, one-line record and all departments above the fold (the recovery banner is scoped to the older layout without a hero portrait); the page title sits on a 40px strip so its line box is not clipped | [after](screens/after/1440x900/Executive-top.jpg) / [before](screens/before/1440x900/Executive-top.jpg) |
| Justice | Restored painted report masthead with emblem, readable issue date and a five-stage strip that no longer overlaps | [after](screens/after/1440x900/Justice-top.jpg) / [before](screens/before/1440x900/Justice-top.jpg), [bottom](screens/after/1440x900/Justice-bottom.jpg) |
| Legislature / Chamber | Calmer dark glass panels over painting, readable mast strip and kicker, member list backing, focus ring; Chamber business rows stack title, stage/projection and both action buttons (Project vote, Co-sponsor) so neither button covers the other; Caucus list is fully rendered for shape/text checks | [after](screens/after/1440x900/Legislature-top.jpg) / [before](screens/before/1440x900/Legislature-top.jpg) |
| Press / News | Cream search desk with dark labels, white inputs, dark submit, readable Clear/count, selected index row and underlined selected nav tabs | [after](screens/after/1440x900/News-top.jpg) / [before](screens/before/1440x900/News-top.jpg), [bottom](screens/after/1440x900/News-bottom.jpg) |
| Draft | Dark action row with light text; darker small-caps field labels on cream paper | [after](screens/after/1440x900/Draft-top.jpg) / [before](screens/before/1440x900/Draft-top.jpg), [bottom after](screens/after/1440x900/Draft-bottom.jpg) / [before](screens/before/1440x900/Draft-bottom.jpg) |
| History | Filter chips: readable default, gold selected fill, dashed disabled, hover and focus states; tighter record-strip and tab spacing brings the three record-card headings above the fold so the painted-contrast check measures 13 readable items | [after](screens/after/1440x900/History-top.jpg) / [before](screens/before/1440x900/History-top.jpg), [bottom after](screens/after/1440x900/History-bottom.jpg) / [before](screens/before/1440x900/History-bottom.jpg) |
| Laws | Small masthead spacing adjustment so the kicker clears the header; selected lawbook filter chips are underlined | [after](screens/after/1440x900/Laws-top.jpg) / [before](screens/before/1440x900/Laws-top.jpg) |
| Stories | Status counts (“need a decision / local / elsewhere”) sit in a dark pill over the painted page; the decision card no longer repeats the same title twice | [after](screens/after/1440x900/Stories-top.jpg) / [before](screens/before/1440x900/Stories-top.jpg) |
| Courts | The “How a case moves through the courts” disclosure gets dark glass backing and light gold text so it clears AA over the painted page | [after Courts capture](screens/after/1440x900/Courts-bottom.jpg) (see audit) |
| People | Relationship values use plain emphasis; selected “All” filter is underlined | [after](screens/after/1440x900/People-top.jpg) (see audit) |

Screenshots for the twelve changed screens (the ten above plus Courts and People) exist at 1366×768, 1440×900, 1920×1080 and 2560×1440 in `screens/before/<viewport>/` and `screens/after/<viewport>/`. Bottom-of-page captures at 1440×900 are included for Office, Elections, Draft, Justice, Legislature, News, History, Courts and People. All 114 screenshots (57 before, 57 after) were captured from the runtime launcher on the current head (after) and the clean latest preview `aedb3de0` (before).

## Audit results

Tool: existing `tools/qa/visual/{core,collect,png}.js` through `qa-review/visual-recovery-1227/tools/audit-preview.cjs` against the real preview launcher URL. State: Ohio State Representative, Dana Whitfield, 20 quarters, `pid75Sync("q")`; 15 tabs × 4 viewports, plus 1440×900 bottom views (75 views). Before is the clean latest preview (`aedb3de0`, `origin/claude/desktop-allscreens-1227`) with the recovery layer absent. After is the current branch head.

| Measure | Before | After |
| --- | ---: | ---: |
| Total findings | 805 | 573 |
| Blockers | 17 | **0** |
| High (all) | 419 | 376 |
| High (real, excluding intentional clipped screen-reader labels and `.sr` table captions) | 43 | **0** |
| Medium (all) | 126 | 90 |
| Medium (real, excluding the intentional dossier-ribbon name clip and `#bar` next-election clip) | 36 | **0** |
| `contrast.text` findings | 52 | **0** |
| `state.indistinct` findings | 10 | **0** |
| `state.colour-only` findings | 30 | **0** |
| `heading.duplicate` / `section.empty` | 4 / 5 | **0 / 0** |
| `contrast.comfort` (low) | 166 | 73 |
| `target.small` (low) | 32 | 23 |
| `occlusion.hit-test` (low) | 32 | 11 |
| `clip.text` (mostly intentional rail-foot screen-reader labels) | 474 | 466 |

The 17 blockers before were the Chamber business “Project vote” button fully covered by the “Co-sponsor” button in the narrow board column; the recovery layer now gives both buttons their own grid cells. The 52 `contrast.text` failures before included the Courts disclosure, Stories agenda labels, News search labels, Draft field labels and Legislature board labels; after is zero. The 36 real medium findings before were inherited contrast and clipping issues plus duplicate/empty-heading heuristics; all are cleared after. What remains after is only: 375 clipped rail-foot screen-reader labels and one clipped `.sr` table caption (intentional visually-hidden text), 75 clipped dossier-ribbon names and 15 clipped `#bar` “Next: General election” labels (intentional fixed-width chrome), and low-severity advisories (`contrast.comfort` 73 below the 7:1 reading-comfort target but above AA, `target.small` 23 on wide disclosure rows/trust bars, `occlusion.hit-test` 11 where fixed chrome overlaps scrolled content but scrolling clears it). Full data: [summary](evidence/summary.json), [before results](evidence/audit-before.json), [after results](evidence/audit-after.json).

## Performance and memory

Measured on the earlier preview head in a quiet loop: four rounds of all 15 tab switches per viewport, comparing the recovery stylesheet ON and OFF in the same page session; figures are click-to-first-frame and synchronous render (including forced layout). Headless Chrome on this computer. The recovery layer's later changes are CSS additions plus three small markup tweaks; these figures were not re-measured after the latest preview merge.

| Viewport | On: max tab frame median (ms) | On: max frame sample (ms) | On: max sync render (ms) | Off: max frame median (ms) | Used JS heap (MB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1366×768 | 61.8 | 62.2 | 51.2 | 49.2 | 38.2 |
| 1440×900 | 55.6 | 66.6 | 53.9 | 61.4 | 61.1 |
| 1920×1080 | 62.8 | 77.2 | 48.3 | 62.6 | 60.5 |
| 2560×1440 | 68.1 | 76.7 | 57.7 | 55.0 | 39.5 |

All measured interaction samples are below the 100 ms target. Across all viewports, the slowest render-only median is 27.8 ms and the slowest tab at 1440×900 is Elections (55.6 ms frame median, 25.9 ms render). Full data: [perf.json](evidence/perf.json).

## Tests run

`NODE_PATH=<local playwright modules> node --test tests/painted-contrast-1227.test.js tests/banner-standard-1227.test.js tests/casting.test.js tests/launcher-inventory-pin.test.js tests/people-nation-1227.test.js tests/history-record-1227.test.js tests/meeting-narrow-1228.test.js`

Result on the branch head: **33 passed, 0 failed** (includes painted WCAG AA contrast across all 15 tabs, banner standard, casting suite, launcher inventory pin and mounted hash checks, People/Nation/Stories/Press, History record/timeline, Executive/Economy/Energy/Justice/Office checks, and Chamber meeting narrow layouts).

`tests/painted-contrast-1227.test.js` passes unchanged (**1 passed, 0 failed**). History now shows 13 measured text items above the fold (the test requires at least 12), and the earlier Office “Now” failure stays fixed. No test assertion was weakened.

## What was inspected manually and limits

- On the merged latest preview I manually viewed the refreshed 1440×900 after screenshots of all twelve changed screens: Executive (hero and banner), History (record strip and panels), Courts (rules disclosure glass bar), Legislature (Chamber business rows show both “Project vote” and “Co-sponsor” side by side, clear of each other), People, News (underlined selected tabs), Office (career-strip gold text on dark glass), Stories, Draft, Elections, Justice and Laws. Earlier inspections on the merged preview also checked the 1366 Chamber business rows for button overlap.
- Desktop only. Chrome (headless) on Windows. No mobile, Firefox or Safari checks.
- Hover, selected, disabled and focus states were verified through CSS, computed-state checks and the audit heuristics; no separate pointer-hover screenshot set was captured.
- No production merge; no paid services.
