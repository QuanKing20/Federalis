# Desktop visual quality and immersion recovery — 1227 (Phase 1 + Phase 2)

Branch: `freebuff2/desktop-visual-recovery-1227`

Built on the latest graphics preview (`origin/claude/desktop-allscreens-1227` at `aedb3de0`) and the casting preview (`origin/claude/casting-preview-1227b` at `987d5f97`). The launch.cjs merge conflict from `aedb3de0` is resolved, the runtime inventory is re-pinned, and the branch includes `a8adbf89`. Upstream commits `905dea77` (People roster portraits on short desktops) and `dbc79701` (CI Playwright setup) are merged and preserved; the People short-desktop title is kept at 40 px so the banner standard still passes. Phase 2 adds 125% scaling, interactive-state coverage and fixes for the issues those passes found. The recovery layer is additive and keeps Claude's banner, People, Press, Stories, Nation, Drafting, Report-screen, Courts, Justice, Economy, Energy, History and Executive work intact.

## Changed files

- `desktop-preview/src/visual-recovery-1227.css` (new, loaded after `src/ch151-focus.css`)
- `desktop-preview/index.html` (one stylesheet link)
- `desktop-preview/src/casting.js` (`castKnown` pins the current executive-level cabinet heads so the painted cabinet is complete)
- `desktop-preview/src/ch80.js` (People relationship value is a span, not a bold heading look-alike)
- `desktop-preview/src/raceview.js` (Elections field percentage is a span, not a bold heading look-alike)
- `desktop-preview/src/chamber-ch67.js` (Stories decision card drops the repeated title when it equals the card heading)
- `desktop-preview/tools/runtime-profile/inventory.json` and `desktop-preview/tools/runtime-profile/launch.cjs` (re-pinned runtime inventory; merge conflict resolved)
- `.github/workflows/test.yml` (upstream `dbc79701`: installs Playwright for the Chamber meeting CI shard)
- `qa-review/visual-recovery-1227/` (this report, evidence, screenshots and three local QA scripts in `tools/`)
- No artwork, save format or gameplay code changed.

## What changed on screen

