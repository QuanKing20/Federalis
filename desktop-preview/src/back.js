// The place a page stands in, drawn across the whole window instead of a strip in the corner (pictures: tools/scenes/wide.js, styles: back.css).
// Only looks: it reads the page that was drawn, creates nobody, draws no random number and saves nothing.
const BK_WIDE = k => `url("assets/scenes/wide-${k}.webp")`;
const bkRoom = () => G.off === 2 ? "president" : G.off === 1 ? "governor" : G.off < 0 ? "home" : "legislator";
function bkOffice(m) {
  const head = m.querySelector(".dk-hero"), body = m.querySelector(".dk-triage"); if (!head || !body || !body.getClientRects().length) return;
  const b = document.createElement("div"); b.className = "bk bk-desk"; b.setAttribute("aria-hidden", "true"); b.dataset.room = bkRoom();
  b.innerHTML = `<i class="bk-wall" style='background-image:${BK_WIDE(bkRoom())}'></i><i class="bk-top" style='background-image:${BK_WIDE("desk")}'></i>`;
  m.prepend(b); m.classList.add("bk-on");
  // a vote or a signature is the act on this desk: green for yes, oxblood for no, as on the count above it
  for (const x of m.querySelectorAll(".dk-read .chx>button")) { const t = x.textContent.trim(); if (/^(Vote Yea|Sign\b)/.test(t)) x.parentElement.classList.add("bk-yes"); else if (/^(Vote Nay|Veto\b)/.test(t)) x.parentElement.classList.add("bk-no"); }
  const put = () => { if (b.isConnected) b.style.setProperty("--edge", Math.round(body.getBoundingClientRect().top - m.getBoundingClientRect().top + 6) + "px"); };
  put(); if (typeof ResizeObserver !== "undefined") new ResizeObserver(put).observe(head);
}
// Stories: the place the open story happens in fills the page behind the question.
const BK_STORY = [[/^(con|hou|bur)$/, "street"], [/^(site|clo|ind|plant)$/, "plant"], [/^inf$/, "river"], [/^(crt|frc|fed)$/, "court"], [/^(pcl|sec|pnf)$/, "sea"], [/^(grid|rate)$/, "power"], [/^(sig|out|spe|gr.|crw|prj|pro)$/, "hall"]];
const bkScene = k => (BK_STORY.find(x => x[0].test(k)) || [0, "corridor"])[1];
const BK_CAUSE = [[/hous|rent|home/i, "advocate"], [/job|wage|work|unemploy/i, "factory"], [/crime|safe|police/i, "night"], [/generalist|no issue/i, "road"], [/school|educat/i, "teacher"], [/health|hospital/i, "nurse"], [/tax|budget|spend|debt/i, "cpa"], [/energy|power|climate|clean/i, "levee"], [/road|bridge|infra/i, "bridge"], [/poverty|welfare|famil/i, "porch"], [/farm|small bus/i, "owner"]];
function bkStory(m) {
  const pane = m.querySelector(".sty-pane"), card = pane && pane.querySelector("[data-sk]"); if (!card || !pane.getClientRects().length) return;
  const b = document.createElement("div"); b.className = "bk bk-stage"; b.setAttribute("aria-hidden", "true"); b.innerHTML = `<i class="bk-pic" style='background-image:${BK_WIDE(bkScene(card.dataset.sk))}'></i>`;
  m.prepend(b); m.classList.add("bk-on");
  const put = () => { if (b.isConnected) b.style.setProperty("--edge", Math.round(pane.getBoundingClientRect().bottom - m.getBoundingClientRect().top + 8) + "px"); };
  put(); if (typeof ResizeObserver !== "undefined") new ResizeObserver(put).observe(pane);
  // a signature issue: every cause has its own drawing
  if (card.dataset.sk === "sig") for (const o of card.querySelectorAll(".opts>.chx,.opts>button")) { const t = o.matches("button") ? o : o.querySelector("button"), k = t && BK_CAUSE.find(x => x[0].test(t.textContent)); if (!k || o.querySelector(".bk-print")) continue; const i = document.createElement("i"); i.className = "bk-print"; i.setAttribute("aria-hidden", "true"); i.style.cssText = paVars(G.me && G.me.p); i.innerHTML = paArt(k[1]); o.prepend(i); o.classList.add("bk-has"); }
}
// Every other page that stands in a drawn place: k is the picture, to is the part of the page the picture reaches down to.
const bkTop = (m, b, el, pad) => { const put = () => { if (b.isConnected) b.style.setProperty("--edge", Math.round(el.getBoundingClientRect().bottom - m.getBoundingClientRect().top + pad) + "px"); }; put(); if (typeof ResizeObserver !== "undefined") new ResizeObserver(put).observe(el); };
function bkPlace(m, k, el, pad = 0, desk) {
  const b = document.createElement("div"); b.className = "bk " + (desk ? "bk-desk" : "bk-stage"); b.setAttribute("aria-hidden", "true"); b.dataset.room = k;
  b.innerHTML = desk ? `<i class="bk-wall" style='background-image:${BK_WIDE(k)}'></i><i class="bk-top" style='background-image:${BK_WIDE("desk")}'></i>` : `<i class="bk-pic" style='background-image:${BK_WIDE(k)}'></i>`;
  m.prepend(b); m.classList.add("bk-on"); if (el) bkTop(m, b, el, pad);
}
// Energy: each source in the bar is drawn as what it is, at dusk, as wide as its share. The line on the ground keeps the color of the key.
const bkSrc = (k, c) => {
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`, P = (d, f) => `<path d="${d}" fill="${f}"/>`, L = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"/>`, A = "#33475f", B = "#1f2f45", H = "#ffd98a", U = "#efd9b0";
  const win = (x, y, n) => Array.from({ length: n }, (_, i) => R(x + i * 15, y, 8, 9, i % 3 === 1 ? "#4d627a" : H)).join("");
  const D = {
    coal: [330, R(66, 62, 96, 90, A) + R(116, 62, 46, 90, B) + win(74, 76, 3) + win(74, 98, 3) + P("M176 152l7-136h22l7 136z", "#8f5a45") + P("M194 16h11l7 136h-18z", "#63382c") + R(181, 28, 26, 9, U) + P("M186 12q-12-8 6-10 30 6 62-6 30 2 52-4-10 20-54 18-44 12-66 2z", "#d8a58c") + L("M70 74L250 146", "#4d627a", 8) + P("M216 152l44-34 30 12 32 22z", "#0f1826") + P("M260 118l30 12 32 22h-40z", "#1a2536") + R(20, 118, 46, 34, B)],
    gas: [300, R(24, 92, 138, 60, A) + P("M24 92l20-16h138l-20 16z", "#5b7690") + R(104, 92, 58, 60, B) + win(34, 110, 4) + [0, 1, 2].map(i => R(50 + i * 38, 30, 16, 56, "#c9b795") + R(58 + i * 38, 30, 8, 56, "#94805f") + R(48 + i * 38, 40, 20, 5, "#a3473a")).join("") + P("M50 28q-4-14 10-16 22-4 40-10-2 16-22 18-12 4-28 8z", "#e3b596") + L("M162 132h34v-12h24", "#c9b795", 7) + `<circle cx="244" cy="118" r="27" fill="#8fa9b8"/>` + P("M244 91a27 27 0 0 1 0 54z", "#5f7d92") + R(222, 138, 5, 14, B) + R(262, 138, 5, 14, B) + L("M226 108q18-10 36 0", U, 3)],
    nuc: [236, P("M20 152Q52 96 40 44h66Q94 96 126 152z", "#b9b0a6") + P("M73 44h33Q94 96 126 152H73z", "#857f83") + P("M38 50h70v6H38z", U) + P("M46 40q-14-18 10-24 10-16 34-8 30-8 44 6 24 4 14 16-20 2-44 2z", "#e9bd9c") + R(140, 92, 50, 60, A) + P("M140 92a25 25 0 0 1 50 0z", "#5b7690") + P("M165 67a25 25 0 0 1 25 25v60h-25z", B) + R(192, 120, 34, 32, B) + win(197, 128, 2)],
    win: [76, L("M38 152V58", U, 4) + P("M38 58L34 12l8 0zM38 58l40 22-5 7zM38 58L-2 80l5 7z", U) + `<circle cx="38" cy="58" r="5" fill="#c99a47"/>`],
    sol: [88, [0, 1].map(i => P(`M${6 + i * 42} 148l12-44h34l-12 44z`, "#2b6392") + L(`M${12 + i * 42} 126h34M${20 + i * 42} 148l12-44`, "#9fc6dd", 2) + P(`M${6 + i * 42} 148l12-44h6l-12 44z`, "#5b93bd")).join("")],
    hyd: [180, R(0, 70, 180, 20, "#4c86a8") + P("M0 84h180v68H0z", "#a59c90") + P("M90 84h90v68H90z", "#7d756d") + [20, 70, 120].map(x => R(x, 96, 24, 56, "#cfe3e6") + R(x + 12, 96, 12, 56, "#8db8c8")).join("")]
  }[k]; if (!D) return "";
  const w = D[0]; return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="200" viewBox="0 0 ${w} 200"><g>${D[1]}</g>${R(0, 152, w, 48, "#16202e")}${R(0, 152, w, 6, c)}</svg>`)}")`;
};
function bkEnergy(m) {
  const st = m.querySelector(".ch76-stack"), pipe = m.querySelector(".cpe-pipe"); bkPlace(m, "power", st || m.querySelector(".economic-report .subnav"), st ? -40 : 260);
  for (const g of m.querySelectorAll(".ch76-seg")) { const pic = bkSrc(g.dataset.src, g.style.backgroundColor); if (!pic) continue; const i = document.createElement("i"); i.className = "bk-src"; i.setAttribute("aria-hidden", "true"); i.style.backgroundImage = pic; g.prepend(i); g.classList.add("bk-drawn"); }
  if (pipe) pipe.classList.add("bk-blue");
}
// Justice: the people counted are cut from paper like the one in the picture behind them, and the five figures lie in a case file.
const BK_FOLK = [ // standing, 24 by 34, with air around each: the whole body, then its shaded half
  ["M12 3a3.200 3.400 0 1 1 0 6.800a3.200 3.400 0 1 1 0-6.800M7.800 11h8.400q1.600 0 1.600 2v8h-2.300v11H12.600V23h-1.200v9H8.500V21H6.200v-8q0-2 1.600-2z", "M12 3a3.200 3.400 0 0 1 0 6.800zM12 11h4.200q1.600 0 1.600 2v8h-2.300v11H12.600V23H12z"],
  ["M12 3a3.200 3.400 0 1 1 0 6.800a3.200 3.400 0 1 1 0-6.800M8.800 11h6.400q1.200 0 1.500 1.400L18.400 25h-3v7h-2.600v-7h-1.600v7H8.600v-7h-3L7.300 12.400Q7.600 11 8.800 11z", "M12 3a3.200 3.400 0 0 1 0 6.800zM12 11h3.200q1.200 0 1.500 1.400L18.400 25h-3v7h-2.600v-7H12z"]];
