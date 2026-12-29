"use strict";
const { chromium } = require("playwright");
const path = require("node:path"), assert = require("node:assert/strict");
const root = path.resolve(process.argv[2] || "desktop-preview");
const { start } = require(path.join(root, "tools/runtime-profile/launch.cjs"));

async function exercise(p,url,width) {
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.setDefaultTimeout(8000);
  await p.goto(url);
  await p.waitForFunction(() => SB.ready && !SB.busy && !SB.pending);
  const ev = code => p.evaluate(code);
  const check = async code => assert.equal(await ev(code), true, code);
  const drive = k => p.locator('[data-drive="'+k+'"]').click();
  const state = async (...expected) => assert.deepEqual((await ev('[petHave("seat"),G.cash,G.cap,oo().org,legal("seat").ok]')).slice(0,expected.length),expected);
  await ev("newGame({st:'OH',sd:1219,pt:'D',nm:'Test',start:'citizen'});G.intro=0;grOpenDrive()");
  if(width===1280) await ev("stSet('sc',150,true);stSet('ts',140,true);render()");
  await state(0,1,4,0,false);
  assert.match(await p.locator(".rk-open").first().innerText(), /not yet/i);
  assert.match(await p.locator(".fd-plan").innerText(), /Finish this quarter for \$1,000 in 4 slots.*Petition rally/);
  await check('[...document.querySelectorAll("#petition,#petition *")].every(e=>e.scrollWidth<=e.clientWidth+2||!e.clientWidth)');
  await ev("window.initial=saveText()");
  await check("grPetitionH();grPetitionH();saveText()===initial");
  await check("G.n.q=4;filingLeft()===0 && grPetitionH().includes('Last quarter')");
  await check("loadText(initial)");
  await ev("grOpenDrive()");
  for(let i=0;i<4;i++)await drive("walk");
  await state(94,1,0);
  await check('!legal("seat").ok');
  await ev("grPetition('rally')");
  await state(94,1,0);
  await check("loadText(initial)");
  await ev("grOpenDrive()");
  await drive("rally");
  await state(30,0,3,1,false);
  await ev("grPetition('rally')");
  await state(30,0,3,1,false);
  await check("loadText(saveText())");
  await ev("grOpenDrive()");
  for(let i=0;i<3;i++)await drive("walk");
  await state(102,0,0);
  await check('legal("seat").ok');
  assert.match(await p.locator(".rk-open").first().innerText(), /open/i);
  for(const cmd of ["cdAsk","cdFile"])await p.locator('button[onclick="'+cmd+'(\'seat\')"]').click();
  await check('G.run==="seat" && !!G.camp.fl && G.camp.how==="petition" && !!inRace(G.camp)');
  await check('loadText(saveText()) && G.camp.how==="petition" && !!inRace(G.camp)');
  await check("loadText(initial)");
  await ev("G.cash=6;oo().org=5;grOpenDrive()");
  await drive("vol");
  await state(16,6,3);
  await drive("firm");
  await state(76,0,3);
  await ev("newGame({st:'FL',pt:'D',start:'citizen',sd:13});G.intro=0;grOpenDrive()");
  assert.equal(await p.locator("#petition").count(),0);
  await check('(()=>{const old=saveText();grPetition("rally");return old===saveText()})()');
  const citizen = independent => ev("newGame({st:'OH',sd:1219,pt:'D',"+(independent?"aff:'I',":"")+"nm:'Jordan Reed',start:'citizen'});G.intro=0;tab='Elections';grPetition('rally');for(let i=0;i<3;i++)grPetition('walk');setRun('seat');G.cap=4;G.cash=120;render()");
  await citizen(false);
  await ev("window.filed=saveText()");
  const reset = ()=>check("loadText(filed)");
  const snap = ()=>ev("(()=>{const s=cs(G.camp,G.me);return [s.gnd,s.pr.u,s.pr.s,s.pr.r,G.cap,G.cash,s.nid]})()");
  for(const layout of [1,2,3]){
    await reset();
    await ev("tab='Elections';stSet('elx',"+layout+");render()");
    const box=p.locator(".trail-map");
    await box.waitFor();
    await box.scrollIntoViewIfNeeded();
    if(layout===1){
      assert.equal(await p.locator(".pc-arc circle").count(),100);
      await check('[...document.querySelectorAll(".pc-match,.pc-match *")].every(e=>!e.clientWidth||e.scrollWidth<=e.clientWidth+2)');
      if(width===1280)await check('document.querySelector(".pc-arc svg").getBoundingClientRect().bottom<=document.querySelector(".pc-arc small").getBoundingClientRect().top');
    }
    await box.locator(".pc-team").first().click();
    await check("G.cash===114 && G.cap===3 && cs(G.camp,G.me).pr.u===.25 && cs(G.camp,G.me).sp===6");
    await check("precinctTeam('u');G.cash===114 && G.cap===3");
    await check("loadText(saveText()) && cs(G.camp,G.me).precinctUntil.u===2");
    await reset();
    await ev("render()");
    assert.ok(await box.evaluate(e=>[e,...e.querySelectorAll("*")].every(x=>!x.clientWidth||x.scrollWidth<=x.clientWidth+2)));
    const old=await snap();
    await box.locator('button[onclick^="trailShift"]').first().click();
    const a=await snap();
    assert.ok(Math.abs(a[0]-old[0]-6)<.001 && Math.abs(a[1]-.3)<.001);
    assert.deepEqual(a.slice(2),[.1,.1,3,120,old[6]]);
    await check("loadText(saveText())");
    assert.deepEqual(await snap(),a);
    await ev("render()");
    await box.locator('button[onclick^="appear"]').nth(1).click();
    const after=await snap();
    assert.equal(after[2],.5);
    assert.equal(after[4],2);
    await ev("G.cap=0;render()");
    assert.equal(await box.locator("button:disabled").count(),9);
    const prev=await snap();
    await ev("trailShift('r');trailShift('bad')");
    assert.deepEqual(await snap(),prev);
  }
  await check("G.camp.hop.D=[G.me];render();!mainOpp(G.camp)");
  await check("(()=>{const saved=saveText();adBuy('att',0);return saveText()===saved})()");
  await reset();
  await check("adBuy('att',0);G.cash===109 && cs(G.camp,G.me).sp===11");
  await reset();
  await check("G.cash=0;precinctTeam('u');G.cash===0 && G.cap===4");
  await check("G.cash=120;G.camp.debated=1;prepDebate();G.cap===4 && cs(G.camp,G.me).prep===0");
  if(width===1440){
    await reset();
    await check("G.n.q=7;precinctTeam('r');G.cash===120 && G.cap===4");
    await citizen(true);
    await check("prepDebate();G.camp.ind===G.me && G.cap===4 && cs(G.camp,G.me).prep===0");
    await check("(()=>{const before=shareOf(G.camp,{poll:1}).V.I;precinctTeam('s');return shareOf(G.camp,{poll:1}).V.I>before})()");
    await reset();
    await check("precinctTeam('u');tick(1);Math.abs(cs(G.camp,G.me).pr.u-.2125)<.00001");
    await check("loadText(saveText())");
    await check("tick(1);Math.abs(cs(G.camp,G.me).pr.u-.180625)<.00001 && !cs(G.camp,G.me).precinctUntil");
    await check("tick(1);Math.abs(cs(G.camp,G.me).pr.u-.108375)<.00001");
  }
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
  try {
    for(const rollback of [false,true]){
      const game=start(root,{desktop:true,testPort:47893,ui:!rollback,worker:!rollback});
      await game.listen();
      try {
        for(const [width,height] of [[1440,900],[1280,720],[1920,1080]]){
          const p=await browser.newPage({viewport:{width,height}});
          try { await exercise(p,game.url,width); console.log("PASS",width,{rollback}); }
          finally { await p.close(); }
        }
      } finally { await new Promise(r=>game.server.close(r)); }
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
