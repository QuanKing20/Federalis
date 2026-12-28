"use strict";
// Careers begun in an earlier build keep every face they have shown.  node tools/casting/zipkeep.js <earlier checkout or unpacked zip> [quarters before=12] [quarters after=12]
// Plays a career on the earlier build, saves it, loads the save here, checks every painted person, plays on and checks again.
const { runtime, ROOT } = require("../../tests/lib/desktop-runtime.js"), FLAGS = require("./flags.js"), old = process.argv[2], A = +(process.argv[3] || 12), B = +(process.argv[4] || 12);
let bad = 0;
for (const [st, sd, pt] of [["OH", 2, "D"], ["TX", 5, "R"]]) {
  const o = runtime(old, FLAGS), n = runtime(ROOT, FLAGS), go = (r, k) => r(`for(let i=0;i<${k};i++){try{G.mm=[];if(G.en)enClose();const b=pch()&&G.bills.find(x=>x.ch===pch()&&!x.req),m=b&&members(pch()).filter(x=>!x.P)[G.n.q*7%60];if(m){talk(m.id,b.id);G.cv=null}tick(1)}catch(e){}}`);
  o(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"Dana Whitfield",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0`); go(o, A);
  const save = o("saveText()"), was = JSON.parse(o("JSON.stringify(G.cast.f)")); n("render=()=>{}"); globalThis.__s = save; n(`loadText(${JSON.stringify(save)})`);
  const check = when => { const now = JSON.parse(n("JSON.stringify(G.cast.f)")), changed = Object.keys(was).filter(id => now[id] && now[id] !== was[id]), gone = Object.keys(was).filter(id => !now[id]), vals = Object.values(now), dup = vals.length - new Set(vals).size; if (changed.length || dup || when === "after loading" && gone.length) bad++;
    console.log(`${st} ${sd} ${when}: shown before ${Object.keys(was).length}, changed ${changed.length}, given up ${gone.length}, painted now ${vals.length}, shared ${dup}`); };
  check("after loading"); go(n, B); check(`${B} quarters later`);
}
process.exitCode = bad ? 1 : 0;
