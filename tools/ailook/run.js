"use strict";
// Looks for what gives AI work away, in every part of the game that can be measured. Rules: docs/AI-LOOK-REVIEW.md. Accuracy: docs/research/ai-look.md.
// node tools/ailook/run.js                         screens, writing, names and code; report in ailook-report/
// node tools/ailook/run.js screens                 one part (screens | writing | names | code)
// node tools/ailook/run.js file notes.md a.js      any text or code file, such as a design note or a new script
// node tools/ailook/run.js --save "why"            record today's numbers as the new limit; the reason is kept with them
const fs=require("fs"),path=require("path"),R=path.join(__dirname,"..",".."),T=require("./text"),C=require("./code"),S=require("./rules"),probe=require("./probe");
const BASE=path.join(__dirname,"baseline.json"),ROLES=["citizen","legislator","governor","president"];
const pct=n=>Math.round(n*100);

async function screens(roles=ROLES,shots){const L=require("../qa/screens/lib"),out=[];
  await Promise.all(roles.map(async role=>{const s=await L.boot();try{await L.career(s.p,role);await L.adv(s.p,3);
    for(const t of await s.p.evaluate(()=>TABS.map(t=>t[0]))){
      await s.p.evaluate(t=>{QREP=null;PRO=null;HLP=0;MNU=0;msg="";MN.on=0;ADV=null;G.mm=[];if(G.en)G.en.seen=1;tab=t;render();const m=document.querySelector("main.view");if(m)m.scrollTop=0},t);await L.settle(s.p,200);
      const m=await s.p.evaluate("("+probe+")('main.view')");out.push({page:role+"/"+t,...S.judge(m.m,role+"/"+t),m:m.m,where:m.where});
      if(shots)await s.p.screenshot({path:path.join(shots,role+"-"+t+".png")})}
  }finally{await s.close()}}));
  return out.sort((a,b)=>b.score-a.score||(a.page<b.page?-1:1))}

function game(){const c=fs.readFileSync(path.join(R,"candidate-qa/campaign-depth-calibration.cjs"),"utf8");return new Function("require","process",c.slice(0,c.indexOf("const root="))+"\nreturn runtime;")(require,process)(path.join(R,"desktop-preview"))}
const start=(g,st,pt,sd)=>g(`render=()=>{};startFresh();newGame(${JSON.stringify({st,pt,sd,nm:"Avery Reed",start:"office",age:42})})`);

function writing(careers=8){const g=game(),B={letters:new Set(),news:new Set(),history:new Set()},st=["OH","GA","WI","AZ","PA","MI"];
  for(let sd=1;sd<=careers;sd++){start(g,st[sd%6],sd%2?"D":"R",sd);for(let i=0;i<10;i++){g('G.run="seat";tick(1);if(G.en)G.en.seen=1');
    const d=JSON.parse(g('JSON.stringify({letters:G.inbox||[],news:(G.news||[]).slice(-60),history:(G.al&&G.al.ev||[]).slice(-60)})'));
    for(const k in d)(function w(v){if(typeof v==="string"){if(v.split(" ").length>4)T.sentences(v).forEach(s=>B[k].add(s))}else if(v&&typeof v==="object")Object.values(v).forEach(w)})(d[k])}}
  return Object.entries(B).map(([k,v])=>{const a=[...v],r=T.repeats(a,600),h=T.scan(a.join("\n"));return{part:k,sentences:a.length,...r,habits:Object.fromEntries(Object.entries(h.hits).filter(x=>x[1].length).map(([k,v])=>[k,v.length+": "+[...new Set(v)].slice(0,5).join(" | ")])),habitCount:h.n}})}

// Share of members who have the same surname as another member. Real chambers, read 2027-01-01: 0% to 14% in 14 chambers; docs/research/ai-look.md.
function shared(names,last){const k=names.map(n=>n.trim().split(/\s+/)).map(w=>last?w[w.length-1]:w[0]),c={};k.forEach(x=>c[x]=(c[x]||0)+1);return{share:+(k.filter(x=>c[x]>1).length/k.length).toFixed(2),top:Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,4)}}
function names(){const g=game();start(g,"OH","D",21);return JSON.parse(g('JSON.stringify(["SH","SS","USH","USS"].map(c=>[c,members(c).map(x=>x.nm)]))')).map(([c,n])=>({chamber:{SH:"State house",SS:"State senate",USH:"U.S. House",USS:"U.S. Senate"}[c],n:n.length,last:shared(n,1),first:shared(n,0)}))}

function code(){const d=path.join(R,"desktop-preview/src");return fs.readdirSync(d).filter(f=>f.endsWith(".js")).map(f=>({file:f,...C.scanCode(fs.readFileSync(path.join(d,f),"utf8"))})).filter(x=>x.n).sort((a,b)=>b.n-a.n)}

// Only a real step backwards fails: a page that newly looks AI-made, more worn phrases, more repetition, more shared names.
const PHRASES=2; // one or two can be honest ("He serves as a deacon"): they are reported, and three or more new ones fail
function compare(r,b){const bad=[];if(r.screens)for(const p of r.screens){const o=b.screens[p.page]||0;if(p.score>o&&(p.score>=S.FLAG||p.score>=o+2))bad.push(`${p.page} went from ${o} to ${p.score} AI habits: ${p.hits.map(h=>S.SCREEN[h].say).join("; ")}`)}
  if(r.writing)for(const w of r.writing){const o=b.writing[w.part];if(!o)continue;if(w.habitCount>o.habitCount+PHRASES)bad.push(`${w.part}: worn phrases went from ${o.habitCount} to ${w.habitCount}. ${JSON.stringify(w.habits)}`);if(w.sameOpening>o.sameOpening+5)bad.push(`${w.part}: ${w.sameOpening}% of sentences share an opening (limit ${o.sameOpening+5}%)`);if(w.sameMold>o.sameMold+5)bad.push(`${w.part}: ${w.sameMold}% of sentences are the same line with names changed (limit ${o.sameMold+5}%)`)}
  if(r.names)for(const n of r.names){const o=b.names[n.chamber];const lim=Math.max(o+.05,.15);/* real chambers reach 14% */if(n.last.share>lim)bad.push(`${n.chamber}: ${pct(n.last.share)}% share a surname (limit ${pct(lim)}%)`)}return bad}

