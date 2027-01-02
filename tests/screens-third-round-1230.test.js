"use strict";
// Third round of the weakest screens, 2026-12-30: Courts, Drafting, a citizen's Office, a President's Office, checked in the real launcher; and the one interest group with a plural name.
const { test, before, after } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher"), L = chromium && require("../tools/qa/screens/lib.js") /* it needs playwright too */, skip = chromium ? false : "playwright is not installed";
let g, b, p;
before(async () => { if (skip) return; g = await openLauncher(); b = await chromium.launch(); p = await (await b.newContext({ viewport: { width: 1706, height: 919 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200); });
after(async () => { if (b) await b.close(); if (g) await g.close(); });
const career = (o = {}) => p.evaluate(o => { newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office", ...o }); G.intro = 0; MN.on = 0; G.mm = []; }, o);
const go = async t => { await p.evaluate(t => { tab = t; G.mm = []; QREP = null; render(); }, t); await p.waitForTimeout(500); };
test("a President's gold Nominate button is the likeliest confirmation among sound candidates, and only one is gold", { skip, timeout: 60000 }, async () => {
  let gold = 0;
  for (const role of ["president", "governor"]) for (const turn of [0, 1]) {
    if (!turn) await L.career(p, role); else await p.evaluate(() => { const x = document.querySelector(".office-choice button"); x.click(); G.mm = []; }); await go("Office");
    const r = await p.evaluate(() => { const rows = [...document.querySelectorAll(".office-choice")], id = rows.length && +/xNom\((\d+)/.exec(rows[0].querySelector("button").getAttribute("onclick"))[1], n = G.ex.nom.find(x => x.id === id); return n && rows.length ? { c: n.cands.map((m, i) => ({ y: n.proj[i].y - n.proj[i].n, ok: n.proj[i].ok && !n.proj[i].tie, sound: m.int >= .4 && m.cmp >= .45 })), g: rows.map(e => getComputedStyle(e.querySelector("button")).backgroundColor === "rgb(240, 198, 116)") } : null; });
    assert.ok(r, "a post to fill for the " + role); const S = r.c.filter(x => x.ok && x.sound), i = r.g.indexOf(true);
    assert.equal(r.g.filter(Boolean).length, S.length ? 1 : 0); if (S.length) { gold++; assert.equal(r.c[i].y, Math.max(...S.map(x => x.y))); assert.ok(r.c[i].sound); }
  }
  assert.ok(gold >= 2, "the button was gold in " + gold + " of 4 posts");
});
test("a citizen's Office measures the signatures and does not show two empty meters", { skip, timeout: 60000 }, async () => {
  await career({ start: "citizen" }); await go("Office");
  const look = () => p.evaluate(() => { const s = document.querySelector(".office-sig"), i = s && s.querySelector("i"); return { share: s && i.getBoundingClientRect().width / s.clientWidth, net: [...document.querySelectorAll(".office-rail section")].find(e => /Grassroots network/.test(e.textContent)).textContent, meters: document.querySelectorAll(".office-rail .pwr").length }; });
  const a = await look(); assert.equal(a.share, 0); assert.equal(a.meters, 0); assert.match(a.net, /No volunteers and no party allies yet/);
  await p.evaluate(() => balDrive("seat")); await go("Office"); const n = await p.evaluate(() => { const r = balRoute("seat"); return r.have / r.b.sig; });
  const c = await look(); if (n < 1) assert.ok(n > 0 && Math.abs(c.share - n) < .03, JSON.stringify([n, c])); else assert.equal(c.share, null);
  await p.evaluate(() => { oo().org = 5; render(); }); assert.equal((await look()).meters, 2);
});
test("Courts: each judge's way of reading a law is on the card, an empty docket is said once, and the cards end level", { skip, timeout: 60000 }, async () => {
  for (const [w, h] of [[1138, 613], [1440, 900], [1706, 919]]) {
  await p.setViewportSize({ width: w, height: h }); await career(); await go("Courts");
  const r = await p.evaluate(() => ({ how: [...document.querySelectorAll(".jus-how")].filter(e => e.getClientRects().length).map(e => e.textContent), want: benchOf(CTV).filter(Boolean).map(m => METHW[m.me]), dock: !!document.querySelector(".court-docket").getClientRects().length, top: [...document.querySelectorAll(".jus-more")].map(e => Math.round(e.getBoundingClientRect().top)) }));
  assert.ok(r.how.length >= 5); assert.deepEqual(r.how.sort(), r.want.sort()); assert.equal(r.dock, false); assert.ok(Math.max(...r.top) - Math.min(...r.top) <= 1, "Background lines are level at " + w + ": " + r.top);
  }
});
test("Drafting: the bill's own sheet, its text included, starts in the first window", { skip, timeout: 60000 }, async () => {
  for (const [w, h] of [[1706, 919], [1440, 900]]) { await p.setViewportSize({ width: w, height: h }); await career(); await go("Draft");
    const r = await p.evaluate(() => ({ n: document.querySelectorAll(".dfstart-card").length, t: document.querySelector(".draft-editor textarea").getBoundingClientRect().top })); assert.equal(r.n, 3); assert.ok(r.t < h - 150, `${w}: text starts at ${r.t}`); }
});
test("the Realtors & Builders are plural in every letter; the other groups are one body", { skip, timeout: 60000 }, async () => {
  const r = await p.evaluate(() => GROUPS.map(x => { const out = []; for (let id = 1; id < 12; id++) out.push(grpBody(x[0], x[1], { id, t: "Test Act" }, { gs: { [x[0]]: 1 }, bad: {} })); return { nm: x[1], s: [...new Set(out)] }; }));
  assert.ok(r.every(x => x.s.length === 3)); for (const x of r) { const t = x.s.join(" "); if (x.nm === "Realtors & Builders") assert.doesNotMatch(t, /Builders (is|wants)|\bit\b (points|will)|\b[Ii]ts\b/); else assert.doesNotMatch(t, /(Union|Federation|Commerce|Association|Alliance) (are|want) /); }
});
test("Executive marks the same single best nominee as Office, and a likely rejection keeps its red", { skip, timeout: 60000 }, async () => {
  let gold = 0;
  for (const role of ["president", "governor"]) {
    await L.career(p, role); await go("Office"); const names = () => p.evaluate(() => [...document.querySelectorAll(".office-choice")].filter(e => e.querySelector(".office-best")).map(e => e.querySelector("b").textContent)), a = await names(); await go("Executive");
    const r = await p.evaluate(() => [...document.querySelectorAll(".bst-cand")].map(e => { const b = e.querySelector(".bst-cb button"), c = getComputedStyle(b); return { nm: e.querySelector(".bst-n b").textContent, best: b.classList.contains("best"), bg: c.backgroundColor, no: !!e.querySelector(".bst-vote.no"), bar: (i => i && getComputedStyle(i).backgroundColor)(e.querySelector(".bst-vote i")), h: b.getBoundingClientRect().height }; }));
    assert.deepEqual(r.filter(x => x.best).map(x => x.nm), a); gold += a.length; for (const x of r) { assert.equal(x.bg === "rgb(236, 199, 124)", x.best, JSON.stringify(x)); assert.ok(x.bar, "every candidate has a vote bar: " + JSON.stringify(x)); assert.equal((c => +c[0] > +c[1])(x.bar.match(/\d+/g)), x.no, "a likely rejection is red, a likely win is not: " + JSON.stringify(x)); assert.ok(x.h < 90, JSON.stringify(x)); }
  }
  assert.ok(gold >= 1);
});
test("Drafting does not ask for votes that its three starter bills already have, and Courts leads with the judges when nothing is pending", { skip, timeout: 60000 }, async () => {
  await career(); const won = await p.evaluate(() => { const v = starterIdeas(); return v.length === 3 && v.every(x => x.yy * 2 > x.tot); }); assert.equal(won, true); await go("Draft");
  const t = await p.evaluate(() => [document.querySelector(".dfctl").textContent, dfControl()]); assert.match(t[0], /already have votes on both sides/); assert.doesNotMatch(t[0], /you will need some of their votes/); assert.match(t[1], /you will need some of their votes/);
  await go("Courts"); const y = () => p.evaluate(() => ({ b: document.querySelector(".judicial-bench").getBoundingClientRect().top, l: document.querySelector(".ct-lead").getBoundingClientRect().top, n: document.querySelectorAll(".ct-lead").length, book: [...document.querySelectorAll(".ct-lead button")].map(e => e.textContent) }));
  const a = await y(); assert.ok(a.b < a.l); assert.equal(a.n, 1); assert.deepEqual(a.book, ["Draft a bill"]);
  await p.evaluate(() => { ctOpen({ lv: "S", src: "law", t: "Fast-track permits", claim: "fed", own: 1, pl: "state" }, null); render(); }); await p.waitForTimeout(600); const c = await y(); assert.ok(c.l < c.b, "a case brings the summary back to the top"); assert.equal(c.n, 1);
});
test("a Governor's picture reaches the window's edge", { skip, timeout: 60000 }, async () => {
  await L.career(p, "governor"); await go("Office"); await p.setViewportSize({ width: 1706, height: 919 }); await p.waitForTimeout(300);
  const png = await p.screenshot({ clip: { x: 1690, y: 75, width: 16, height: 30 } }), v = await p.evaluate(async s => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = 16; c.height = 30; const x = c.getContext("2d"); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, 16, 30).data; let r = 0, b = 0; for (let k = 0; k < d.length; k += 4) { r += d[k]; b += d[k + 2]; } return [r / 480, b / 480]; }, png.toString("base64"));
  assert.ok(v[0] > v[1] + 25, "red curtain at the edge, not a dark strip: " + v);
});
test("a nominee's strong and weak points stand out in the line, in their own colors and readable on the paper", { skip, timeout: 60000 }, async () => {
  await L.career(p, "president"); await go("Office");
  const r = await p.evaluate(() => { const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    return { t: [...document.querySelectorAll(".office-choice small.m")].map(e => e.textContent), m: [...document.querySelectorAll(".oc-good,.oc-bad")].map(e => ({ t: e.textContent, k: e.className, ratio: (lum("rgb(230, 217, 184)") + .05) / (lum(getComputedStyle(e).color) + .05), one: e.getClientRects().length })) }; });
  assert.equal(r.t.length, 3); const all = r.t.join(" · ").split(" · "); assert.equal(r.m.filter(x => x.k === "oc-bad").length, all.filter(x => /^(thin résumé|ethics questions)$/.test(x)).length); assert.ok(r.m.length >= 2);
  for (const x of r.m) assert.ok(x.ratio >= 4.5, JSON.stringify(x));
});
test("both of the President's pages name the building in their picture, and a Governor's buttons are not the color of a warning", { skip, timeout: 60000 }, async () => {
  await L.career(p, "president"); await go("Office"); assert.match(await p.evaluate(() => document.querySelector("#main-content header, #main-content .office-head").textContent), /The White House/);
  await go("Executive"); assert.equal(await p.evaluate(() => document.querySelector(".xhero h2").textContent), "The White House");
  await L.career(p, "governor"); await go("Office");
  const [r, g, b] = await p.evaluate(() => getComputedStyle([...document.querySelectorAll(".cmd button")].find(e => /Advance a quarter/.test(e.textContent))).backgroundColor.match(/\d+/g).map(Number)); assert.ok(r - g < 35, "not salmon: " + [r, g, b]);
});
test("a new bill starts on an empty sheet with a readable example; Analyze then asks for a sentence", { skip, timeout: 60000 }, async () => {
  await career(); await go("Draft"); const t = p.locator("#tx"); assert.equal(await t.inputValue(), ""); assert.match(await t.getAttribute("placeholder"), /^For example: Raise the minimum wage/);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector("#tx"), "::placeholder").color), "rgb(111, 101, 76)");
  await p.click(".draft-actions button >> text=Analyze bill"); assert.match(await p.textContent("#dst"), /^The sheet is empty/); assert.equal(await p.evaluate(() => document.activeElement.id + " " + DR), "tx null");
  await p.keyboard.type("Raise the minimum wage by $2."); assert.match(await p.textContent("#dst"), /^Next: analyze it/); await p.click(".draft-actions button >> text=Analyze bill"); assert.equal(await p.evaluate(() => DR.P.length), 1);
});
test("a new citizen reads the race first, beside the decisions, and one box says there is nobody yet", { skip, timeout: 60000 }, async () => {
  await p.setViewportSize({ width: 1440, height: 900 }); await L.career(p, "citizen"); await go("Office");
  const see = () => p.evaluate(() => { const b = document.querySelector(".office-brief").getBoundingClientRect(); return { n: document.querySelectorAll(".office-brief").length, b: b.bottom, x: b.left, desk: document.querySelector(".office-main > *").getBoundingClientRect().right, open: document.querySelectorAll(".crew-open").length, crew: [...document.querySelectorAll(".office-front h3,.office-front h4")].filter(e => /Your crew/.test(e.textContent)).map(e => e.tagName).join() }; });
  const a = await see(); assert.equal(a.n, 1); assert.ok(a.b < 850 && a.x > a.desk, JSON.stringify(a)); assert.equal(a.open, 0); assert.equal(a.crew, "H4");
  await p.evaluate(() => { oo().org = 4; render(); }); assert.equal((await see()).crew, "H3", "with volunteers the crew has its own panel again");
});