| Screen | Change | Evidence (1440×900) |
| --- | --- | --- |
| Elections (race board) | Campaign HQ painting behind the road-ahead mast, glass title card, map backing, quiet preview-layout toolbar with underline on the selected button; field share is plain emphasis, not a heading look-alike | [after](screens/after/1440x900/Elections-top.jpg) / [before](screens/before/1440x900/Elections-top.jpg), [bottom after](screens/after/1440x900/Elections-bottom.jpg) |
| Office | Balanced two-column desk file at wide desktop, quiet preview-layout toolbar, clearer selected/hover/focus states; career strip gets dark glass backing and more room between the portrait ring and the “Now” label so its gold text clears AA; “Your work in motion” summary has a 24 px target | [after](screens/after/1440x900/Office-top.jpg) / [before](screens/before/1440x900/Office-top.jpg), [bottom after](screens/after/1440x900/Office-bottom.jpg) / [before](screens/before/1440x900/Office-bottom.jpg) |
| Executive | Keeps Claude's governor portrait hero, painted office scene, one-line record and all departments above the fold (the recovery banner is scoped to the older layout without a hero portrait); the page title sits on a 40px strip so its line box is not clipped; department names wrap instead of truncating at scaled / narrow desktop widths | [after](screens/after/1440x900/Executive-top.jpg) / [before](screens/before/1440x900/Executive-top.jpg), [125% after](screens/125/after/1440x900@125%/Executive-top.jpg) / [before](screens/125/before/1440x900@125%/Executive-top.jpg) |
| Justice | Restored painted report masthead with emblem, readable issue date and a five-stage strip that no longer overlaps | [after](screens/after/1440x900/Justice-top.jpg) / [before](screens/before/1440x900/Justice-top.jpg), [bottom](screens/after/1440x900/Justice-bottom.jpg) |
| Legislature / Chamber | Calmer dark glass panels over painting, readable mast strip and kicker, member list backing, focus ring; Chamber business rows stack title, stage/projection and both action buttons (Project vote, Co-sponsor) so neither button covers the other; all panel content stays rendered (`content-visibility: visible`) so off-screen panels are never reported empty | [after](screens/after/1440x900/Legislature-top.jpg) / [before](screens/before/1440x900/Legislature-top.jpg), [125% after](screens/125/after/1440x900@125%/Legislature-bottom.jpg) / [before](screens/125/before/1440x900@125%/Legislature-bottom.jpg) |
| Press / News | Cream search desk with dark labels, warm paper inputs, dark submit, readable Clear/count, selected index row and underlined selected nav tabs; at scaled/narrow widths the page heading sits on a dark glass plate so it clears contrast over the painting | [after](screens/after/1440x900/News-top.jpg) / [before](screens/before/1440x900/News-top.jpg), [125% after](screens/125/after/1440x900@125%/News-top.jpg) / [before](screens/125/before/1440x900@125%/News-top.jpg) |
| Draft | Dark action row with light text; darker small-caps field labels on cream paper | [after](screens/after/1440x900/Draft-top.jpg) / [before](screens/before/1440x900/Draft-top.jpg), [bottom after](screens/after/1440x900/Draft-bottom.jpg) / [before](screens/before/1440x900/Draft-bottom.jpg) |
| History | Filter chips: readable default, gold selected fill, dashed disabled, hover and focus states; tighter record-strip and tab spacing brings the three record-card headings above the fold so the painted-contrast check measures 13 readable items | [after](screens/after/1440x900/History-top.jpg) / [before](screens/before/1440x900/History-top.jpg), [bottom after](screens/after/1440x900/History-bottom.jpg) / [before](screens/before/1440x900/History-bottom.jpg) |
| Laws | Small masthead spacing adjustment so the kicker clears the header; selected lawbook filter chips are underlined | [after](screens/after/1440x900/Laws-top.jpg) / [before](screens/before/1440x900/Laws-top.jpg) |
| Stories | Status counts (“need a decision / local / elsewhere”) sit in a dark pill over the painted page; the decision card no longer repeats the same title twice; “The file” and “Recently closed” summaries have 24 px targets | [after](screens/after/1440x900/Stories-top.jpg) / [before](screens/before/1440x900/Stories-top.jpg) |
| Courts | The “How a case moves through the courts” disclosure gets dark glass backing and light gold text so it clears AA; bench names sit on dark pills so names over the painted chamber clear contrast at all widths; “How these courts work” summary has a 24 px target | [after](screens/after/1440x900/Courts-bottom.jpg) / [before](screens/before/1440x900/Courts-bottom.jpg), [125% after](screens/125/after/1440x900@125%/Courts-bottom.jpg) / [before](screens/125/before/1440x900@125%/Courts-bottom.jpg) |
| People | Relationship values use plain emphasis; selected “All” filter is underlined; upstream `905dea77` lets the relationship summary span the roster at short or narrower desktops so portraits stay visible | [after](screens/after/1440x900/People-top.jpg) / [before](screens/before/1440x900/People-top.jpg), [125% after](screens/125/after/1440x900@125%/People-top.jpg) / [before](screens/125/before/1440x900@125%/People-top.jpg) |

Economy, Energy and State already match the Chamber's painted institutional style (dark glass panels over painting, large serif hierarchy, strong map/chart focus); no new styling was needed there. All 15 desktop screens now have before/after captures at all four sizes.

Screenshots:
- `screens/before/<viewport>/` and `screens/after/<viewport>/`: all 15 desktop screens at 1366×768, 1440×900, 1920×1080 and 2560×1440, plus 1440×900 bottom captures (15 screens × 5 = 75 per direction; 150 total).
- `screens/125/before/<viewport@125%>/` and `screens/125/after/<viewport@125%>/`: the seven screens changed for 125% scaling or short-desktop layout (News, Courts, Executive, Legislature, Office, Stories, People) at all four sizes plus 1440×900 bottoms (35 per direction; 70 total).
- `screens/states/`: 22 captures of overlays and expanded panels at 1440×900.
- Total: 242 screenshots. Before is clean preview `aedb3de0`; after is the merged Phase 2 branch head.

