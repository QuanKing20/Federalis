"use strict";
(() => {
  const base = Preview.base, keys = Object.keys(base), enhanced = Object.fromEntries(keys.map(k => [k, window[k]]));
  const LG = { original: 0, M1: 1, M2: 2, A: 3, B: 4 };
  const LG_VALUE = ["original", "M1", "M2", "A", "B"];
  // Only a deliberate Settings choice persists. An explicit design URL takes priority.
  const savedChamberKey = "chamberPreference";
  try {
    const search = new URLSearchParams(location.search);
    const preferred = comparisonStorage.getItem(savedChamberKey);
    if (!["look","leg","legislature"].some(key => search.has(key)) && LG_VALUE.includes(preferred)) Preview.legislature = preferred;
  } catch (_) {}
  const dialog = document.createElement("dialog");
  dialog.id = "designs"; dialog.setAttribute("aria-labelledby", "designTitle");
  // Every choice in plain words: [value, name, what you will see]. The order of the fields is Preview.fields.
  const OLD = ["original", "First version", "The plainest arrangement, from before the redesigns."];
  const CHOICES = {
    opening: ["Title screen and new career", [OLD, ["A", "Card near the center", "The menu card stands close to the center."], ["B", "Newspaper", "The card near the center, with newspaper-style steps in character creation."], ["C", "Side by side", "The title on the left and the menu card on the right."]]],
    shell: ["Menu and top bar", [["original", "First version", "A wide menu on the left with named groups and a gold Advance button."], ["A", "Open menu", "The menu on the left is always open, and your figures run along the top."], ["B", "Folding menu", "The menu folds down to icons and opens when you point at it."], ["proto-a", "Slim top bar", "The first version’s menu with a slimmer top bar."], ["proto-b", "Menu on top", "All pages in one row along the top, so the page is wider."]]],
    theme: ["Colors and materials", [["original", "Plain", "No extra color or material."], ["foundation", "Brass and slate", "Dark panels with brass lines, used across the game."], ["chamber-a", "Institutional", "Brass and slate with squarer, quieter panels."], ["chamber-b", "Command desk", "Brass and slate with stronger panel edges."]]],
    refine: ["Page titles", [["on", "Slim", "Chamber and Executive open with a slim title over the picture."], ["classic", "Boxed", "Chamber and Executive open with a boxed title band."]]],
    elections: ["Elections", [["original", "First version", "Looks the same as Campaign headquarters now."], ["A", "Briefing", "Looks the same as Campaign headquarters now."], ["B", "Broadcast", "Looks the same as Campaign headquarters now."], ["C", "Campaign headquarters", "Your portrait, the head-to-head and the next contest."], ["D", "Campaign console", "Two columns: campaign work on the left, polls on the right."], ["E", "Campaign folio", "Two columns with your figures in one row at the top."]]],
    night: ["Election night", [OLD, ["A", "Broadcast", "Results come in as on television."], ["B", "Case file", "Results laid out as a written file."]]],
    people: ["People", [OLD, ["A", "Portrait gallery", "Chambers as plain tabs above the list."], ["B", "Influence roll", "Chambers as buttons above the list."]]],
    stories: ["Stories", [["original", "First version", "Looks the same as Case file now."], ["A", "Case file", "One situation at a time, with its history beside it."], ["B", "Front page", "Looks the same as Case file now."]]],
    press: ["Press", [["original", "First version", "Dark pages with a news wire on top."], ["A", "Printed newspaper", "Black ink on cream paper."], ["B", "News broadcast", "Blue panels, with the poll beside the top story."], ["C", "Gallery", "Dark pages with a large headline."], ["D", "Folio", "Dark pages in three columns."]]],
    legislature: ["Chamber", [OLD, ["M1", "Chamber floor", "A dark room with the seats beside your bills."], ["M2", "Printed daily calendar", "Everything before the chamber on one sheet of paper."], ["A", "Institutional", "The chamber, your bills and the leaders in dark panels."], ["B", "Floor operations", "Your desk, the seats and the last vote side by side."]]],
    executive: ["Executive", [["original", "First version", "A list of departments and how well they work."], ["a", "Cabinet cards", "The governor or President on top, then a card for every department head."], ["b", "Cabinet room", "Pick a department from a list and read about it beside the list."]]],
    courts: ["Courts", [OLD, ["A", "Judges first", "The bench on top, the cases under it."], ["B", "Cases first", "The cases on top, the bench under them."]]],
    laws: ["Laws and drafting", [OLD, ["A", "Lawbook", "The laws in force as a book of records."], ["B", "Review desk", "Looks the same as Lawbook now."]]],
    national: ["Nation, Economy, Energy, Justice, History", [OLD, ["A", "Map and charts", "A state map, tables and timelines."], ["B", "Square map and charts", "The same, but every state has the same size on the map."]]]
  };
  const GROUPS = [["The whole game", ["opening", "shell", "theme", "refine"]], ["Your career", ["elections", "night", "people", "stories", "press"]], ["Government and nation", ["legislature", "executive", "courts", "laws", "national"]]];
  dialog.innerHTML = `<form method="dialog">
<header><h2 id="designTitle">Page designs</h2><p>Your choices last until you close the game. They never change your career.</p>
<div class="choices" role="group" aria-label="Quick choices"><button type="button" value="dusk">The usual look</button><button type="button" value="original">Original layouts everywhere</button></div></header>
<div class="designs-body">${GROUPS.map(([title, list]) => `<fieldset><legend>${title}</legend>${list.map(f => `<div class="ds-row"><label for="ds-${f}">${CHOICES[f][0]}</label><p id="ds-${f}-note"></p><select id="ds-${f}" name="${f}" aria-describedby="ds-${f}-note">${CHOICES[f][1].map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></div>`).join("")}</fieldset>`).join("")}
<fieldset class="prev-import"><legend>Careers from an older copy</legend><p>If you played an earlier edition of the game in this browser, you can copy a career from it. Nothing you have now is replaced.</p><button type="button" id="prev-import-btn">Look for older careers</button><div id="prev-import-list" hidden></div></fieldset></div>
<footer><button type="button" class="ds-more" hidden>More choices below ↓</button><button value="cancel" type="button">Cancel</button><button value="apply">Use these designs</button></footer></form>`;
  document.body.append(dialog);
  const form = dialog.querySelector("form");
  function notes() { for (const f of Preview.fields) { const v = form.elements[f].value, c = CHOICES[f][1].find(o => o[0] === v); dialog.querySelector(`#ds-${f}-note`).textContent = c ? c[2] : ""; } }
  function fill(values) { Preview.fields.forEach((k, i) => { form.elements[k].value = values[i]; if (form.elements[k].value !== values[i]) form.elements[k].value = k === "refine" ? "classic" : "original"; }); notes(); }
  form.addEventListener("change", notes);
  // Say when there is more to see: the list can end neatly between two rows and look complete.
  const body = dialog.querySelector(".designs-body"), more = dialog.querySelector(".ds-more");
  const moreCheck = () => { more.hidden = body.scrollHeight - body.scrollTop - body.clientHeight < 24; };
  body.addEventListener("scroll", moreCheck); window.addEventListener("resize", () => { if (dialog.open) moreCheck(); });
  more.onclick = () => body.scrollBy({ top: body.clientHeight * .8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  Preview.open = () => { fill(Preview.fields.map(k => Preview[k])); dialog.querySelector("#prev-import-list").hidden = true; dialog.showModal(); body.scrollTop = 0; moreCheck(); };
  dialog.querySelectorAll(".choices button").forEach(b => b.onclick = () => fill(Preview.presets[b.value]));
  form.querySelector("[value=cancel]").onclick = () => dialog.close();
  form.onsubmit = e => {
    e.preventDefault();
    for (const k of Preview.fields) Preview[k] = form.elements[k].value;
    if (!["on", "classic"].includes(Preview.refine)) Preview.refine = "on";
    dialog.close(); render();
    if (!document.querySelector(".night[role=dialog]")) document.querySelector(".looks,.op-switch button:last-child,.baseline-look")?.focus({ preventScroll: true });
  };
  document.addEventListener("change", e => {
    if (e.target && e.target.id === "leg-layout") {
      Preview.legislature = LG_VALUE[Number(e.target.value)] || "original";
      try { comparisonStorage.setItem(savedChamberKey, Preview.legislature); } catch (_) {}
    }
  }, true);
  document.addEventListener("click", e => {
    if (e.target && e.target.closest && e.target.closest(".lgx-recovery button")) Preview.legislature = "original";
    // Dispatch shell (#297): a pointer click on a rail destination leaves focus inside the rail, and :focus-within
    // would keep the 218px overlay open over the page after the pointer leaves. Blur pointer-activated rail buttons
    // after their click handler runs; keyboard activation keeps focus so the rail still opens for keyboard users.
    const rb = e.detail > 0 && e.target && e.target.closest ? e.target.closest(".rail .nv") : null;
    if (rb) setTimeout(() => { try { const a = document.activeElement; if (a && a.closest && a.closest(".rail .nv")) a.blur(); } catch (err) {} }, 0);
  }, true);
  const prevBtn = dialog.querySelector("#prev-import-btn"), prevList = dialog.querySelector("#prev-import-list");
  prevBtn.onclick = () => {
    const slots = Preview.previousSlots();
    prevList.replaceChildren(); prevList.hidden = false;
    const note = document.createElement("p"); note.className = "prev-import-note"; note.setAttribute("role","status");
    if (!slots.length) {
      note.textContent = "No older careers were found in this browser. If you exported one to a file, use Load career, then Import save file.";
      prevList.append(note); return;
    }
    note.textContent = "Choose a career to copy it into an empty save slot. It is not opened until you load it.";
    prevList.append(note);
    for (const s of slots) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "prev-slot";
      b.textContent = `${s.slot === "A" ? "Autosave" : "Slot " + s.slot} · ${s.nm}${s.off ? " · " + s.off : ""}${s.when ? " · " + s.when : ""}`;
      b.onclick = () => {
        const result = Preview.importPrevious(s.ns, s.slot);
        if (!result.ok) {
          note.textContent = result.reason === "full" ? "No empty manual save slot. Nothing was overwritten. Export one of your careers to a file under Load career, then try again." : result.reason === "invalid" ? "That earlier save is damaged or unsupported. Nothing was changed." : "The earlier save could not be copied. Existing saves are untouched.";
          return;
        }
        note.textContent = (result.already ? "Already copied into Slot " : "Copied into Slot ") + result.slot + ". Your current career and all existing saves are unchanged. Open Load career to play it.";
        b.disabled = true;
        if (!prevList.querySelector(".prev-open-archive")) {
          const open = document.createElement("button"); open.type = "button"; open.className = "prev-open-archive"; open.textContent = "Open Load career";
          open.onclick = () => { dialog.close(); mnGo("load"); };
          prevList.append(open);
        }
      };
      prevList.append(b);
    }
  };
  document.addEventListener("keydown", e => {
    if (dialog.open) { e.stopImmediatePropagation(); return; }
    if (e.altKey && e.code === "KeyG") { e.preventDefault(); e.stopImmediatePropagation(); Preview.open(); }
  }, true);
  let lastExec = null;
  let lastShell = null;
  let lastNat = null, lastLg = null;
  const execWant = () => Preview.executive === "a" || Preview.executive === "b" ? Preview.executive : "";
  const shellWant = () => Preview.shell === "A" ? 1 : Preview.shell === "B" ? 2 : 0;
  const shellValue = n => n === 2 ? "B" : n === 1 ? "A" : "original";
  const natWant = () => Preview.national === "A" ? 1 : Preview.national === "B" ? 2 : 0;
  const natValue = n => n === 2 ? "B" : n === 1 ? "A" : "original";
  const themeWant = () => ["foundation", "chamber-a", "chamber-b"].includes(Preview.theme) ? Preview.theme : "";
  const viewChoices = () => (typeof Preview.views === "object" && Preview.views) ? Preview.views : {};
  // V6 unified lane controls: body attributes apply the People/Courts/Stories/Laws treatments under every theme.
  // Original removes the attribute completely; nothing is written to game state, saves or the seeded stream.
  function applyLaneAttributes() {
    const b = document.body;
    if (!b) return;
    const set = (attr, value) => {
      if (value === "A" || value === "B") b.setAttribute(attr, value.toLowerCase());
      else b.removeAttribute(attr);
    };
    set("data-pp", Preview.people);
    set("data-pc", Preview.courts);
    set("data-ss", Preview.stories);
    set("data-sl", Preview.laws);
  }
  window.__CIR_REFINE__ = Preview.refine !== "classic";
  const draw = render0;
  window.render0 = () => {
    Opening.select(Preview.opening);
    Object.assign(window, Opening.active() ? enhanced : base);
    if (typeof ST !== "undefined") {
      // Settings calls stSet("lg", ...). Adopt that change before drawing; without this the Chamber row in Settings did nothing.
      const curLg = Number(ST.lg) || 0, lgNames = ["original", "M1", "M2", "A", "B"];
      if (lastLg !== null && curLg !== lastLg && Preview.lgIndex(Preview.legislature) === lastLg && lgNames[curLg]) Preview.legislature = lgNames[curLg];
      ST.lg = lastLg = Preview.lgIndex(Preview.legislature);
      const cur = ST.exg === "a" || ST.exg === "b" ? ST.exg : "";
      // The footer switch and Settings call xgSet(), which changes ST.exg directly. Adopt that change before drawing.
      if (lastExec !== null && cur !== lastExec) Preview.executive = cur || "original";
      const want = execWant();
      ST.exg = want;
      if (want && ST.ex2) { ST.ex2 = 0; try { comparisonStorage.setItem("rpsSet", JSON.stringify(ST)); } catch (e) {} }
      lastExec = want;
      // Shared interface shell (#294/#297): Settings calls stSet("shell", ...). Adopt a Settings change into Designs
      // before drawing; a Designs change writes through stSet so the Settings row and shellAttrs() stay unified.
      const curShell = Number(ST.shell) === 2 ? 2 : Number(ST.shell) === 1 ? 1 : 0;
      const shellFromDesigns = shellWant();
      if (lastShell !== null && curShell !== lastShell && shellFromDesigns === lastShell) Preview.shell = shellValue(curShell);
      const wantedShell = shellWant();
      if (curShell !== wantedShell) { try { stSet("shell", wantedShell, 1); } catch (e) { ST.shell = wantedShell; } }
      lastShell = wantedShell;
      // CH19 National screens: Settings calls stSet("nat", ...). Adopt a Settings change into Designs before drawing;
      // a Designs change writes through stSet so Settings #nat-view and the national screens stay unified.
      const curNat = Number(ST.nat) === 2 ? 2 : Number(ST.nat) === 1 ? 1 : 0;
      const natFromDesigns = natWant();
      if (lastNat !== null && curNat !== lastNat && natFromDesigns === lastNat) Preview.national = natValue(curNat);
      const wantedNat = natWant();
      if (curNat !== wantedNat) { try { stSet("nat", wantedNat, 1); } catch (e) { ST.nat = wantedNat; } }
      lastNat = wantedNat;
    }
    window.__CIR_REFINE__ = Preview.refine !== "classic";
    applyLaneAttributes();
    window.__EL_FORCE_VARIANT__ = Preview.elections === "original" ? "base" : Preview.elections;
    window.__NIGHT_VARIANT__ = Preview.night === "original" ? "" : Preview.night;
    const theme = themeWant();
    // Chamber 01 (#287) is a complete shell treatment; suppress the older proto/proto-A/B shell classes while
    // chamber-a/chamber-b is active so proto.css !important card/surface rules do not override its byte-exact CSS.
    // Navigation A/B are the shared #294/#297 interface shells (body[data-shell] set by shellAttrs); proto-a/proto-b
    // preserve the earlier V5/V6 slate and top-navigation prototypes as explicit options.
    const legacyShell = ["proto-a", "proto-b"].includes(Preview.shell);
    const shell = G && !MN.on && legacyShell && !["chamber-a", "chamber-b"].includes(theme) ? (Preview.shell === "proto-a" ? "A" : "B") : "";
    for (const el of [document.documentElement, document.body]) {
      el.classList.toggle("proto", !!shell);
      for (const k of ["A", "B"]) el.classList.toggle("proto-" + k.toLowerCase(), shell === k);
    }
    // Chamber adapter boundary: restore any prior view mounts, apply the scoped theme before drawing, then mount
    // the registered views after the new screen DOM exists. Original removes every foundation attribute/class.
    Chamber.restoreViews(document);
    Chamber.applyTheme(theme);
    draw();
    // Accessibility (WCAG 2.5.3): under the People lane treatments the card's full visible text (name, role,
    // background, relationship) is its name; a shorter aria-label would override and mismatch the visible label.
    if (document.body.hasAttribute("data-pp")) {
      for (const card of document.querySelectorAll('main.view[data-screen="People"] .person-card[aria-label]')) card.removeAttribute("aria-label");
    }
    // Accessibility (WCAG 2.5.3): the Legislature A project-vote button's visible text is "Project vote";
    // include it in the accessible name instead of replacing it with the longer description.
    for (const btn of document.querySelectorAll('main.view[data-screen="Legislature"] button[aria-label^="Color the seating plan by likely vote on "]')) {
      const label = btn.getAttribute("aria-label");
      if (!label.startsWith("Project vote:")) btn.setAttribute("aria-label", "Project vote: " + label.charAt(0).toLowerCase() + label.slice(1));
    }
    Chamber.syncViews(viewChoices(), document);
    // Accessibility (WCAG 2.5.3) for the Dispatch shell pin: keep its visible label ("Keep menu open" /
    // "Collapse menu") inside the accessible name; the longer explanation stays on the tooltip.
    for (const pin of document.querySelectorAll(".rail-pin")) {
      const label = (pin.querySelector("span") ? pin.querySelector("span").textContent : pin.textContent || "").trim();
      if (label) { const old = pin.getAttribute("aria-label"); if (old && old !== label) pin.setAttribute("data-t", old); pin.setAttribute("aria-label", label); }
    }
    const legSelect = document.getElementById("leg-layout");
    if (legSelect && typeof ST !== "undefined") legSelect.value = String(ST.lg || 0);
    const title = document.querySelector(".mn-title .menu-section-title");
    if (title) title.insertAdjacentHTML("beforeend", '<button class="baseline-look" onclick="Preview.open()">Designs</button>');
  };
  // Keep keyboard focus visible after the shared modal focus path runs (restore calls dwFocus after render0):
  // on a tall Night result it focuses the first button with preventScroll, which can leave Continue off-screen.
  const baseRender = window.render;
  window.render = function () {
    baseRender();
    const nd = document.querySelector(".night[role=dialog]");
    if (nd && nd.contains(document.activeElement)) {
      const a = document.activeElement, r = a.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth)) {
        try { a.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
      }
    }
  };
})();
