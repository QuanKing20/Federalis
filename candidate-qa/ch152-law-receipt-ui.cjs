"use strict";
const assert=require("node:assert/strict"),{runtime}=require("./long-career-continuity.cjs");
const g=runtime(process.argv[2]||"desktop-preview");let ok=0;
function check(label,f){f();console.log("PASS "+label);ok++}
const notes=[
 [{p:{t:"tax"},rt:{taxDelta:-1.25}},"down 1.25 percentage points"],
 [{p:{t:"prison"},rt:{bedDelta:-1234}},"down 1,234 beds"],
 [{p:{t:"defense"},rt:{boundedRatio:1.125}},"up 12.5%"],
 [{p:{t:"mw"},rt:{boundedDelta:0}},"none"],
 [{p:{t:"sp"},rt:{boundedDelta:2.5}},"up $2.50 per resident"],
 [{p:{t:"reg"},rt:{boundedDelta:1.5}},"up 1.5 regulation points"],
 [{p:{t:"tariff"},rt:{boundedDelta:-2.5}},"down 2.5 percentage points"],
 [{p:{t:"immig"},rt:{boundedDelta:10}},"up 10 percentage points"],
 [{p:{t:"mw"},rt:{}},""],
 [{p:{t:"defense"},rt:{boundedRatio:"1.1"}},""],
 [{p:{t:"unknown"},rt:{boundedDelta:1}},""]
];
for(const [it,n] of notes)check(it.p.t+" note "+n,()=>{const r=g("lawRecordBoundedNote("+JSON.stringify(it)+")");if(n)assert.equal(r,"Latest change: "+n+", held to the most one provision can move this at once.");else assert.equal(r,"")});
check("absolute target wording differs from bounds wording",()=>{assert.equal(g('lawRecordBoundedNote({p:{t:"tax"},rt:{absoluteDelta:1.25}})'),"Latest change: up 1.25 percentage points, measured against the rate in force at the time.")});
g('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:43,nm:"Receipt QA",start:"office"});G.intro=0;MN.on=0;const receiptState=G.S[G.home];receiptState.mw=20;const receiptLine="raise minimum wage by $10";const receiptEnact=(text)=>{const r=parse(text,receiptState,false);if(r.bad.length||r.P.length!==1)throw Error(JSON.stringify(r.bad));return enact(receiptState,{t:text,p:r.P,dl:r.dl},text,G.n.q)};const clippedLaw=receiptEnact(receiptLine+" for 2 quarters starting in 1 quarter"),normalLaw=receiptEnact(receiptLine);G.n.q=1;sched(receiptState,1)');
function card(html,id){const p=html.indexOf('data-law-id="'+id+'"');assert.ok(p>=0);const n=html.indexOf('data-law-id="',p+14);return html.slice(p,n<0?undefined:n)}
check("real Lawbook distinguishes clipped and normal wage law",()=>{const h=g("vLaws()");assert.match(card(h,g("clippedLaw.id")),/Latest change: none/);assert.doesNotMatch(card(h,g("normalLaw.id")),/law-record-applied/);assert.match(card(h,g("clippedLaw.id")),/No other outcomes recorded/)});
check("lawbook receipt rendering preserves save and RNG",()=>{const before=g("saveText()"),r=g("R");g("vLaws()");assert.equal(g("saveText()"),before);assert.equal(g("R"),r)});
check("expired law retains last applied receipt and honest status",()=>{g("G.n.q=3;sched(receiptState,3)");const h=card(g("vLaws()"),g("clippedLaw.id"));assert.match(h,/Latest change: none/);assert.match(h,/Scheduled end/);assert.equal(g("receiptState.mw"),30)});
console.log(ok+"/"+ok);
