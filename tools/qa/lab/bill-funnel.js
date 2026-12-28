"use strict";
// Where do a state legislator's own bills die? Plays careers with a sensible bot for 8 years and follows every bill the player files
// (filed -> heard -> reported out -> first chamber passed -> second chamber passed -> signed) and buckets each death by cause.
//   node tools/qa/lab/bill-funnel.js [strategy] [quarters]        (aggregates ten careers; set ONE=st,pt,sd to print a single career as JSON)
const { Bot } = require("../play/bot");
const { STRATEGIES } = require("../play/strategies");
const { previewLoader } = require("../play/preview-load");
const PL = previewLoader();
const MIN = [["OH","D",3],["OH","D",5],["TX","D",11],["TX","D",12],["CA","R",3],["CA","R",4],["NY","R",8],["GA","D",2],["WA","R",31],["AZ","D",7],["FL","D",14],["MI","R",19]];
const CAREERS = process.env.MINORITY ? MIN : [["OH","D",3],["OH","R",5],["TX","R",11],["TX","D",12],["CA","D",3],["CA","R",4],["PA","D",23],["PA","R",24],["GA","R",2],["NY","D",8]];
const MODE = process.env.MODE || "";  // "starter" = files the 'Where to start' bills and works them with negotiate(); "starterwait" = files them and only waits
const strategy = process.argv[2] || "strategist", Q = +process.argv[3] || 32;
function bucket(w) { w = String(w || "");
  if (/Stalled in the/.test(w)) return "chair never acted (committee)";
  if (/Never reached the floor/.test(w)) return "leader never scheduled";
  if (/Committee (tied|voted)/.test(w)) return "committee voted it down";
  if (/Failed on the/.test(w)) return "lost a floor vote";
  if (/Veto sustained/.test(w)) return "vetoed";
  if (/lost its sponsor/.test(w)) return "sponsor left office";
  if (/Set aside/.test(w)) return "set aside as a twin";
  if (/session ended|without a hearing/.test(w)) return "session ended before a hearing";
  if (/withdrew/i.test(w)) return "withdrawn";
  return "other: " + w.slice(0, 60); }
function run(c) {
  const S = STRATEGIES[strategy], bot = new Bot({ st: c[0], pt: c[1], sd: c[2], start: S.start, se: S.se || "comp" }, { label: "f", controlled: S.controlled, load: PL });
  if (S.setup) S.setup(bot);
  const ctl = bot.g.run(`JSON.stringify((()=>{const o={};for(const ch of ["SH","SS"])o[ch]=G.ld[ch]&&G.ld[ch].maj;return o})())`);
  if (MODE.startsWith("copy") || process.env.KEEP) bot.g.run("elect=function(){}"); // the player keeps the seat, so deaths show the bill process and not a lost election
  for (let i = 0; i < Q; i++) {
    if (MODE.startsWith("copy")) { try { /* MODE copywait: files copies and waits; copy: also negotiates; a trailing "mv" also takes the minority moves offered on the desk */ if (i % 4 == 0 && i < 28) bot.g.run(`(()=>{const c=pch(),seen=new Set(G.bills.concat(G.done,G.arch||[]).filter(b=>b.sp.id==0).map(b=>b.t));let n=0;for(const src of G.bills.concat(G.done).filter(x=>x.p&&x.p.length&&x.lvl=="S"&&x.sp.id!=0&&!x.req)){if(n>=2)break;const t="Copy "+src.t.slice(0,30)+" "+G.n.q+n;const b=mkB(t,JSON.parse(JSON.stringify(src.p)),{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,c,false);n++}})()`);
        if (MODE.endsWith("mv")) bot.g.run(`(()=>{for(const it of G.inbox.filter(i=>i.st=="open"&&["mccarry","mfold","mhear"].includes(i.sub))){if(G.cap<1)break;inboxAct(it.id,it.sub=="mccarry"?"mc0":it.sub=="mfold"?"mfyes":"mhyes")}})()`);
        if (MODE == "copy" || MODE == "copymv") bot.negotiate(2); } catch (e) {} }
    else if (MODE.startsWith("starter")) { try { if (i % 4 == 0) { const xs = JSON.parse(bot.g.run(`JSON.stringify(typeof starterIdeas=="function"?starterIdeas().map(x=>x.text):[])`)); for (const t of xs.slice(0, 1)) bot.file(t); }
        if (MODE == "starter") bot.negotiate(2); } catch (e) {} }
    else { try { S.quarter(bot, i); } catch (e) {} }
    bot.tick(); }
  const rows = JSON.parse(bot.g.run(`JSON.stringify([...G.bills,...G.done,...(G.arch||[])].filter(b=>b.sp&&b.sp.id==0&&!b.req&&b.lvl=="S").map(b=>{const h=b.hist||[],has=r=>h.some(e=>r.test(e.ev+": "+e.t));
    return {t:b.t,st:b.st,why:b.why||"",heard:h.some(e=>e.ev=="hearing"&&/Hearing before|waived/.test(e.t))||has(/markup/),reported:h.some(e=>e.ev=="markup"&&/to report/.test(e.t)),first:b.st=="law"||!!(b.pass&&b.pass[b.org]),second:b.st=="law"||!!(b.pass&&Object.keys(b.pass).length>=2),law:b.st=="law",org:b.org,small:(b.p||[]).length<=2}}))`));
  return { c, ctl: JSON.parse(ctl), maj: bot.g.run("G.me.p"), rows }; }