function bkJustice(m) {
  bkPlace(m, "justice", m.querySelector(".economic-report .subnav"), 500);
  [...m.querySelectorAll(".cpj-hundred svg>path")].forEach((p, i) => { if (!/^M12 3a5/.test(p.getAttribute("d"))) return; const f = BK_FOLK[(i * 7 + (i / 20 | 0) * 3) % 5 % 2], s = p.cloneNode(); p.setAttribute("d", f[0]); s.setAttribute("d", f[1]); s.setAttribute("class", "bk-sh"); p.after(s); });
  const r = m.querySelector(".cpj-row"); if (!r) return; r.classList.add("bk-file");
  // what the headline and the hundred people already say stays small in the file
  const told = (m.querySelector(".cpj-hundred p b") || {}).textContent; for (const c of r.querySelectorAll(".cpj-s")) if (told && parseInt(c.querySelector("b").textContent, 10) === +told && /bad|warn/.test(c.className)) c.classList.add("bk-told");
  // the folder, and in it the sheet of ordinary figures with the sheet of trouble clipped over it: each sheet takes the columns of the figures it holds
  const sheet = (c, d) => { const e = document.createElement("li"); e.className = "bk-folder " + c; e.setAttribute("aria-hidden", "true"); e.innerHTML = d; r.append(e); }, svg = d => `<svg viewBox="0 0 1000 200" preserveAspectRatio="none">${d}</svg>`;
  sheet("bk-back", svg('<path fill="#9a743a" d="M1 3L998 0l2 196L3 200z"/><path fill="#c69f5d" d="M0 6L996 2l3 192L2 197z"/><path fill="#d8b87c" d="M0 6L996 2v2L0 8.500z"/>'));
  sheet("bk-under", svg('<path fill="#00000030" d="M6 14L1000 4v188L4 198z"/><path fill="#ece0c5" d="M2 8L1000 0v186L0 192z"/>'));
  sheet("bk-over", svg('<path fill="#00000030" d="M8 16L996 20l-4 178L0 200z"/><path fill="#dfd0ae" d="M10 6L992 14l-5 180L4 188z"/><path fill="#00000038" d="M4 14L1000 6v184L8 200z"/><path fill="#fbf4e2" d="M0 6L996 0l4 186L4 194z"/><path fill="#e8dabb" d="M940 189L1000 186l-1-26z"/>') + '<svg class="bk-clip" viewBox="0 0 30 74"><path d="M9 20v36a6 6 0 0 0 12 0V14a8.500 8.500 0 0 0-17 0v44" fill="none" stroke="#0003" stroke-width="3" transform="translate(2 2)"/><path d="M9 20v36a6 6 0 0 0 12 0V14a8.500 8.500 0 0 0-17 0v44" fill="none" stroke="#6f7f88" stroke-width="2.600"/><path d="M4.500 13a8.300 8.300 0 0 1 8-7.500" fill="none" stroke="#dfe7ea" stroke-width="1.200"/></svg>');
}
// The President's race: the country itself, each state in the color of whoever leads it, close ones outlined and numbered, and the count laid along the 270 line.
function bkRace(m) {
  const box = m.querySelector(".pc-ev"), d = typeof rkData === "function" && rkData(), g = d && d.gp;
  bkPlace(m, "race", box, 300);
  if (!g || !g.states || !box) return;
  const near = new Set((g.close || []).map(x => x[0])), R = g.states, at = 975 * g.ev / g.total, goal = 975 * g.majority / g.total;
  const one = id => { const r = R[id]; return r ? `<path d="${MAPD[id].d}" class="${r.win ? "bk-us" : "bk-them"}${near.has(id) ? " bk-near" : Math.abs(r.mg) < 12 ? "" : " bk-safe"}"><title>${esc(sn(id))}: ${r.win ? "you lead" : "you trail"}, ${r.ev} electoral votes</title></path>` : ""; };
  const ids = Object.keys(MAPD).sort((a, b) => near.has(a) - near.has(b));
  const old = box.querySelector(".pc-arc>svg"); if (!old) return;
  old.outerHTML = `<svg class="bk-us-map" viewBox="-4 2 996 682" role="img" aria-label="Electoral map: you lead in states worth ${g.ev} of ${g.total} electoral votes; ${g.majority} win. Closest: ${[...near].map(i => esc(sn(i))).join(", ")}."><g transform="translate(7 11)" class="bk-drop">${ids.map(i => `<path d="${MAPD[i].d}"/>`).join("")}</g>${ids.map(one).join("")}${[...near].filter(i => MAPD[i]).map(i => `<text x="${MAPD[i].c[0] + (i === "NH" ? 34 : 0)}" y="${MAPD[i].c[1] + 10}">${R[i] ? R[i].ev : ""}</text>`).join("")}<path class="bk-them" d="M0 640H975V668H0z"/><path class="bk-us" d="M0 640H${at.toFixed(1)}V668H0z"/><path class="bk-goal" d="M${goal.toFixed(1)} 624V678"/><text class="bk-270" x="${goal.toFixed(1)}" y="615">${g.majority}</text></svg>`;
}
// Press: the front page carries a picture of what its first story is about, printed in newspaper ink.
function bkPress(m) {
  bkPlace(m, "press", m.querySelector("header.scene"), 92, 1);
  const c = m.querySelector(".mp-A .mp-lead .pd-body"), h = m.querySelector("#mp-headline"), t = m.querySelector(".mp-lead .mp-tag"); if (!c || !h || c.querySelector(".bk-cut")) return;
  const k = /econom/i.test(t ? t.textContent : "") ? "factory" : stgArtOf(h.textContent, t ? t.textContent : ""), f = document.createElement("i"); f.className = "bk-cut"; f.setAttribute("aria-hidden", "true"); f.innerHTML = paArt(k); c.prepend(f); c.classList.add("bk-news");
}
const bkRep = (k, pad) => m => bkPlace(m, k, m.querySelector(".economic-report .subnav"), pad);
// Pages mount their parts after the first drawing, so the place is put in when they stand, and again when the open story changes. What it needs is there before the window is painted.
const BK_AT = { Office: [".dk-triage", bkOffice], Stories: [".sty-pane [data-sk]", bkStory], Energy: [".economic-report", bkEnergy], Justice: [".economic-report", bkJustice], Economy: [".economic-report", bkRep("economy", 470)],
  Courts: [".court-report", m => bkPlace(m, "court", m.querySelector(".ct-lead") || m.querySelector(".court-nav"), 90)], Laws: [".ch67-la", m => bkPlace(m, "law", m.querySelector(".ch67-la>.bst") || m.querySelector(".ch67-bar"), 60)], Elections: [".pc-ev", bkRace],
  Executive: [".xg-wrap .xg-tl,.xg-wrap .xg-now", m => bkPlace(m, /address|speech/i.test((m.querySelector(".xg-t.on") || m.querySelector(".xg-now h2") || {}).textContent || "") ? "address" : "corridor", m.querySelector(".xg-tl") || m.querySelector(".xhero"), 380)],
  Draft: [".draft-workspace", m => bkPlace(m, "law", m.querySelector("header.scene"), 24, 1)], State: [".nation-map-caption", m => bkPlace(m, "atlas", m.querySelector("header.scene"), 24, 1)], News: [".mp-spread,.mp-A", bkPress] };
let bkFor = null;
function bkGo() {
  try {
    const m = document.getElementById("main-content"), a = m && BK_AT[m.dataset.screen]; if (!a || typeof G === "undefined" || !G || !G.me) return;
    const e = m.querySelector(a[0]); if (!e) return; const has = m.querySelector(":scope>.bk"); if (has && bkFor === e) return;
    if (has) has.remove(); bkFor = e; a[1](m);
  } catch (e) { console.error("back", e); }
}
{ const go = () => new MutationObserver(bkGo).observe(document.body, { childList: true, subtree: true }); if (document.body) go(); else document.addEventListener("DOMContentLoaded", go); }
