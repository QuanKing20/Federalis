"use strict";
// Leaving a card unanswered must not be a cheaper version of an answer on the same card that means the same thing.
// The game's own preview of each answer (chxNow) is compared with its preview of silence, in real careers.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const QUIET = { "sec/0": "none", "sec/1": "end", "int/0": "off", con: "no" };
function career(off, sd, st) {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${sd % 2 ? "D" : "R"}",sd:${sd},ix:${sd % 2 ? -40 : 40},se:"safe",nm:"Dana Whitfield",age:44,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;` + (off ? `G.n.q=8;setExec(${off}===1?"gov":"prs",G.me,"won");(${off}===1?G.gov:G.prs).tm=1;G.off=${off};G.me.hy={[${off}]:0};syncSeat();exStale();` : ""));
  return JSON.parse(run(`(()=>{const Q=${JSON.stringify(QUIET)},out=[];const cost=o=>o.sure.concat(o.may).filter(f=>f.w<0&&["who","pub","con"].includes(f.t)).reduce((n,f)=>n+Math.abs(f.w),0);
   for(let q=0;q<14&&G.off>=0;q++){for(const it of G.inbox.filter(i=>i.st=="open")){let k="",pre="",id="";
     if(it.k=="sx"){const s=G.sx.st.find(x=>x.id==it.sid);k=s.k+"/"+s.stg;pre="s:"+s.id+":";id=Q[k]}else if(it.k=="con"&&!it.sub){k="con";pre="i:"+it.id+":";const o=it.opts.find(o=>/^Don’t reply/.test(o.l));id=o&&o.id}
     if(!id)continue;const a=chxNow(pre+id),z=chxNow(pre+"~");if(!a||a.none||!z||z.none)continue;out.push([k,cost(a),cost(z)])}
    if(G.en)enClose();G.mm=[];tick(1);G.mm=[]}
   return JSON.stringify(out)})()`));
}
test("silence costs what the same answer costs", () => {
  const all = [...career(2, 5, "OH"), ...career(1, 5, "OH"), ...career(1, 8, "TX"), ...career(0, 14, "MI")], seen = new Set(all.map(r => r[0]));
  for (const k of ["sec/0", "int/0", "con"]) assert.ok(seen.has(k), k + " came up; saw " + [...seen]);
  for (const [k, said, silent] of all) { assert.ok(said > 0, k + " costs something when said"); assert.ok(silent >= said - 0.05, `${k}: said ${said.toFixed(2)}, silent ${silent.toFixed(2)}`); }
});
test("the card says what an unreturned governor's call will do, and the story then does it", () => {
  const run = runtime(ROOT);
  assert.match(run(`CXL["pgv/0:~"]`), /hold it against you/);
  assert.match(run(`STY.pgv.step.toString()`), /you did not return their call/);
});