## Audit results

Tool: existing `tools/qa/visual/{core,collect,png}.js` through `qa-review/visual-recovery-1227/tools/audit-preview.cjs` against the real preview launcher URL. State: Ohio State Representative, Dana Whitfield, 20 quarters, `pid75Sync("q")`; 15 tabs × 4 viewports, plus 1440×900 bottom views (75 views). Before is the clean latest preview (`aedb3de0`, `origin/claude/desktop-allscreens-1227`). After is the Phase 2 branch head.

| Measure | Before (100%) | After (100%) | Before 125% (start of Phase 2) | After 125% |
| --- | ---: | ---: | ---: | ---: |
| Total findings | 805 | 557 | 461 | 440 |
| Blockers | 17 | **0** | 0 | **0** |
| High (all) | 419 | 376 | 302 | 301 |
| High (real, excluding intentional clipped screen-reader labels and `.sr` table captions) | 43 | **0** | 2 | **0** |
| Medium (all) | 126 | 90 | 78 | 75 |
| Medium (real, excluding the intentional dossier-ribbon name clip and `#bar` next-election clip) | 36 | **0** | 2 | **0** |
| `contrast.text` findings | 52 | **0** | 2 | **0** |
| `section.empty` findings | 5 | **0** | 2 | **0** |
| `clip.truncated` findings | 0 | **0** | 2 | **0** |
| `state.indistinct` findings | 10 | **0** | 0 | **0** |
| `state.colour-only` findings | 30 | **0** | 0 | **0** |
| `heading.duplicate` findings | 4 | **0** | 0 | **0** |
| `contrast.comfort` (low) | 166 | 71 | 51 | 50 |
| `target.small` (low) | 32 | 9 | 20 | 6 |
| `occlusion.hit-test` (low) | 32 | 11 | 6 | 6 |
| `clip.text` (mostly intentional rail-foot screen-reader labels) | 474 | 466 | 376 | 376 |

The 17 blockers before were the Chamber business “Project vote” button covered by “Co-sponsor”; both now have their own cells. The 52 `contrast.text` failures before included Courts, Stories, News, Draft and Legislature labels; after is zero. All 25 colour-only indicators were corrected earlier with underlines on selected controls (People, Laws, News). The remaining findings after are only intentional clipped screen-reader/chrome labels (rail-foot labels, dossier-ribbon name, `#bar` next-election, `.sr` table caption), low contrast-comfort notes below the 7:1 reading-comfort target but above AA, the small People trust bars (role=img, 6–9 advisory), one Office “How this works” summary at 100% (advisory), and `occlusion.hit-test` notes where content scrolled under the sticky dossier ribbon is still reachable when scrolled (`bestShareWhenScrolled: 1`). Full data: [summary](evidence/summary.json), [before 100%](evidence/audit-before.json), [after 100%](evidence/audit-after.json), [after 125%](evidence/audit-after-125.json).

### 125% scaling and false-positive investigation

The first 125% pass rendered at device pixel ratio 1.25 while the audit samples screenshot pixels against CSS boxes. That mismatch produced false text-contrast and tiny-text findings (80 `contrast.text` and 63 `text.tiny`, including obvious good buttons such as “Advance a quarter”). The audit tool now runs the 125% pass at the reduced CSS viewport (physical size ÷ 1.25) with pixel ratio 1, so screenshot pixels and element boxes share one coordinate space. No threshold or check was removed. The corrected 125% pass then found four real issues, all fixed: News heading contrast (2.91:1), Courts bench name contrast (3.99:1), Executive department-name ellipsis, and 20–21 px summary targets, plus two false `section.empty` readings caused by `content-visibility: auto` skipping off-screen Legislature panels (now `content-visibility: visible`).

## Interactive states, overlays and scrolling

