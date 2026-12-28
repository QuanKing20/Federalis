"use strict";
// Is any kind of politician simply the best to deal with? Scripted careers ask colleagues for votes on the player's bills and count what each kind gives back.
// node tools/character/balance.js [careers=48] [quarters=24]   Splits the careers over the machine's processors. Prints one table.
// "Turned a No": the member was against the bill when the meeting began and voted Yea at the roll call.
// Two players: "steady" keeps promises and leaves bills alone after winning votes; "loose" votes against partners' bills and keeps amending.
const { fork } = require("child_process"), os = require("os"), path = require("path"), KINDS = ["keeper", "dealer", "fighter", "loyalist", "climber", "crusader", "homebody"];
const STATES = ["OH", "CA", "TX", "VT", "GA", "PA", "MN", "AZ"], ZERO = () => ({ seats: 0, met: 0, against: 0, promised: 0, yea: 0, broke: 0, left: 0, unvoted: 0, won: 0, warn: 0, slots: 0, iou: 0, cause: 0, brought: 0, cold: 0, amend: 0 });
function career(load, i, Q) {
  const g = load(), loose = i % 2, st = STATES[(i >> 1) % 8], pt = (i >> 2) % 2 ? "R" : "D";
  g.run(`newGame({st:"${st}",pt:"${pt}",sd:${7000 + i},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;scandal=function(){};
   globalThis.T=${JSON.stringify(Object.fromEntries(KINDS.map(k => [k, ZERO()])))};globalThis.YR1=new Set();globalThis.LOOSE=${loose};
   for(const m of members(pch()))if(!m.P)T[chType(m)].seats++;
   globalThis.E={ally:{},rival:{},follow:0,bail:0,gap:0,named:0,hello:0,lead:0,late:0,years:0};
   for(const n of ["dlAlly","dlRival"]){const f=globalThis[n]||eval(n);const w=function(m){const r=f(m);if(r){const o=E[n=="dlAlly"?"ally":"rival"],k=chType(m);o[k]=(o[k]||0)+1}return r};eval(n+"=w")}
   {const f=dlTally;dlTally=function(){const r=f.apply(this,arguments);if(r.late.length)E.late++;return r}}
   const _gap=dlGap;dlGap=function(){E.bail++;return _gap.apply(this,arguments)};const _nt=dlHistoryTell;dlHistoryTell=function(R,b){E.named+=R.length;return _nt(R,b)};
   const _ru=relUpdate;relUpdate=function(M,b,yes){const D=b.sp.id===0?G.dl.filter(d=>d.by=="them"&&d.k=="vote"&&d.bill==b.id&&d.st=="open"&&d.qa):[];
     const L=D.map(d=>{const m=M.find(x=>x.id==d.mid);return m&&[d,m]});const r=_ru.apply(this,arguments);
     for(const x of L){if(!x||x[0].cnt)continue;const[d,m]=x,t=T[d.qa];if(m.v===1){t.yea++;if(d.v0<=0)t.won++;d.cnt=1}else if(m.v!==3){t.broke++;if(!d.wv)t.cold++;d.cnt=1}}return r}`);
  for (let q = 0; q < Q; q++) {
    g.run(`(()=>{try{if(G.en)enClose()}catch(e){}G.mm=[];const c=pch();if(G.off<0||!c)return;
     if(!G.bills.some(b=>b.sp.id==0&&["committee","calendar"].includes(b.st))){const k=["edu","hlt","inf","wel"][G.n.q%4],b=mkB("Act "+G.n.q,[{t:"sp",k,d:${pt === "D" ? 1 : -1}}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,c,false)}
     for(const it of G.inbox.filter(i=>i.st=="open")){if(it.sub=="hello")E.hello++;if(it.sub=="gap"){E.gap++;inboxAct(it.id,"yes")}
      if(it.sub=="waver"){const k=chType(who(it.mid));T[k].warn++;const c0=G.cap;inboxAct(it.id,!LOOSE&&G.cap>0&&it.opts[0].id=="fix"?"fix":"go");T[k].slots+=c0-G.cap}
      else if(it.k=="ask"&&it.sub=="trade")inboxAct(it.id,"yes");else if(it.k=="vote"&&LOOSE&&G.n.q%2)inboxAct(it.id,"n")}
     for(const b of G.bills.filter(b=>b.sp.id==0&&["committee","calendar"].includes(b.st))){
      const pool=members(c).filter(m=>!m.P&&!(b.cmt&&b.cmt[m.id])).map(m=>[V(m,bv(b,b.ver[b.ch]||b.p)),m]).filter(x=>x[0]>-.4&&x[0]<.6).sort((a,z)=>hn(a[1].id,G.n.q*3+b.id)-hn(z[1].id,G.n.q*3+b.id));
      for(const [v0,m] of pool){if(G.cap<1)break;G.cv=null;const k=chType(m),t=T[k],c0=G.cap,o0=(G.ob||[]).length,a0=b.am||0,n0=G.dl.length;talk(m.id,b.id);if(!G.cv)continue;t.met++;if(v0<=0)t.against++;if(G.n.q<4)YR1.add(k);
       for(let i=0;i<4&&G.cv&&G.cv.opts.length;i++){const O=G.cv.opts,o=O.find(o=>o.id=="ask")||O.find(o=>/^ch:(?!push)/.test(o.id))||O.find(o=>o.id=="ch:push"&&(k=="fighter"||k=="climber"||k=="loyalist"))||O.find(o=>/^fix/.test(o.id));if(!o)break;cvAct(o.id)}
       G.cv=null;t.slots+=c0-G.cap;t.iou+=(G.ob||[]).length-o0;t.amend+=(b.am||0)-a0;
       for(const d of G.dl.slice(n0)){if(d.k=="vote"&&d.by=="them"&&d.mid==m.id){d.qa=k;d.v0=v0;t.promised++}if(d.k=="vote"&&d.by=="them"&&d.mid!=m.id)t.brought++;if(d.k=="cause")t.cause++}}}})()`);
    g.run("tick(1)");
  }
  return JSON.parse(g.run(`(()=>{for(const d of G.dl)if(d.qa&&!d.cnt){if(d.st=="void"&&/took it back/.test(d.why||""))T[d.qa].left++;else T[d.qa].unvoted++}E.follow=G.dl.filter(d=>d.tag=="follow").length;E.lead=(G.ldh||[]).length;return JSON.stringify({T,E,yr1:YR1.size,laws:G.done.filter(b=>b.sp.id==0&&b.st=="law").length})})()`));
}
if (process.argv[2] === "--worker") {
  const { previewLoader } = require("../qa/play/preview-load"), load = previewLoader();
  process.on("message", ({ ids, Q }) => { for (const i of ids) process.send({ i, r: career(load, i, Q) }); process.disconnect(); });
} else if (require.main === module) {
  const N = +(process.argv[2] || 48), Q = +(process.argv[3] || 24), W = Math.min(N, os.cpus().length), all = []; let left = W;
  for (let w = 0; w < W; w++) {
    const p = fork(path.resolve(__filename), ["--worker"]); p.send({ ids: Array.from({ length: N }, (_, i) => i).filter(i => i % W === w), Q });
    p.on("message", m => all.push(m)); p.on("exit", c => { if (c) process.exitCode = 1; if (--left) return; report(all, Q); });
  }
}
function report(all, Q) {
  for (const [name, f] of [["all careers", () => true], ["steady player", x => x.i % 2 === 0], ["loose player", x => x.i % 2 === 1]]) {
    const S = all.filter(f), T = Object.fromEntries(KINDS.map(k => [k, ZERO()])); for (const { r } of S) for (const k of KINDS) for (const c in T[k]) T[k][c] += r.T[k][c];
    const pc = (a, b) => b ? (100 * a / b).toFixed(0).padStart(4) + "%" : "   -";
    console.log(`\n${name}: ${S.length} careers of ${Q} quarters; kinds met in year one: ${(S.reduce((a, x) => a + x.r.yr1, 0) / S.length).toFixed(1)}; laws per career ${(S.reduce((a, x) => a + x.r.laws, 0) / S.length).toFixed(2)}`);
    console.log("kind       met  promise/met  voted: kept  broke  unwarned  took back  no vote yet  turned a No (of met)  slots/meeting  IOU  cause  brought others  amend");
    for (const k of KINDS) { const t = T[k], v = t.yea + t.broke; console.log(k.padEnd(9), String(t.met).padStart(4), pc(t.promised, t.met).padStart(10), String(v).padStart(9), pc(t.yea, v), pc(t.broke, v), String(t.cold).padStart(7), pc(t.left, t.promised).padStart(8), pc(t.unvoted, t.promised).padStart(11), pc(t.won, t.against).padStart(9), `(${t.won}/${t.against})`.padEnd(10), (t.met ? t.slots / t.met : 0).toFixed(2).padStart(17), String(t.iou).padStart(8), String(t.cause).padStart(5), String(t.brought).padStart(10), String(t.amend).padStart(10)); }
  }
  const n = all.length, sum = f => all.reduce((a, x) => a + f(x.r.E), 0), kinds = w => KINDS.map(k => `${k} ${sum(E => E[w][k] || 0)}`).join(", ");
  console.log(`\nper career of ${Q} quarters: loyalists following a leader on your bills ${(sum(E => E.follow) / n).toFixed(1)}, climbers leaving a losing bill ${(sum(E => E.bail) / n).toFixed(1)}, sponsors who then came to you ${(sum(E => E.gap) / n).toFixed(1)}, votes explained by your history ${(sum(E => E.named) / n).toFixed(1)}, introductions ${(sum(E => E.hello) / n).toFixed(1)}, leadership challenges elsewhere ${(sum(E => E.lead) / n).toFixed(2)}`);
  console.log("ally acts:", kinds("ally")); console.log("rival acts:", kinds("rival"));
}
