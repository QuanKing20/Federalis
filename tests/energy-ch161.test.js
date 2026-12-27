"use strict";
// CH161 Energy report audit: consistent shares, truthful shortage/rate/pipeline labels,
// template jurisdiction and draft preservation, and a render that changes nothing.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const base = { st: "OH", pt: "D", sd: 5, nm: "Energy QA", start: "office", age: 35, se: "comp", pri: ["edu", "hlt"] };

function fresh(cfg, quarters = 0) {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame(${JSON.stringify(cfg)});G.intro=0;MN.on=0;G.inbox=[];globalThis.__qaText=h=>String(h).replace(/<[^>]+>/g," ").replace(/\\s+/g," ").trim()`);
  run("globalThis.text=globalThis.__qaText");
  for (let i = 0; i < quarters; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
  return run;
}
function text(html) { return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); }

test("CH161 generation shares allocate across all six sources and sum to 100 for every measured state", () => {
  const run = fresh(base, 1);
  const out = JSON.parse(run(`JSON.stringify((()=>{
    const bad=[],groups=[];
    for(const id in G.S){
      const s=G.S[id];if(!s.en||!(enGWh(s.en.g)>0))continue;
      const one=ENS.map(k=>enPct(s.en.g,[k]));
      const sum=one.reduce((a,b)=>a+b,0);
      if(sum!==100)bad.push([id,sum,one.join("/")]);
      const rn=enPct(s.en.g,["win","sol"]),alt=one[ENS.indexOf("win")]+one[ENS.indexOf("sol")];
      if(rn!==alt)bad.push([id,"group",rn,alt]);
      if(one.some(v=>!Number.isInteger(v)||v<0))bad.push([id,"value",one.join("/")]);
      groups.push(sum);
    }
    return {bad,tested:groups.length};
  })())`));
  assert.equal(out.tested, 50);
  assert.deepEqual(out.bad, []);
  const forced = JSON.parse(run(`JSON.stringify({
    third:enPct({coal:1,gas:1,nuc:1,win:0,sol:0,hyd:0},["coal","gas","nuc","win","sol","hyd"]),
    one:ENS.map(k=>enPct({coal:1,gas:1,nuc:1,win:0,sol:0,hyd:0},[k])),
    zero:enPct({},ENS),
    dirty:enPct({coal:-5,gas:NaN,nuc:0,win:Infinity,sol:"bad",hyd:null},ENS),
    zeroTotal:enPct({coal:0,gas:0,nuc:0,win:0,sol:0,hyd:0},["coal"])
  })`));
  assert.equal(forced.third, 100);
  assert.deepEqual(forced.one, [34, 33, 33, 0, 0, 0]);
  assert.equal(forced.zero, 0);
  assert.equal(forced.dirty, 0);
  assert.equal(forced.zeroTotal, 0);
});

test("CH161 zero generation has a truthful briefing and mix without an empty period or NaN", () => {
  const run = fresh(base, 1);
  const out = JSON.parse(run(`JSON.stringify((()=>{
    const s=G.S.OH,old=s.en,cp=JSON.parse(JSON.stringify(old));
    cp.g={coal:0,gas:0,nuc:0,win:0,sol:0,hyd:0};s.en=cp;
    const o={brief:enBrief(s),mix:enMixH(cp),why:enWhy(s),html:enMine(s,cp),pct:enPct(cp.g,ENS),gwh:enGWh(cp.g)};
    s.en=old;return o;
  })())`));
  assert.equal(out.gwh, 0);
  assert.equal(out.pct, 0);
  assert.match(out.brief, /Ohio generates 0 TWh a year\. Households pay /);
  assert.doesNotMatch(out.brief, /\. \./);
  assert.doesNotMatch(out.brief, /NaN|undefined|Infinity/);
  assert.match(out.mix, /No electricity generation is recorded/);
  assert.doesNotMatch(out.html, /NaN|undefined|Infinity/);
});

test("CH161 imports, unserved demand and a negative reserve margin are reported in the brief, why and KPI", () => {
  const run = fresh(base, 1);
  const out = JSON.parse(run(`JSON.stringify((()=>{
    const s=G.S.OH,old=s.en,cp=JSON.parse(JSON.stringify(old));
    cp.imp=2.4;cp.ue=.031;cp.rm=-.05;s.en=cp;
    const o={brief:enBrief(s),why:enWhy(s),html:enMine(s,cp),line0:enBrief(s).split("\\n")[0]};s.en=old;return o;
  })())`));
  assert.match(out.brief, /Spare peak capacity is -5%: the grid is short of capacity at peak/);
  assert.match(out.brief, /Imports supplied 2\.4 TWh to help cover demand; unserved demand was 3\.1% of the total\./);
  assert.match(out.why, /2\.4 TWh was imported at peak prices/);
  assert.match(out.why, /3\.1% of demand went unserved/);
  assert.match(text(out.html), /Spare capacity -5% at the summer peak · 3\.1% unserved · imports 2\.4 TWh/);
  const sentences = out.line0.split(/\. /).filter(Boolean);
  assert.ok(sentences.length >= 4);
  for (const s of sentences) assert.match(s, /^[A-Z0-9]/);
  assert.doesNotMatch(out.html, /NaN|undefined|Infinity/);
});

test("CH161 pending rate cases show a countdown and decided cases show the approved share and outcome", () => {
  const run = fresh(base, 1);
  const out = JSON.parse(run(`JSON.stringify((()=>{
    const s=G.S.OH,E=s.en,res={};
    E.rc={ask:.3,q:G.n.q,a:null,hold:0};
    res.pendingCard=text(enMine(s,E));
    res.pendingBrief=enBrief(s);
    E.rc.q=G.n.q-1;res.next=enBrief(s);
    E.rc.q=G.n.q-2;res.now=enBrief(s);
    E.rc.hold=1;res.hold=enBrief(s);
    E.rc.hold=0;E.rc.q=G.n.q;E.rc.a=.6;enRateDecide(s,.6,false);
    res.decidedCard=text(enMine(s,E));
    res.decidedBrief=enBrief(s);
    res.rl=JSON.stringify(E.rl);
    E.rc={ask:.2,q:G.n.q,a:null,hold:0};
    res.both=text(enRateCardH(E));
    E.rc=null;E.rl=[{q:null,ask:0,got:null},{ask:.2,got:.1}];
    res.oldCard=text(enRateCardH(E));
    res.oldBrief=enBrief(s);
    return res;
  })())`));
  assert.match(out.pendingCard, /Pending rate case asked \+0\.30¢ · the commission is due to decide within two quarters/);
  assert.match(out.pendingBrief, /the commission is due to decide within two quarters\./);
  assert.match(out.next, /due to decide next quarter/);
  assert.match(out.now, /due to decide this quarter/);
  assert.match(out.hold, /put the case on hold/);
  assert.match(out.decidedCard, /Q2 2027 asked \+0\.30¢ → approved 60% · granted \+0\.18¢/);
  assert.match(out.decidedBrief, /approved 60% of the 0\.30¢ request, granting \+0\.18¢ per kWh/);
  assert.match(out.both, /Pending rate case/);
  assert.match(out.both, /approved 60%/);
  assert.doesNotMatch(out.oldCard, /NaN|undefined|Infinity/);
  assert.doesNotMatch(out.oldBrief, /NaN|undefined|Infinity/);
  assert.match(out.oldCard, /approved 50% · granted \+0\.10¢/);
  assert.ok(JSON.parse(out.rl).length === 1);
});

test("CH161 template eligibility follows the real drafting jurisdiction and cancel never replaces a draft", () => {
  const run = fresh(base, 1);
  const out = JSON.parse(run(`JSON.stringify((()=>{
    const s=G.S.OH,res={};
    res.state={opts:introOpts(),ch:enDraftCh(),law:text(enLawH(s)),blocked:[0,3,4,7].map(i=>enTemplateBlock(i))};
    TXT="Do not lose me";TTL="My draft";DFID=0;DR={sig:"x"};window.confirm=()=>false;eDraft(0);
    res.cancel={TXT,TTL,DFID,DR:!!DR,tab,ICH};
    window.confirm=()=>{throw Error("no prompt")};eDraft(0);
    res.throwCancel={TXT,TTL,DFID,DR:!!DR,tab,ICH};
    window.confirm=()=>true;eDraft(0);
    res.accept={TTL,TXT,DFID,DR:!!DR,tab,ICH};
    G.off=4;syncSeat();ICH="USH";
    res.fed={opts:introOpts(),ch:enDraftCh(),blocked:[0,3,4,6,7].map(i=>enTemplateBlock(i)),tpl4:enTpl(G.S.OH)[4][2],law:text(enLawH(G.S.OH))};
    TXT="Keep me";TTL="Saved draft";DR={sig:"y"};window.confirm=()=>true;eDraft(3);
    res.blocked={TXT,TTL,DR:!!DR,tab,ICH};
    ICH="USH";G.off=0;syncSeat();
    res.dominate={opts:introOpts(),ch:enDraftCh(),ICH};
    return res;
  })())`));
  assert.deepEqual(out.state.opts, ["SH"]);
  assert.equal(out.state.ch, "SH");
  assert.deepEqual(out.state.blocked, ["", "", "", ""]);
  assert.match(out.state.law, /State drafting jurisdiction · filing in State House available\. 8 of 8 available to file in State House/);
  assert.deepEqual(out.cancel, { TXT: "Do not lose me", TTL: "My draft", DFID: 0, DR: true, tab: "Office", ICH: "" });
  assert.deepEqual(out.throwCancel, out.cancel);
  assert.equal(out.accept.TTL, "Clean Energy Standard Act");
  assert.match(out.accept.TXT, /^Require \d+ percent clean electricity by \d{4}\.$/);
  assert.equal(out.accept.tab, "Draft");
  assert.equal(out.accept.ICH, "SH");
  assert.equal(out.accept.DFID, 0);
  assert.equal(out.accept.DR, false);
  assert.deepEqual(out.fed.opts, ["USH"]);
  assert.equal(out.fed.ch, "USH");
  assert.deepEqual(out.fed.blocked, ["", "State authority only", "", "", "State authority only"]);
  assert.equal(out.fed.tpl4, "Streamline permitting for nuclear projects by 35 percent.");
  assert.match(out.fed.law, /Federal drafting jurisdiction · filing in U\.S\. House available\. 6 of 8 available to file in U\.S\. House/);
  assert.deepEqual(out.blocked, { TXT: "Keep me", TTL: "Saved draft", DR: true, tab: "Draft", ICH: "USH" });
  assert.equal(out.dominate.ch, "SH");
  assert.equal(out.dominate.ICH, "USH");
});

test("CH161 a citizen keeps a chosen federal practice jurisdiction through templates and cannot lose the draft or file", () => {
  const run = fresh({ ...base, start: "citizen" }, 1);
  const out = JSON.parse(run(`JSON.stringify((()=>{
    const s=G.S.OH,res={};ICH="USH";
    res.cit={opts:introOpts(),ch:enDraftCh(),blocked3:enTemplateBlock(3),blocked4:enTemplateBlock(4),tpl4:enTpl(s)[4][2],law:text(enLawH(s)),tpl0:enTpl(s)[0][2]};
    TXT="practice";window.confirm=()=>false;eDraft(0);
    res.cancel={TXT,TTL,tab,ICH};
    TXT=DFTXT;TTL="";DR=null;window.confirm=()=>true;eDraft(0);
    res.accept={TTL,TXT,tab,ICH};
    TXT="still here";TTL="practice";DR={sig:"z"};eDraft(3);
    res.blocked={TXT,TTL,DR:!!DR,tab,ICH};
    return res;
  })())`));
  assert.deepEqual(out.cit.opts, []);
  assert.equal(out.cit.ch, "USH");
  assert.equal(out.cit.blocked3, "State authority only");
  assert.equal(out.cit.blocked4, "");
  assert.equal(out.cit.tpl4, "Streamline permitting for nuclear projects by 35 percent.");
  assert.match(out.cit.law, /Federal drafting jurisdiction · practice only; no filing authority\./);
  assert.match(out.cit.law, /6 of 8 open as practice drafts; nothing can be filed without a lawmaking office/);
  assert.match(out.cit.tpl0, /^Require \d+ percent clean electricity by \d{4}\.$/);
  assert.deepEqual(out.cancel, { TXT: "practice", TTL: "", tab: "Office", ICH: "USH" });
  assert.equal(out.accept.TTL, "Clean Energy Standard Act");
  assert.match(out.accept.TXT, /^Require \d+ percent clean electricity by \d{4}\.$/);
  assert.equal(out.accept.tab, "Draft");
  assert.equal(out.accept.ICH, "USH");
  assert.deepEqual(out.blocked, { TXT: "still here", TTL: "practice", DR: true, tab: "Draft", ICH: "USH" });
});

test("CH161 pipeline totals include court delay and stalled construction is labeled without a forced year", () => {
  const run = fresh(base, 1);
  const out = JSON.parse(run(`JSON.stringify((()=>{
    const s=G.S.OH,E=s.en,p=E.pj[0],res={};
    p.lit=4;
    const before=JSON.stringify(E);
    res.courtHtml=en107Pipe(E,s);
    res.pure=JSON.stringify(E)===before;
    res.court=text(res.courtHtml);
    res.courtScale=/Now (.+?) remaining/.exec(res.court)?.[1];
    res.legacyPermit=text(enLegacyPipeH([p],s,E));
    res.courtWidth=/class="delay" style="width:([^%]+)%"/.exec(res.courtHtml)?.[1];
    p.st="build";p.lit=0;p.tb=6;p.own="util";E.cr=.3;
    res.stalledHtml=en107Pipe(E,s);
    res.stalled=text(res.stalledHtml);
    p.own="pub";s.res=0;p.cost=100;
    res.publicStalled=text(en107Pipe(E,s));
    p.own="util";p.tb=1;p.tb0=1;
    res.legacyBuild=text(enLegacyPipeH([p],s,E));
    E.pj=[];
    res.empty=en107Pipe(E,s);res.legacyEmpty=enLegacyPipeH([],s,E);
    return res;
  })())`));
  assert.equal(out.courtScale, "17 quarters");
  assert.match(out.court, /Permitting · 3 quarters permit time left · 4 quarters court delay · 10 quarters construction after approval/);
  assert.ok(Math.abs(parseFloat(out.courtWidth) - (4 / 17 * 100)) < 1e-6);
  assert.equal(out.pure, true);
  assert.match(out.legacyPermit, /In permitting: about 3 quarters left; 1 year in court \(environmental lawsuit\); about 2\.5 years construction after approval/);
  assert.match(out.stalled, /Construction stalled · 6 quarters construction left · utility lacks financing to continue/);
  assert.match(out.stalledHtml, /c107-project is-stalled/);
  assert.match(out.publicStalled, /Construction stalled · 6 quarters construction left · state reserve is too thin/);
  assert.match(out.legacyBuild, /Construction stalled: about 1 quarter to go/);
  assert.equal(out.empty, '<p class="m">Nothing is permitted or under construction.</p>');
  assert.equal(out.legacyEmpty, '<p class="m">Nothing is permitted or under construction.</p>');
});

test("CH161 the real Energy report route renders every subview without mutations, random draws or bad labels", () => {
  const a = fresh(base, 3), b = fresh(base, 3);
  const before = a("JSON.stringify(G)");
  const out = JSON.parse(a(`JSON.stringify((()=>{
    const res={};
    for(const sub of ["st","map","law"]){
      ENSUB=sub;const h=vEnergy();
      res[sub]={bad:/NaN|undefined|Infinity/.test(h),len:h.length};
    }
    document.documentElement.dataset.ch107="1";ENSUB="map";const h=vEnergy();
    res.ch107={bad:/NaN|undefined|Infinity/.test(h),desk:/c107-map/.test(h),pipe:/c107-record/.test(h)};
    delete document.documentElement.dataset.ch107;
    return res;
  })())`));
  assert.equal(a("JSON.stringify(G)"), before);
  assert.equal(a("rnd()"), b("rnd()"));
  for (const sub of ["st", "map", "law"]) {
    assert.equal(out[sub].bad, false, sub);
    assert.ok(out[sub].len > 2000, sub);
  }
  assert.equal(out.ch107.bad, false);
  assert.equal(out.ch107.desk, true);
  assert.equal(out.ch107.pipe, true);
  const allBriefs = JSON.parse(a(`JSON.stringify(Object.keys(G.S).map(id=>{const h=enBrief(G.S[id]);return [id,/NaN|undefined|Infinity/.test(h),/\\. \\./.test(h)]}))`));
  for (const [id, bad, dot] of allBriefs) { assert.equal(bad, false, id); assert.equal(dot, false, id); }
});
