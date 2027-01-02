"use strict";
// A career must open again whatever the player owes. Found 2026-12-28 by playing in the launcher: a favor owed for a vote was a kind of debt the save check did not know, so Continue refused the whole career.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
const game = (st, sd) => { const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;tick(1)`); return g; };
// every kind any script creates, read from the source, and one that does not exist yet: a later feature must not be able to lock careers
const SRC = path.join(__dirname, "../desktop-preview/src"), KINDS = [...new Set(fs.readdirSync(SRC).filter(f => f.endsWith(".js")).flatMap(f => [...fs.readFileSync(path.join(SRC, f), "utf8").matchAll(/obMake\(([^()]|\([^()]*\))*?,\s*"([^"]*)"\)/g)].map(m => m[2])))];
test("a career saved with each kind of debt, in each state it can reach, opens again unchanged", () => {
  assert.ok(KINDS.includes("vote") && KINDS.includes("cosponsor"), KINDS.join());
  for (const k of [...KINDS, "somethingnew"]) for (const st of ["open", "called", "kept", "broken", "lapsed"]) {
    const r = J(game("OH", 21), `(()=>{G.ob=[];const b=G.bills.find(x=>x.sp.id>0),m=members(pch()).find(m=>!m.P),o=obMake(m,G.me,b,"${k}");if("${st}"=="called")o.called=G.n.q;else if("${st}"=="kept")obKept(o);else if("${st}"!="open"){o.st="${st}";o.end=G.n.q}const t=saveText(),ok=loadText(t);return{ok,msg,same:saveText()===t,n:G.ob.length}})()`);
    assert.deepEqual([r.ok, r.same, r.n], [true, true, 1], `${k} ${st}: ${r.msg}`);
  }
});
test("a friend who leaves never hands the player a second open debt to the same person, which a save cannot hold", () => {
  const r = J(game("OH", 21), `(()=>{const M=members(pch()).filter(m=>!m.P),[a,x]=M,b=G.bills.find(x=>x.sp.id>0);for(let i=0;i<4;i++)remember(a,"help",6,"you agreed to back their Rail Act "+i,900+i);const d=obMake(a,G.me,b,"vote");retire(a,"retired","Retired");gbVisit(a,{neg:0,s:20});const it=G.inbox.find(i=>i.key=="bye"+a.id),e=gbOf(a.id);const named=e.f[0];obMake(who(named),G.me,G.bills.find(z=>z.sp.id>0&&z.id!==b.id),"vote");inboxAct(it.id,"debt");const t=saveText();return{had:it.opts.some(o=>o.id=="debt"),ok:loadText(t),open:G.ob.filter(o=>o.st=="open"&&o.db===0).map(o=>o.cr)}})()`);
  assert.equal(r.had, true); assert.equal(r.ok, true); assert.equal(new Set(r.open).size, r.open.length);
});
test("careers in which the player says yes to whatever is on the desk open again after every quarter", () => {
  let votes = 0, asked = 0;
  for (const [st, sd] of [["OH", 21], ["TX", 7], ["PA", 31]]) {
    const g = game(st, sd);
    for (let q = 0; q < 26; q++) {
      const r = J(g, `(()=>{let n=0;if(G.en)enClose();G.cap=4;
        const mine=G.bills.find(b=>b.sp.id===0&&!b.req&&b.ch===pch()&&["committee","calendar"].includes(b.st));
        if(!mine&&pch()){const b=mkB("Care Act "+G.n.q,[{t:"sp",k:"hlt",d:2}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false)}
        else if(mine)for(const m of members(pch()).filter(m=>!m.P&&(m.id+G.n.q)%3===0).slice(0,5)){G.met={};G.cv=null;talk(m.id,mine.id);for(let i=0;i<2&&G.cv&&G.cv.opts.length;i++){const o=G.cv.opts.find(o=>/owe|trade|ask|fix/.test(o.id))||G.cv.opts[0];if(o.id==="counter"||o.id==="leave")break;cvAct(o.id);n++}G.cv=null}
        for(const it of openI().slice())if(it.opts&&it.opts.length&&!["run","camp"].includes(it.k)){const o=it.opts[(it.id+G.n.q)%it.opts.length];inboxAct(it.id,o.id);G.cv=null}
        tick(1);const t=saveText(),ok=loadText(t);return{ok,msg,same:saveText()===t,n,v:(G.ob||[]).filter(o=>o.kind==="vote").length}})()`);
      assert.equal(r.ok, true, `${st} ${sd} quarter ${q}: ${r.msg}`); assert.equal(r.same, true, `${st} ${sd} quarter ${q}: the save changed when it was opened`); votes = Math.max(votes, r.v); asked += r.n;
    }
  }
  assert.ok(asked > 40, `conversations: ${asked}`); assert.ok(votes > 0, "at least one career owed a favor for a vote");
});
// ---- in the real launcher
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skipped without a browser */ }
test("launcher: a career with a favor owed for a vote is opened by Continue, and one that cannot be opened is named on the title screen and kept", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async () => {
  const S = require("../desktop-preview/tools/runtime-profile/launch.cjs").start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30937, desktop: true }); await S.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), open = async () => { await p.goto(S.origin + "/"); await p.waitForFunction(() => typeof SB !== "undefined" && SB.ready && !SB.busy && MN.on, null, { timeout: 30000 }); };
    await open();
    await p.evaluate(async () => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 21, nm: "Dana Whitfield", start: "office", age: 40, se: "safe" }); G.intro = 0; MN.on = 0; obMake(members(pch()).find(m => !m.P), G.me, G.bills.find(x => x.sp.id > 0), "vote"); sv("A", 1); });
    await p.waitForFunction(() => !SB.pending && !SB.busy); await open(); await p.getByRole("button", { name: /^Continue/ }).click(); await p.waitForFunction(() => G && !MN.on, null, { timeout: 20000 });
    assert.deepEqual(await p.evaluate(() => [G.me.nm, G.ob[0].kind]), ["Dana Whitfield", "vote"]);
    await open(); assert.equal(await p.locator(".op-unopened").count(), 0); await p.evaluate(() => { validObligations = () => false; }); await p.getByRole("button", { name: /^Continue/ }).click();
    const note = p.locator(".op-unopened"); await note.waitFor({ timeout: 20000 }); assert.match(await note.innerText(), /career of Dana Whitfield .*is still stored on this computer, but this version of the game could not open it\. Nothing was deleted\./);
    const box = await note.boundingBox(); assert.ok(box.y > 0 && box.y + box.height < 720, "seen without scrolling"); assert.ok(await p.evaluate(async () => !!(await SB.store.peek("A"))), "the refused career is still in storage");
    await p.getByRole("button", { name: /^Load career/ }).waitFor();
  } finally { await browser.close(); S.server.close(); if (S.server.closeAllConnections) S.server.closeAllConnections(); }
});
