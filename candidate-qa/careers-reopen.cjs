"use strict";
// Run: node candidate-qa/careers-reopen.cjs [desktop-preview]
// A career must always open again, whatever it holds. Two checks:
//  1. Played careers: a bill is worked member by member in conversation (every price accepted, "I'll owe you one" included), inbox options are taken in turn,
//     and the career is saved and reopened every quarter for 24 quarters. The reopened game must be the same game, and play goes on from it.
//  2. Every kind of favor and promise the source code can create, read from the source itself so a new kind is covered the day it is written, plus rivals,
//     petitions, broken and lapsed debts, must be accepted by the loader and survive two more quarters.
const { runtime, ROOT } = require("../tests/lib/desktop-runtime.js"), fs = require("node:fs"), path = require("node:path");
const root = process.argv[2] ? path.resolve(process.argv[2]) : ROOT;
let bad = 0; const ok = (name, pass, why) => { if (!pass) bad++; console.log((pass ? "PASS " : "FAIL ") + name + (pass || !why ? "" : ": " + why)); };
const src = fs.readdirSync(path.join(root, "src")).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(root, "src", f), "utf8")).join("\n");
const debts = [...new Set([...src.matchAll(/obMake\([^()]*,"(\w+)"\)/g)].map(m => m[1]))], deals = [...new Set([...src.matchAll(/mkDeal\(\{k:"(\w+)"/g)].map(m => m[1]))];
const start = (st, pt, sd, search) => { const run = runtime(root, search); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"Tester",start:"office",age:41,se:"comp"});G.intro=0;MN.on=0`); return run; };
// returns "" when the career opens again as the same game, or the reason it did not
const reopen = run => { const a = run("saveText()"); run("msg=''"); const done = run("loadText(__qaData)", a); if (done !== true) return "refused: " + run("msg"); const x = JSON.parse(a), y = JSON.parse(run("saveText()")); for (const k of ["ob", "dl", "met", "bills", "inbox", "n"]) if (JSON.stringify(x.G[k]) !== JSON.stringify(y.G[k])) return "G." + k + " changed on reopening"; return ""; };
const ledger = run => JSON.parse(run(`JSON.stringify([(G.ob||[]).filter(o=>o.db===0).map(o=>o.kind),G.dl.map(d=>d.k),[G.me,...CHALL.flatMap(members)].filter(m=>m.rv).length?["rival"]:[]])`)).flat();
const TURN = i => `(()=>{const pick=${i};if(G.en)enClose();
 if(introOpts().length&&canFile()&&G.n.q%2===0){TTL="Public services "+G.n.q;TXT="Spend $"+(20+G.n.q*3)+" million on education. Raise the minimum wage by $0.50.";ICH="";an();if(DR.P.length&&!DR.bad.length&&dfFresh())intro()}
 const b=G.bills.find(b=>myBill(b.id)&&b.ch===pch());G.cap=Math.max(G.cap,4);G.met={};
 if(b)for(const m of members(b.ch).filter(m=>!m.P&&!m.rv).slice((pick*7)%40,(pick*7)%40+14)){G.cap=Math.max(G.cap,1);talk(m.id,b.id);
  for(let k=0;k<5&&G.cv&&G.cv.mid===m.id&&G.cv.opts.length;k++){const os=G.cv.opts,o=os.find(o=>o.id==="ch:owe")||os.find(o=>o.id==="ask")||os[(pick+k)%os.length];cvAct(o.id)}G.cv=null}
 for(const it of G.inbox.filter(i=>i.st==="open").slice(0,8)){const o=(it.opts||[]).filter(o=>o.id!=null&&!o.disabled);if(o.length)inboxAct(it.id,o[(pick+it.id)%o.length].id)}
 tick(1)})()`;

const seen = new Set(), only = process.argv[3];
for (const [i, st, pt, sd] of [[0, "OH", "D", 5], [1, "TX", "R", 7], [2, "VT", "D", 11], [3, "PA", "R", 23], [4, "CA", "D", 31], [5, "GA", "R", 42]]) {
  if (only && String(i) !== only) continue;
  const run = start(st, pt, sd); let why = "", q = 0;
  try { for (; q < 24 && !why; q++) { run(TURN(i + q)); ledger(run).forEach(k => seen.add(k)); why = reopen(run); } } catch (e) { why = "error: " + String(e.stack || e).slice(0, 300); }
  ok(`${st} career, 24 quarters, reopened every quarter`, !why, `quarter ${q}: ${why}`);
}
console.log("kinds met in play: " + [...seen].join(", "));
if (!only) {
  ok("the source names the kinds of favor and promise", debts.length >= 2 && deals.length >= 6, debts + " / " + deals);
  const one = (label, code) => { const run = start("OH", "D", 5); let why = ""; try { run("for(let i=0;i<3;i++){G.inbox=[];tick(1)}"); run(`(()=>{const M=members("SH").filter(m=>!m.P),m=M[3],x=M[5],b=G.bills.find(b=>b.ch==="SH")||G.bills[0];${code}})()`); why = reopen(run); for (let i = 0; i < 2 && !why; i++) { run("if(G.en)enClose();G.inbox=[];tick(1)"); why = reopen(run); } } catch (e) { why = "error: " + String(e.message || e); } ok(label, !why, why); };
  for (const k of debts) { one(`the player owes a "${k}" favor`, `if(!obMake(m,G.me,b,"${k}"))throw Error("not made")`); one(`a colleague owes a "${k}" favor`, `if(!obMake(m,x,b,"${k}"))throw Error("not made")`);
    for (const f of ["obKept", "obBreak"]) one(`a "${k}" favor ended by ${f}`, `${f}(obMake(m,G.me,b,"${k}"),"reason")`);
    one(`a "${k}" favor that lapsed`, `const o=obMake(m,G.me,b,"${k}");o.st="lapsed";o.end=G.n.q`); }
  for (const k of deals) for (const by of ["me", "them"]) one(`a "${k}" promise made by ${by}`, `mkDeal({k:"${k}",by:"${by}",mid:m.id,bill:b.id,t:"a promise",due:G.n.q+1})`);
  one("rivals, a petition drive and a favor of every kind together", `m.rv=1;m.rel=-60;G.me.pet={gov:12,ush:3};G.me.pt="gov";G.me.ptk="gov";${debts.map((k, i) => `obMake(M[${6 + i}],G.me,b,"${k}");`).join("")}`);
}
process.exitCode = bad ? 1 : 0;
