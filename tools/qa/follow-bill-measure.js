"use strict";
// Measures "following a bill": over ten careers, three of the player's bills each start in the other chamber; the same careers are played twice,
// once answering nothing (the staff's defaults) and once answering every decision card the way a sensible player would.
// Prints decisions per bill by kind and how often answering changed what became of the bill. Usage: node tools/qa/follow-bill-measure.js
const { previewLoader } = require("./play/preview-load");
const load = previewLoader();
const CAREERS = [["PA","D",23],["OH","R",5],["TX","R",11],["CA","D",3],["NY","D",8],["FL","R",14],["MI","D",19],["GA","R",2],["WA","D",31],["AZ","R",7]];
function play(c, act) {
  const g = load(), J = x => JSON.parse(g.run(`JSON.stringify(${x})`));
  g.run(`newGame({st:"${c[0]}",pt:"${c[1]}",sd:${c[2]},nm:"M",start:"office",age:40});G.intro=0;MN.on=0;render=function(){};elect=function(){}`);
  for (let i = 0; i < 4; i++) g.run("tick()");
  const ids = J(`(()=>{const ch=pch(),pool=G.bills.filter(x=>x.p&&x.p.length&&x.lvl=="S"&&x.sp.id!=0),out=[];
    for(let k=0;k<3&&pool.length;k++){const src=pool[k%pool.length],f=[1,.75,.5][Math.floor(k/pool.length)%3];const b=mkB("Bill "+(k+1),JSON.parse(JSON.stringify(src.p)).map(q=>f==1?q:sc1(q,f)),{id:0,p:G.me.p},h0(),G.bid++);
    fileBill(b,ch,false);b.pass[ch]=1;b.ver[ch]=b.p;afterPass(b,ch,b.p);out.push(b.id)}return out})()`);
  const seen = {};
  for (let q = 0; q < 10; q++) {
    g.run("G.cap=4;fbTick()");
    const cards = J(`G.inbox.filter(i=>i.st=="open"&&["fbam","fbhold","fbdoom","fbdesk","fbstall"].includes(i.sub)).map(i=>({id:i.id,sub:i.sub,bill:i.bill,opts:i.opts.map(o=>o.id)}))`);
    for (const k of cards) {
      const key = k.sub + k.bill; if (!seen[key]) seen[key] = k.sub;
      if (act) {
        const pick = k.sub === "fbstall" ? "fbpress" : k.sub === "fbam" ? "fbyes" : k.sub === "fbhold" ? "fbhy" : k.sub === "fbdoom" ? (k.opts.includes("fbcarry") ? "fbcarry" : "fbfight") : (["dkcall","dkcer"].find(o => k.opts.includes(o)));
        g.run(`inboxAct(${k.id},"${pick}")`);
      }
    }
    g.run("tick()");
  }
  const res = ids.map(id => J(`(()=>{const b=G.bills.concat(G.done,G.arch||[]).find(x=>x.id==${id});const vetoed=b.hist.some(h=>h.ev=="veto");return {id:b.id,st:b.st,vetoed,last:b.hist.slice(-1)[0].t.slice(0,90)}})()`));
  if (!act) LAST.push(...res.map((r, i) => ({ c: c[0], last: r.last, st: r.st, ids: ids[i] })));
  return { res: res.map(r => r.st === "law" ? "law" : r.vetoed ? "vetoed" : r.st === "dead" ? "died" : "pending"), kinds: ids.map(id => Object.entries(seen).filter(([k]) => k.endsWith(String(id))).map(([k, v]) => v)) };
}
const LAST = [];
let bills = 0, dec = {}, none = 0, changed = 0, perBill = [];
for (const c of CAREERS) {
  const a = play(c, false), b = play(c, true);
  a.res.forEach((r, i) => { bills++; const kinds = b.kinds[i].concat(a.kinds[i]).filter((v, j, arr) => arr.indexOf(v) === j); perBill.push(kinds.length); if (!kinds.length) none++; kinds.forEach(k => dec[k] = (dec[k] || 0) + 1); if (r !== b.res[i]) changed++; });
  console.log(c.join(" "), "ignored:", a.res.join(","), "| answered:", b.res.join(","));
}
if (process.env.WHY) LAST.forEach(x => console.log(x.c, x.st, x.last));
console.log(`bills ${bills}; decisions per bill avg ${(perBill.reduce((x, y) => x + y, 0) / bills).toFixed(2)}; bills with no decision ${none}; by kind ${JSON.stringify(dec)}; answering changed the outcome of ${changed} bills`);