function report(r,bad){const o=["# What looks AI-made","","A habit is a reason to look again, not proof. How often each check is right: docs/research/ai-look.md.",""];
  if(bad)o.push(bad.length?"**Worse than the recorded limit:**\n- "+bad.join("\n- "):"Nothing is worse than the recorded limit.","");
  if(r.screens){o.push("## Screens","",`${r.screens.filter(p=>p.score>=S.FLAG).length} of ${r.screens.length} pages look AI-made (4 or more habits); ${r.screens.filter(p=>p.score===S.WATCH).length} have 3.`,"");
    for(const p of r.screens.filter(p=>p.score>=S.WATCH)){o.push(`### ${p.page}: ${p.score} (${p.verdict})`);for(const h of p.hits)o.push(`- ${S.SCREEN[h].say}${p.where[h]&&p.where[h][0]?": \""+p.where[h].filter(Boolean).slice(0,2).join("\", \"")+"\"":""}. ${S.SCREEN[h].fix}`);o.push("")}}
  if(r.writing){o.push("## Writing","","Same openings in human news headlines: 3%. Same line with names changed: 0%.","");for(const w of r.writing)o.push(`- **${w.part}** (${w.sentences} different sentences): ${w.sameOpening}% share an opening, ${w.sameMold}% are the same line with names changed. Most repeated: ${w.molds.slice(0,4).map(m=>`"${m[0]}" ×${m[1]}`).join("; ")||"none"}. Worn phrases: ${Object.entries(w.habits).map(([k,v])=>T.HABITS[k].say+" "+v).join("; ")||"none"}.`);o.push("")}
  if(r.names){o.push("## Names","","Members who share a surname with a colleague. Real chambers: 0% to 14%.","");for(const n of r.names)o.push(`- ${n.chamber}: ${pct(n.last.share)}% (${n.last.top.map(x=>x.join(" ×")).join(", ")}). First names most used: ${n.first.top.map(x=>x.join(" ×")).join(", ")}.`);o.push("")}
  if(r.code){o.push("## Code (report only; players never see it)","");for(const c of r.code.slice(0,12))o.push(`- ${c.file}: ${Object.entries(c.hits).filter(x=>x[1].length).map(([k,v])=>`${C.CODE[k].say} ×${v.length} ("${v[0].slice(0,70)}")`).join("; ")}`);o.push("")}
  return o.join("\n")}

const slim=r=>({screens:Object.fromEntries((r.screens||[]).filter(p=>p.score).map(p=>[p.page,p.score]).sort()),writing:Object.fromEntries((r.writing||[]).map(w=>[w.part,{habitCount:w.habitCount,sameOpening:w.sameOpening,sameMold:w.sameMold}])),names:Object.fromEntries((r.names||[]).map(n=>[n.chamber,n.last.share]))});
async function main(a){
  if(a[0]==="file"){for(const f of a.slice(1)){const t=fs.readFileSync(f,"utf8"),js=/\.(c?js|mjs|ts|py|css)$/.test(f),r=js?C.scanCode(t):T.scan(t),D=js?C.CODE:T.HABITS;console.log(`${f}: ${r.kinds} kinds of habit, ${r.n} in all`);for(const k in r.hits)if(r.hits[k].length)console.log(`  ${D[k].say} ×${r.hits[k].length}: ${[...new Set(r.hits[k])].slice(0,6).join(" | ")}`)}return 0}
  const save=a.indexOf("--save"),why=save>=0?a[save+1]:"";if(save>=0&&!(why&&why.length>10)){console.error('Say why the limit changes: --save "reason"');return 2}
  const P=["screens","writing","names","code"],want=P.filter(p=>a.includes(p)),on=p=>!want.length||want.includes(p),out=path.resolve(process.env.OUT||"ailook-report");fs.mkdirSync(out,{recursive:true});
  const r={};if(on("screens"))r.screens=await screens(ROLES,out);if(on("writing"))r.writing=writing();if(on("names"))r.names=names();if(on("code"))r.code=code();
  const old=fs.existsSync(BASE)?JSON.parse(fs.readFileSync(BASE,"utf8")):null;
  if(save>=0){const n=slim(r),b=old||{reasons:[]};for(const k of["screens","writing","names"])if(r[k])b[k]=n[k];b.reasons=[...(b.reasons||[]),new Date().toISOString().slice(0,10)+" "+why];fs.writeFileSync(BASE,JSON.stringify(b,null,1)+"\n")}
  const bad=old&&save<0?compare(r,old):null,md=report(r,bad);fs.writeFileSync(path.join(out,"REPORT.md"),md);fs.writeFileSync(path.join(out,"report.json"),JSON.stringify(r,null,1));console.log(md);return bad&&bad.length?1:0}
module.exports={screens,writing,names,code,compare,report,shared,BASE};
if(require.main===module)main(process.argv.slice(2)).then(c=>process.exit(c),e=>{console.error(e);process.exit(2)});
