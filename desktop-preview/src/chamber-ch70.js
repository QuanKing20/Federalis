"use strict";
// CH70 comparison-only desktop designs for the Chamber (Legislature) and History screens (V8.4.6). Default OFF: with no switch the page is exactly V8.4.5.
// Switches (independent of ?ch52, ?ch59, ?ch63, ?ch67): ?ch70c=A|B|off (Alt+Shift+Y cycles off/A/B) for the Chamber,
//                                                      ?ch70h=A|B|off (Alt+Shift+U cycles off/A/B) for History ("Your career").
// Post-render DOM work only. The Chamber designs MOVE the production panels (seating plan, business, signature desk, own bills, division,
// leaders, committees ...) into a new board; nothing is rebuilt, so every control is the production control. The History designs build a
// chronological record from stored fields only (G.ms, me.car, me.acc, G.dl, recOf) and move the production voting record, allies and
// promises panels. It never writes G, never calls rnd() or Math.random, never creates people, never touches storage or saves.
// Every dynamic string goes through esc(); text and quarters shown are stored fields.
(() => {
  const html = document.documentElement, qs = new URLSearchParams(location.search);
  const VARS = ["", "A", "B"], KEY = { c: "ch70c", h: "ch70h" };
  let obs = null, raf = 0;
  const have = () => typeof esc === "function" && typeof G !== "undefined" && G && G.me;
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const E = s => esc(String(s == null ? "" : s));
  const plural = (n, a, b) => n + " " + (n === 1 ? a : (b || a + "s"));
  const go = (label, to, cls) => { const b = el("button", (cls || "s") + " ch70-go"); b.type = "button"; b.textContent = label; b.addEventListener("click", () => { try { tab = to; render(); } catch (e) {} }); return b; };

  // =============================================== CHAMBER =====================================================
  // Panels are found by their production classes and moved, never copied. Anything not recognised stays in place under the board.
  function chamber(main, V) {
    const root = main.querySelector(":scope > .lgx");
    if (!root || root.querySelector(":scope > .ch70-board")) return false;
    const pick = s => root.querySelector(s);
    const P = { mast: pick(".cir-mast, .lgx-a-mast"), meet: pick(".lgx-meeting"), sign: pick(".lgx-sign"), seat: pick(".lgx-seating"), fig: pick(".lgx-figures-panel"), biz: pick(".lgx-biz"),
      div: pick(".lgx-division"), lead: pick(".lgx-leaders"), own: pick(".lgx-own"), comm: pick(".lgx-committees"), cau: pick(".lgx-caucus"), rec: pick(".lgx-record-all"), rout: pick(".lgx-routine") };
    if (!P.seat) return false;
    const board = el("div", "ch70-board ch70-" + V.toLowerCase()), put = (to, ...n) => { for (const x of n) if (x) to.append(x); return to; };
    board.dataset.ch70 = V;
    const low = el("div", "ch70-low");
    if (V === "A") {
      // Floor board: the seating plan (with its numbers underneath) beside the live desk: meeting, signature, your bills, business, last division.
      const l = el("div", "ch70-col ch70-l"), r = el("div", "ch70-col ch70-r");
      put(l, P.seat, P.fig); put(r, P.sign, P.own, P.biz, P.div);
      put(board, l, r); put(low, P.lead, P.cau, P.rec);
    } else {
      // The plan with its figures and the last roll call on the left, your desk and the bills on the right; the leaders in one row underneath.
      const l = el("div", "ch70-col ch70-m"), r = el("div", "ch70-col ch70-r");
      put(l, P.seat, P.fig, P.own ? P.div : P.lead); put(r, P.sign, P.own, P.biz, P.own ? null : P.div);
      put(board, l, r); if (P.lead) { P.lead.classList.add("ch70-lead"); if (P.own) put(board, P.lead); } put(low, P.cau, P.rec);
    }
    const anchor = P.mast || null;
    if (anchor) anchor.after(board); else root.prepend(board);
    // A live meeting is the main event: it takes the full width above the board, never a 300 px column.
    if (P.meet) board.before(P.meet);
    // Bills waiting for the player's signature are the reason a governor or a President opens this page.
    if (P.sign) board.before(P.sign);
    // So is a bill you are working on: its people, count and offers need the page's width. The seating plan and the rest follow below it.
    if (P.own && P.own.querySelector(".lgx-bill-card.focused")) { P.own.classList.add("ch70-work"); board.before(P.own); }
    // below the board: committees, then leaders/caucus/record, then routine business; unrecognised content stays after them
    board.after(...[P.comm, low, P.rout].filter(Boolean));
    // wrappers emptied by the move are hidden (kept in the DOM so nothing is dropped)
    for (const w of root.querySelectorAll(".cir-floor, .cir-floor-main, .cir-floor-side, .lgx-a-hero, .lgx-a-side, .lgx-a-grid")) if (!w.children.length) w.hidden = true;
    low.classList.toggle("ch70-empty-low", !low.children.length);
    return true;
  }

  // =============================================== HISTORY =====================================================
  const qn = s => { const m = /Q([1-4])\s+(\d{4})/.exec(String(s)); return m ? (+m[2] - 2027) * 4 + (+m[1] - 1) : null; };
  const ql = n => typeof qlab === "function" ? qlab(n) : "Q" + (((n % 4) + 4) % 4 + 1) + " " + (2027 + Math.floor(n / 4));
  const nextElection = () => (() => { try { const e = calendar().find(x => x.k === "elect"); return e ? e.t + " · " + e.lab : ""; } catch (err) { return ""; } })();
  // The record as stored: nothing is invented, a quarter is shown only where the engine stored one.
  function feed() {
    const me = G.me, out = [], seen = new Set();
    const add = (q, k, t, d) => { if (q == null || !t) return; const key = q + "|" + k + "|" + t; if (seen.has(key)) return; seen.add(key); out.push({ q, k, t: String(t), d: d || "" }); };
    for (const x of msTrue(G.ms || [])) add(qn(x.q), "ms", x.t);
    for (const x of carTrue(me.car)) add(x.q, "ms", x.t);
    for (const a of (me.acc || [])) add(a.q, "law", a.t, "Law you sponsored" + (typeof CHN === "object" && CHN[a.ch] ? " · " + CHN[a.ch] : ""));
    for (const d of (G.dl || [])) if (d.by === "me" && d.t) {
      const label = typeof wordStatus === "function" ? wordStatus(d) : d.st;
      const due = typeof wordDeadline === "function" ? wordDeadline(d) : "";
      add(d.q, "word", d.t.charAt(0).toUpperCase() + d.t.slice(1), [label, due, d.end == null ? "" : "Closed " + ql(d.end), d.why].filter(Boolean).join(" · "));
    }
    // What an executive leaves behind: the bills decided at the desk (execRec, congress.js) and the orders signed while in office.
    for (const x of (me.xr || [])) add(x.q, "vwp".includes(x.k) ? "veto" : "law", x.t, { s: "You signed it into law", o: "Your office signed it in your name", v: "You vetoed it", u: "It became law without your signature", p: "It died unsigned when Congress ended", w: "You vetoed it, and " + (G.off == 2 ? "Congress" : "the legislature") + " overrode you" }[x.k]);
    for (const o of (G.ex && G.ex.ord || [])) if (o.by === 0) add(o.q, "ord", o.nm, (o.kind === "rule" ? "Rule your administration issued" : "Order you signed") + (o.st === "active" ? " · in force" : " · no longer in force"));
    let rec = []; try { rec = typeof recOf === "function" ? recOf(me) : []; } catch (e) {}
    for (const r of rec) if (r.own || r.st === "law") add(r.q, "vote", r.t, ["Nay", "Yea", "Present", "Not Voting"][r.y] + (r.own ? " · your bill" : "") + (r.st === "law" ? " · became law" : ""));
    out.sort((a, b) => b.q - a.q);
    return out;
  }
  const KINDS = { ms: "Milestone", law: "Law", veto: "Veto", ord: "Order", word: "Pledge", vote: "Key vote" };
  const entry = f => `<li class="ch70-ev k-${f.k}" data-kind="${f.k}"><time>${E(ql(f.q))}</time><span class="ch70-badge">${E(f.k==="word"&&f.d.startsWith("Endorsement")?"Backing":KINDS[f.k])}</span><p><b>${E(f.t)}</b>${f.d ? `<small>${E(f.d)}</small>` : ""}</p></li>`;
  function facts() {
    const me = G.me, off = typeof OFFN === "function" ? OFFN() : "", yrs = pubYrs(), ne = nextElection(), nb = (G.bills || []).length;
    return `${typeof cpFresh === "function" && cpFresh() ? "" : `<li>${E(off || "Public life")} · ${plural(yrs, "year")} in public life.</li>`}<li>${plural(nb, "bill is", "bills are")} before ${G.off == 2 ? "Congress" : "the legislature"}.</li>${ne ? `<li>Next election: ${E(ne)}.</li>` : ""}`;
  }
  function emptyRecord() {
    const w = el("div", "ch70-empty");
    const exec = G.off == 1 || G.off == 2, kinds = exec ? [["ballot", "Milestones", "An election won or lost, a new office"], ["quill", "Bills decided", "Each one you sign or veto"], ["gavel", "Orders", "Each order you sign and each rule your departments issue"], ["handshake", "Promises", "What you said, and whether you kept it"]] : [["ballot", "Milestones", "An election won or lost, a new office"], ["quill", "Laws", "Each one that carries your name, and what it did"], ["handshake", "Promises", "What you said, and how the recorded vote judged it"], ["gavel", "Key votes", "Your votes on your own bills and on bills that became law"]];
    w.innerHTML = `<h3>Your record starts with your first act</h3><p>Nothing is on it yet. The quarter something happens, it appears here with its date.</p><ul class="ch70-will">${kinds.map(([i, t, d]) => `<li>${typeof ic === "function" ? `<i class="ch70-wi">${ic(i, 20)}</i>` : ""}<b>${t}</b><span>${d}</span></li>`).join("")}</ul><ul class="ch70-facts">${facts()}</ul>`;
    const row = el("div", "ch70-actions"); row.append(exec ? go("Open Executive", "Executive") : G.off >= 0 ? go("Draft a bill", "Draft") : go("Open Elections", "Elections"), go("Open the Chamber", "Legislature"), go("Open Laws", "Laws"), go("Meet colleagues", "People")); w.append(row); return w;
  }
  function chips(ws, list) {
    const n = k => list.filter(f => f.k === k).length, bar = el("div", "ch70-chips"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Show in the record");
    const defs = [["all", "All", list.length], ["ms", "Milestones", n("ms")], ["law", "Laws", n("law")], ...(n("veto") ? [["veto", "Vetoes", n("veto")]] : []), ["ord", "Orders", n("ord")], ["word", "Commitments", n("word")], ["vote", "Key votes", n("vote")]];
    for (const [k, lab, c] of defs) { const b = el("button", "s ch70-chip" + (k === "all" ? " on" : "")); b.type = "button"; b.dataset.k = k; b.setAttribute("aria-pressed", k === "all"); b.innerHTML = `${E(lab)} <i>${c}</i>`;
      if (k !== "all" && !c) b.disabled = true;
      b.addEventListener("click", () => { for (const x of bar.querySelectorAll("button")) { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }
        for (const li of ws.querySelectorAll(".ch70-ev")) li.hidden = !(k === "all" || li.dataset.kind === k);
        for (const g of ws.querySelectorAll(".ch70-yr")) g.hidden = !g.querySelector(".ch70-ev:not([hidden])");
        const none = ws.querySelector(".ch70-none"); if (none) none.hidden = !!ws.querySelector(".ch70-ev:not([hidden])"); });
      bar.append(b); }
    return bar;
  }
  const yearOf = q => 2027 + Math.floor(q / 4);
  function history(main, V) { if (main.querySelector(".c104-controls")) return false;
    const sec = main.querySelector(".history-report");
    if (!sec || sec.querySelector(":scope > .ch70-hist")) return false;
    const cs = [...sec.children].filter(c => c.classList.contains("c")), cols = sec.querySelector(":scope > .cols");
    if (!cols || !cs.length) return false;
    const sheet = cs[0], [leftCol, rightCol] = [...cols.children], leftCs = [...leftCol.children], rightCs = [...rightCol.children];
    const byH = (arr, re) => arr.find(c => re.test(((c.querySelector(":scope > h3") || {}).textContent) || ""));
    const votes = byH(leftCs, /voting record/i), laws = byH(leftCs, /laws you sponsored|your agenda in law/i), word = sec.querySelector(".career-word") || byH(leftCs, /your word/i), allies = byH(rightCs, /allies and rivals/i), tl = byH(rightCs, /career timeline/i);
    const list = feed(), ws = el("div", "ch70-hist ch70-" + V.toLowerCase());
    ws.dataset.ch70 = V;
    // the ledger replaces the 14-item timeline; the original timeline is kept collapsed so nothing is dropped
    const ledger = el("section", "c ch70-ledger"); ledger.setAttribute("aria-label", "Career record");
    ledger.innerHTML = `<h3>Career record <small>${plural(list.length, "entry", "entries")}, newest first</small></h3>`;
    if (!list.length) ledger.append(emptyRecord());
    else {
      ledger.append(chips(ledger, list));
      const body = el("div", "ch70-body"), grouped = new Map();
      for (const f of list) {
        const year = yearOf(f.q);
        if (!grouped.has(year)) grouped.set(year, []);
        grouped.get(year).push(f);
      }
      const years = [...grouped.keys()];
      if (V === "B") {
        // Year board: one column per year, oldest to newest, the latest four years open
        const shown = years.slice(0, 4).reverse(), older = years.slice(4);
        body.className += " ch70-years";
        for (const y of shown) { const g = el("section", "ch70-yr" + (y === yearOf(G.n.q) ? " now" : "")); g.setAttribute("aria-label", String(y));
          g.innerHTML = `<h4>${y}${y === yearOf(G.n.q) ? " <small>this year</small>" : ""}</h4><ol>${grouped.get(y).map(entry).join("")}</ol>`; body.append(g); }
        ledger.append(body);
        if (older.length) { const d = el("details", "ch70-older"); d.innerHTML = `<summary>Earlier years (${older.join(", ")})</summary>`; const ob = el("div", "ch70-years");
          for (const y of older) { const g = el("section", "ch70-yr"); g.setAttribute("aria-label", String(y)); g.innerHTML = `<h4>${y}</h4><ol>${grouped.get(y).map(entry).join("")}</ol>`; ob.append(g); } d.append(ob); ledger.append(d); }
      } else {
        // Ledger: one chronological column, newest first, grouped by year
        for (const y of years) { const g = el("section", "ch70-yr"); g.setAttribute("aria-label", String(y)); g.innerHTML = `<h4>${y}</h4><ol>${grouped.get(y).map(entry).join("")}</ol>`; body.append(g); }
        ledger.append(body);
      }
      ledger.append(el("p", "m ch70-none", "Nothing of this kind is recorded yet.")); ledger.querySelector(".ch70-none").hidden = true;
      ledger.append(el("p", "m ch70-note", "Your main votes and milestones. Every roll call is under Voting record."));
    }
    // A box with nothing in it stays out of the page: before the first act there is one empty state, and each panel joins once it has something to show.
    const me = G.me, rolls = (me.vs || []).reduce((a, n) => a + (n || 0), 0) || (typeof recOf === "function" ? recOf(me).length : 0), stones = tl && tl.querySelector("ol li");
    const none = !list.length && !rolls && !word && !(me.acc || []).length;
    const side = el("div", "ch70-side"), low = el("div", "ch70-low");
    if (V === "A") { for (const c of [rolls ? votes : null, word]) if (c) side.append(c); }
    else { for (const c of [word, rolls ? votes : null, laws, allies]) if (c) low.append(c); }
    // the untouched timeline survives, collapsed, so the production record is complete in both designs
    if (stones) { const d = el("details", "c ch70-oldtl"); d.innerHTML = `<summary>Milestones and career moves (latest 14)</summary>`; d.append(tl.querySelector("ol, p") || tl); (V === "A" ? side : low).append(d); }
    const row = el("div", "ch70-actions"), exec = G.off == 1 || G.off == 2; row.append(...(exec ? [go("Open Executive", "Executive")] : []), go("Open the Chamber", "Legislature"), ...(exec || G.off < 0 ? [] : [go("Draft a bill", "Draft")]), go("Open Laws", "Laws"), go("Meet colleagues", "People"));
    sheet.classList.add("ch70-sheet");
    if (none) { ws.classList.add("ch70-first"); ws.append(ledger); ledger.querySelector("h3").remove(); }
    else ws.append(sheet);
    if (none) ; else if (V === "A") { const grid = el("div", "ch70-grid"); const left = el("div", "ch70-left"), bare = el("div"); left.append(ledger); /* with few roll calls to list, the second column would stand empty */ for (const c of [laws, allies]) if (c) (rolls > (c === allies ? 5 : 0) ? left : bare).append(c); const old = side.querySelector(".ch70-oldtl"); if (old) old.before(...bare.children); else side.append(...bare.children); grid.append(left, side); ws.append(grid); } else { ws.append(ledger, low); }
    if (!none) ws.append(row);
    // empty originals are removed from the page flow (kept hidden so nothing is dropped)
    const orig = el("div", "ch70-orig"); orig.hidden = true; orig.append(cols); ws.append(orig);
    const sub = sec.querySelector(":scope > .subnav"); if (sub) sub.after(ws); else sec.append(ws);
    for (const c of cs) if ((none || c !== sheet) && !ws.contains(c)) orig.append(c);
    return true;
  }

  // =============================================== mount =======================================================
  function decorate() {
    if (obs) obs.disconnect();
    try {
      const main = document.getElementById("main-content"), t = main && main.dataset.screen;
      if (main && have()) {
        const vc = html.dataset.ch70c, vh = html.dataset.ch70h;
        if (t === "Legislature" && vc) { try { html.dataset.ch70on = "1"; chamber(main, vc); } catch (e) { if (console.warn) console.warn("CH70 chamber failed; V8.4.5 shown.", e); } }
        else if (t === "History" && vh) { try { html.dataset.ch70on = "1"; history(main, vh); } catch (e) { if (console.warn) console.warn("CH70 history failed; V8.4.5 shown.", e); } }
        else html.removeAttribute("data-ch70on");
      }
    } finally { if (obs && document.body) obs.observe(document.body, { childList: true, subtree: true }); }
  }
  function setV(k, v) {
    const a = "data-" + KEY[k]; if (v === "A" || v === "B") html.setAttribute(a, v); else html.removeAttribute(a);
    try { if (typeof render === "function" && typeof G !== "undefined" && G && G.me) render(); } catch (e) {} decorate();
  }
  obs = new MutationObserver(() => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; decorate(); }); });
  const cyc = k => setV(k, VARS[(VARS.indexOf(html.getAttribute("data-" + KEY[k]) || "") + 1) % 3]);
  addEventListener("keydown", e => { if (!(e.altKey && e.shiftKey)) return; if (e.code === "KeyY") { cyc("c"); e.preventDefault(); } if (e.code === "KeyU") { cyc("h"); e.preventDefault(); } });
  window.CH70 = { version: "ch70", setChamber: v => setV("c", v), setHistory: v => setV("h", v), decorate, feed };
  for (const k of ["c", "h"]) { const v = (qs.get(KEY[k]) || "").toUpperCase(); if (v === "A" || v === "B") html.setAttribute("data-" + KEY[k], v); }
  decorate();
})();
