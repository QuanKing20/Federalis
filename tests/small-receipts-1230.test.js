"use strict";
// Found by playing ten quarters after a lost election, 2026-12-30.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
test("a group writes one letter at a time, and another group may still write", () => {
  const g = newGame("OH", "D", 5); g.run('render=function(){};G.inbox=[];ecnPost("Manufacturing","lab","lay",1,"Workers are laid off.");ecnPost("Hospitality","lab","lay",2,"Workers are laid off.")');
  assert.equal(g.run('G.inbox.filter(i=>i.k=="ecn").length'), 1); g.run('ecnPost("Construction","rea","lay",3,"Builders are laid off.")'); assert.equal(g.run('G.inbox.filter(i=>i.k=="ecn").length'), 2);
  g.run('inboxAct(G.inbox.find(i=>i.g=="lab").id,"ign");ecnPost("Hospitality","lab","lay",2,"Workers are laid off.")'); assert.equal(g.run('G.inbox.filter(i=>i.k=="ecn"&&i.g=="lab").length'), 2, "once answered, the group may write again");
});
test("a letter that only informs is not answered as if it were a debate", () => {
  const g = newGame("OH", "D", 5); g.run('render=function(){};G.inbox=[];for(const key of ["open2030","deb7"])post("camp",{key,sub:"info",t:"T",body:"B",opts:[{id:"ok",l:"Noted"}]});G.inbox.slice().forEach(i=>inboxAct(i.id,"ok"))');
  assert.equal(g.run('G.inbox.find(i=>i.key=="open2030").res'), "Noted."); assert.match(g.run('G.inbox.find(i=>i.key=="deb7").res'), /^Noted\. The exchange/);
});
test("staying out of a story is told as a choice, not as the button's name again", () => {
  const g = newGame("OH", "D", 5); g.run('render=function(){};G.off=-1;syncSeat();G.n.q=8;G.inbox=[];STY.spe.mk();');
  const r = g.run('(()=>{const s=G.sx.st.find(x=>x.k=="spe");for(let i=0;i<3&&!G.inbox.some(i=>i.sid==s.id||/Special election/.test(i.t));i++)tick(1);const it=G.inbox.find(i=>/Special election/.test(i.t)&&i.st=="open");if(!it)return"no card";inboxAct(it.id,"ign");return it.res})()');
  assert.equal(r, "You chose “Stay out of it.”");
});
test("a decision that came with the office leaves the desk on election night; one made out of office stays", () => {
  let n = 0; for (const seed of [71, 72, 73]) { const g = newGame("PA", "R", seed); g.run('render=function(){};setExec("pres",G.me,"defeated");G.me.tm=1;G.off=2;syncSeat();exStale();officeStaffing()');
    g.run('for(let i=0;i<12&&G.inbox.filter(i=>i.k=="sx"&&i.st=="open"&&!OUTK.includes((G.sx.st.find(s=>s.id==i.sid)||{}).k)).length<1;i++){if(G.en)enClose();G.mm=[];tick(1)}');
    if (g.run("G.off") !== 2) continue; const ids = JSON.parse(g.run('JSON.stringify(G.inbox.filter(i=>i.k=="sx"&&i.st=="open").map(i=>i.id))')); n += ids.length;
    g.run("G.off=-1;closeOfficeItems()"); assert.equal(g.run(`G.inbox.filter(i=>${JSON.stringify(ids)}.includes(i.id)&&i.st=="open"&&!OUTK.includes((G.sx.st.find(s=>s.id==i.sid)||{}).k)).length`), 0);
    assert.match(g.run(`G.inbox.find(i=>i.id==${ids[0]}).res`), /You left office before you answered/);
    g.run('STY.spe.mk();for(const s of sxOpen())if(s.k=="spe")sxAsk(s);closeOfficeItems()'); assert.equal(g.run('G.inbox.filter(i=>i.k=="sx"&&i.st=="open"&&/Special election/.test(i.t)).length'), 1, "a run for an open seat stays on the desk"); }
  assert.ok(n >= 2, "decisions were waiting: " + n);
});
test("the answer that sends a bill opens the drafting desk with it, for a President and a governor", () => {
  for (const [k, off, l] of [["pres", 2, "F"], ["gov", 1, "S"]]) { const g = newGame("PA", "R", 74); g.run(`render=function(){};setExec("${k}",G.me,"defeated");G.me.tm=1;G.off=${off};syncSeat();exStale();officeStaffing();tab="Office"`);
    g.run(`(()=>{const s=sxMake("pag",G.home,{},{k:"inf",l:"${l}",res:0},"You promised roads.",{});sxAsk(s)})()`); const id = g.run('(G.inbox.find(i=>i.k=="sx"&&i.st=="open"&&/Your agenda in/.test(i.t))||{}).id'); assert.ok(id, k + ": the card is on the desk");
    g.run(`inboxAct(${id},"bill")`); assert.equal(g.run("tab"), "Draft", k); assert.match(g.run("TXT"), /Increase infrastructure spending by 5%/); }
});
test("a choice that is gone, or a matter already settled, says so instead of doing nothing", () => {
  const g = newGame("PA", "R", 75); g.run('render=function(){};setExec("pres",G.me,"defeated");G.me.tm=1;G.off=2;syncSeat();exStale();officeStaffing();(()=>{const s=sxMake("pag",G.home,{},{k:"inf",l:"F",res:0},"You promised roads.",{});sxAsk(s)})()');
  g.run('globalThis.IT=G.inbox.find(i=>/Your agenda in/.test(i.t));globalThis.A0=STY.pag.ask;STY.pag.ask=s=>{const a=A0(s);a.opts=a.opts.filter(o=>o.id!="pub");return a};msg="";inboxAct(IT.id,"pub")');
  assert.match(g.run("msg"), /no longer open/); assert.equal(g.run("IT.st"), "open"); assert.equal(g.run('IT.opts.some(o=>o.id=="pub")'), false);
  g.run('STY.pag.ask=()=>null;inboxAct(IT.id,"meet")'); assert.equal(g.run("IT.st+IT.res"), "doneThis was settled before you answered.");
});
