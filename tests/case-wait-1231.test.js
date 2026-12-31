"use strict";
// A constituent's case goes on waiting. Every page has to give the same wait: the answer card used to say 10 months under a lead that still said 4 (found by the reviewer, 2026-12-31).
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const { newGame } = require("./desktop-hourly-harness.js"), { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
const PLAY = `for(let i=0;i<24;i++){if(G.en)enClose();tick(1);const s=G.sx.st.find(s=>s.k==="con"&&s.open&&!s.d.res&&s.stg===0&&G.n.q-s.q===2&&sxAskOf(s));if(s){globalThis.CW=s.id;break}}G.mm=[];msg=""`;
nodeTest("the wait grows by three months a quarter, stops when the case is settled, and the newspaper counts the same", () => {
  const { run } = newGame("OH", "D", 5), J = s => JSON.parse(run(`JSON.stringify(${s})`));
  run(PLAY); const r = J(`(()=>{const s=G.sx.st.find(x=>x.id===CW),m=t=>(String(t).match(/ha[sd] waited (\\d+) month/)||[])[1],o={mo:s.d.mo,why:m(s.why),lead:m(sxWhy(s)),body:m(sxAskOf(s).body),first:sxWhy0(s)};
    const w=STY.con.wait(s);G.n.q++;STY.con.step(s);o.stg=s.stg;o.news=JSON.stringify(s.log.concat(G.news||[])).match(/stuck for (\\d+) months/);o.now=STY.con.wait(s);
    s.d.res=1;s.act.push({q:G.n.q});G.n.q+=2;o.after=STY.con.wait(s);return o})()`);
  assert.equal(+r.why, r.mo, "the record keeps how it began"); assert.match(r.first, /had waited/); assert.equal(+r.lead, r.mo + 6); assert.equal(r.body, r.lead);
  assert.equal(r.stg, 1); assert.equal(r.now, r.mo + 9); if (r.news) assert.equal(+r.news[1], r.now); assert.equal(r.after, r.now, "a settled case stops waiting");
});
nodeTest("Stories, its case file and Office all show one wait", { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30987, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
    const id = await p.evaluate(play => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; (0, eval)(play); return globalThis.CW; }, PLAY);
    assert.ok(id, "a case that has waited two quarters");
    const want = await p.evaluate(() => STY.con.wait(G.sx.st.find(s => s.id === CW))), seen = {};
    for (const [name, go] of [["Office", () => { tab = "Office"; render(); }], ["Stories", () => { SXV = CW; tab = "Stories"; render(); }], ["Case file", () => { tab = "Office"; render(); sxOpenFile(CW); }]]) {
      await p.evaluate(go); await p.waitForTimeout(700);
      // only what a player can see; the record says "had waited" for how the case began
      seen[name] = await p.evaluate(() => [...document.querySelectorAll("body *")].filter(e => e.offsetParent && [...e.childNodes].some(n => n.nodeType === 3 && /has waited \d+ month/.test(n.nodeValue))).map(e => +/has waited (\d+) month/.exec(e.textContent)[1]));
    }
    for (const [n, l] of Object.entries(seen)) for (const m of l) assert.equal(m, want, n + ": " + JSON.stringify(seen));
    assert.equal(seen.Stories.length, 1, "Stories says it once: " + JSON.stringify(seen)); assert.ok(seen["Case file"].length >= 1, "the case file says it: " + JSON.stringify(seen));
  } finally { await b.close(); game.server.close(); }
});
// After a lost seat (found by the reviewer): cases stayed open in the player's name, and the first card said the same two sentences twice.
nodeTest("leaving office hands the open cases to the successor", () => {
  const { run } = newGame("OH", "D", 5); run(PLAY); const r = JSON.parse(run(`(()=>{const s=G.sx.st.find(x=>x.id===CW),o=sxOpen().filter(x=>x.k!=="con").length;G.leg=G.leg.filter(m=>!m.P);G.off=-1;sxLeftOffice();return JSON.stringify({open:s.open,last:s.log.map(e=>e.t).join("|"),con:sxOpen().filter(x=>x.k==="con").length,o,n:sxOpen().length,asks:G.inbox.filter(i=>i.k==="sx"&&i.st==="open"&&i.of>=0).length})})()`));
  assert.equal(r.open, 0); assert.match(r.last, /your successor’s staff took over/); assert.equal(r.con, 0); assert.equal(r.n, r.o, "everything else goes on"); assert.equal(r.asks, 0);
});
nodeTest("the first card out of office says each sentence once", { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30988, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
    const id = await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "GA", pt: "D", sd: 12, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 6; i++) { if (G.en) enClose(); tick(1); } if (G.off >= 0) { G.leg.splice(G.leg.findIndex(m => m.P), 1); G.off = -1; G.me.held = 1; G.me.lost = 1; closeOfficeItems(); sxLeftOffice(); } for (let i = 0; i < 6 && !sxOpen().some(s => s.k === "out" && sxAskOf(s)); i++) { if (G.en) enClose(); tick(1); } if (G.en) enClose(); G.mm = []; msg = ""; const s = sxOpen().find(s => s.k === "out"); if (!s) return 0; SXV = s.id; tab = "Stories"; render(); return s.id; });
    assert.ok(id, "an out-of-office card"); await p.waitForTimeout(700);
    const t = await p.evaluate(() => { for (const d of document.querySelectorAll(".bst-story details")) d.open = true; return [...document.querySelectorAll(".bst-story p")].filter(e => e.offsetParent).map(e => e.textContent.replace(/\s+/g, " ").trim()).join(" "); });
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
    const count = await p.evaluate(() => G.me.lost);
    assert.ok(count > 0);
    const lost = `You have lost ${count} race${count === 1 ? "" : "s"}.`;
    for (const w of ["You hold no office.", lost, "a comeback is never guaranteed"]) assert.equal(t.split(w).length - 1, 1, w + " :: " + t);
  } finally { await b.close(); game.server.close(); }
});