Tool: `qa-review/visual-recovery-1227/tools/audit-states.cjs` (1440×900, real launcher, same rubric). 38 states checked: 7 overlays (profile drawer, How to Play handbook, Save & Load, Settings, Main menu, Designs dialog, toast), 15 tabs with every `<details>` panel expanded, keyboard focus on the first 8 stops of every tab, and hover feedback on the rail and content controls.

- Findings: 0 blockers, 0 real high, 0 real medium. Remaining: 36 low `contrast.comfort` notes and intentional rail-foot/dossier-ribbon clipped screen-reader labels.
- Keyboard focus: 0 missing focus indicators across all 15 tabs.
- Hover: inactive rail nav and content buttons show a visible hover change.
- Overlays and expanded panels were viewed in the state screenshots; all use the dark glass institutional style with readable text.
- Scrolling: each tab is captured at top and at the bottom at 1440×900 (100% and 125% runs); content scrolled under the sticky dossier ribbon is reachable once scrolled (`bestShareWhenScrolled: 1`), and no control is trapped.

## Performance and memory

Measured on the earlier preview head in a quiet loop: four rounds of all 15 tab switches per viewport, comparing the recovery stylesheet ON and OFF in the same page session; figures are click-to-first-frame and synchronous render (including forced layout). Headless Chrome on this computer. Phase 2 changes are CSS-only (plus removing `content-visibility: auto` from small Legislature panels); these figures were not re-measured after the latest preview merge.

| Viewport | On: max tab frame median (ms) | On: max frame sample (ms) | On: max sync render (ms) | Off: max frame median (ms) | Used JS heap (MB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1366×768 | 61.8 | 62.2 | 51.2 | 49.2 | 38.2 |
| 1440×900 | 55.6 | 66.6 | 53.9 | 61.4 | 61.1 |
| 1920×1080 | 62.8 | 77.2 | 48.3 | 62.6 | 60.5 |
| 2560×1440 | 68.1 | 76.7 | 57.7 | 55.0 | 39.5 |

All measured interaction samples are below the 100 ms target. Across all viewports, the slowest render-only median is 27.8 ms and the slowest tab at 1440×900 is Elections (55.6 ms frame median, 25.9 ms render). Full data: [perf.json](evidence/perf.json).

## Tests run

`NODE_PATH=<local playwright modules> node --test tests/painted-contrast-1227.test.js tests/banner-standard-1227.test.js tests/casting.test.js tests/launcher-inventory-pin.test.js tests/people-nation-1227.test.js tests/history-record-1227.test.js tests/meeting-narrow-1228.test.js`

Result on the Phase 2 branch head: **33 passed, 0 failed** (includes painted WCAG AA contrast across all 15 tabs, banner standard, casting suite, launcher inventory pin and mounted hash checks, People/Nation/Stories/Press, History record/timeline, Executive/Economy/Energy/Justice/Office checks, and Chamber meeting narrow layouts).

`tests/painted-contrast-1227.test.js` passes unchanged (**1 passed, 0 failed**). History now shows 13 measured text items above the fold (the test requires at least 12), and the earlier Office “Now” failure stays fixed. No test assertion was weakened.

## What was inspected manually and limits

- Viewed refreshed after screenshots at 1440×900 for all fifteen screens, including the 125% captures for the seven Phase 2 screens (News heading plate, Courts bench pills, Executive wrapped names, Legislature panels, Office and Stories summaries, People short-desktop roster), plus the overlay/expanded state captures.
- Other viewport sizes are covered by the automated audit and screenshots; not every screen was manually viewed at all four sizes, and 125% captures cover the seven changed screens while the 125% audit covers all 15 tabs at all four sizes.
- Desktop only. Chrome (headless) on Windows. No mobile, Firefox or Safari checks.
- Hover, selected, disabled, focus and keyboard states were verified through CSS, computed-state checks and the audit; hover changes were measured for representative controls, not captured as separate pointer-hover screenshots for every control.
- No production merge; no paid services. Draft PR only.