if (process.env.ONE) { const [st, pt, sd] = process.env.ONE.split(","); console.log(JSON.stringify(run([st, pt, +sd]))); return; }
const cp = require("node:child_process"), res = [];
let pend = CAREERS.length;
const all = [];
for (const c of CAREERS) { const p = cp.spawn(process.execPath, [__filename, strategy, String(Q)], { env: { ...process.env, MODE, MINORITY: process.env.MINORITY || "", ONE: c.join(",") } }); let out = ""; p.stdout.on("data", d => out += d); p.on("close", () => { try { all.push(JSON.parse(out.trim().split("\n").pop())); } catch (e) { console.error("failed", c, out.slice(-200)); } if (!--pend) report(all); }); }
function report(all) {
  const T = { careers: all.length, filed: 0, heard: 0, reported: 0, first: 0, second: 0, law: 0, live: 0 }, why = {}, byCtl = { friendly: { ...T, careers: 0 }, hostile: { ...T, careers: 0 } };
  for (const r of all) { const friendly = r.ctl.SH === r.maj && r.ctl.SS === r.maj, g = byCtl[friendly ? "friendly" : "hostile"]; g.careers++;
    for (const b of r.rows) { for (const t of [T, g]) { t.filed++; if (b.heard) t.heard++; if (b.reported) t.reported++; if (b.first) t.first++; if (b.second) t.second++; if (b.law) t.law++; if (b.st != "law" && b.st != "dead") t.live++; }
      if (b.st == "dead") { const k = bucket(b.why) + (b.first ? " (after passing the first chamber)" : ""); why[k] = (why[k] || 0) + 1; } } }
  const pc = (n, d) => d ? Math.round(100 * n / d) + "%" : "-";
  const line = (n, t) => `${n}: filed ${t.filed}, heard ${t.heard} (${pc(t.heard, t.filed)}), reported out ${t.reported}, passed first chamber ${t.first} (${pc(t.first, t.filed)}), passed second ${t.second} (${pc(t.second, t.filed)}), signed ${t.law} (${pc(t.law, t.filed)}), still alive ${t.live}`;
  console.log(`mode ${MODE||"strategist"} strategy ${strategy}, ${Q / 4} years, ${all.length} careers`); console.log(line("all", T)); console.log(line(`friendly chambers (${byCtl.friendly.careers} careers)`, byCtl.friendly)); console.log(line(`hostile or split (${byCtl.hostile.careers} careers)`, byCtl.hostile));
  console.log("deaths:"); Object.entries(why).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => console.log("  " + n + "  " + k)); }
