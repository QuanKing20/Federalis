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
// Pages mount their parts after the first drawing, so the place is put in when they stand, and again when the open story changes. What it needs is there before the window is painted.
const BK_AT = { Office: [".dk-triage", bkOffice], Stories: [".sty-pane [data-sk]", bkStory] };
let bkFor = null;
function bkGo() {
  try {
    const m = document.getElementById("main-content"), a = m && BK_AT[m.dataset.screen]; if (!a || typeof G === "undefined" || !G || !G.me) return;
    const e = m.querySelector(a[0]); if (!e) return; const has = m.querySelector(":scope>.bk"); if (has && bkFor === e) return;
    if (has) has.remove(); bkFor = e; a[1](m);
  } catch (e) { console.error("back", e); }
}
{ const go = () => new MutationObserver(bkGo).observe(document.body, { childList: true, subtree: true }); if (document.body) go(); else document.addEventListener("DOMContentLoaded", go); }
