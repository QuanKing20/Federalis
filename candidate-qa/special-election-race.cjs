"use strict";
// A special election the player enters is a race: opponent, published poll from the same model as the result, campaign work that moves both, money spent on ads, honest result line.
// Usage: node candidate-qa/special-election-race.cjs [root=desktop-preview]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s),J=s=>{const v=run("JSON.stringify("+s+")");return v===undefined?undefined:JSON.parse(v)};
run("render=()=>{};startFresh();newGame("+JSON.stringify({st:"WA",pt:"D",sd:5,nm:"Avery Reed",start:"office",age:42})+")");
run("res();G.n.q=Math.max(G.n.q,8);G.cap=9;oo().org=8;G.cash=30");
run("globalThis.SS=STY.spe.mk();SS.t0=G.n.q;SS.open=1");
ok("entering the race creates a named opponent",()=>{let t=0;while(!J("SS.d.opp")&&t++<40){run("R=R+"+t+"*977;G.cap=9;STY.spe.act(SS,'run')")}
 const o=J("SS.d.opp");assert.ok(o&&o.nm&&o.nid>=20,"opponent "+JSON.stringify(o))});
const poll=()=>J("spePoll(SS)");
ok("the ask shows a published poll with sample, margin and undecided",()=>{const a=J("STY.spe.ask(SS)");assert.match(a.body,/Poll of 400 likely voters, ±4\.9 points: you [\d.]+%, .+ [\d.]+%, \d+% undecided/);assert.ok(a.opts.some(o=>o.id=="cv"&&o.rep))});
ok("drawing the ask changes nothing and draws no random number",()=>{const s0=run("saveText()"),r0=run("R");run("STY.spe.ask(SS);spePoll(SS)");assert.equal(run("R"),r0);assert.equal(run("saveText()"),s0)});
ok("knocking doors raises your expected vote share and uses a slot",()=>{const d0=J("speCalc(SS,SS.d.opp,0).sh"),me=run("G.me.p"),c0=run("G.cap");run("STY.spe.act(SS,'cv')");
 const d1=J("speCalc(SS,SS.d.opp,0).sh");assert.ok(me=="D"?d1>d0:d1<d0,d0+" -> "+d1);assert.equal(run("G.cap"),c0-1)});
ok("ads cost real campaign money and move the model; with no money they are refused",()=>{const c0=run("G.cash");run("STY.spe.act(SS,'ad')");assert.equal(run("G.cash"),c0-4);assert.equal(run("SS.d.ad"),1);
 run("G.cash=1");assert.equal(run("STY.spe.act(SS,'ad')"),false);assert.equal(run("SS.d.ad"),1)});
ok("the result comes from the same model and the end text states the outcome with the last poll",()=>{run("G.n.q=SS.t0+2");const pre=poll();assert.ok(pre&&pre.moe==4.9);
 run("STY.spe.step(SS)");assert.equal(run("SS.open"),0);const r=J("SS.d.res"),out=J("G.sx.hist[0].out");assert.ok(r&&r.sh>0&&out,"result "+JSON.stringify(r)+out);
 if(run("G.off")<0)assert.match(out,/You lost the special election to .+, \d+% to \d+%\. The last poll had you at [\d.]+% to [\d.]+%, ±4\.9\./);else assert.match(out,/won the special election/);
 assert.equal(r.p,r.sh>50?"D":"R")});
console.log(n+"/6 passed on "+root);
