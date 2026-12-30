"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { openLauncher } = require("./helpers/launcher");
let chromium;
try { ({ chromium } = require("playwright")); } catch {}
const run = (name, work) => test(name, { skip: !chromium && "Playwright is not installed", timeout: 110000 }, async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } });
    const faults = [];
    p.on("pageerror", e => faults.push(e.message));
    const open = async (query = "") => {
      await p.goto(g.url + query);
      await p.waitForFunction(() => typeof newGame === "function" && typeof MN === "object");
      return p.evaluate(() => ST.lg);
    };
    await work(p, open);
    assert.deepEqual(faults, []);
  } finally { await b.close(); await g.close(); }
});
run("Office keeps a readable identity column beside the portrait at desktop zoom", async (p, open) => {
  await open();
  await p.evaluate(() => {
    startFresh();
    newGame({ st:"OH", pt:"D", sd:338, nm:"Jordan Ellis", start:"office", age:44, se:"comp" });
    G.intro = 0; MN.on = 0;
    G.apH = [45,44];
    const peers = members("SH").filter(m => !m.P);
    peers[0].rel = 100; peers[0].nm = "Alexandra Fitzgerald";
    peers[1].rel = -100; peers[1].nm = "John Williamson"; tab = "Office"; render();
  });
  for (const [width,height,name] of [[640,360,"Jordan Ellis"],[700,500,"Alexandria Fitzgerald-Santos"],[840,800,"Dana Whitfield"],[1440,900,"Jordan Ellis"]]) {
    await p.setViewportSize({width,height});
    const m = await p.evaluate(async name => {
      G.me.nm = name; render(); await document.fonts.ready;
      const header = document.querySelector(".dk-hero"), title = header.querySelector(".dk-id-t h2");
      const t = title.getBoundingClientRect(), face = header.querySelector(".dk-face").getBoundingClientRect();
      const stats = header.querySelector(".office-head-figs").getBoundingClientRect();
      return { text:title.textContent, w:t.width, lines:t.height/parseFloat(getComputedStyle(title).lineHeight),
        overflow:header.scrollWidth-header.clientWidth, overlap:face.right>t.left+1 || (stats.top<t.bottom-1 && stats.left<t.right-1) };
    },name);
    assert.ok(m.text.includes(name) && m.w >= 155 && m.lines <= (name.length>20?3:1.1), JSON.stringify(m));
    assert.ok(m.overflow<=1 && !m.overlap, JSON.stringify(m));
  }
});
run("Chamber layout set in Settings survives reopening and explicit design URLs stay temporary", async (p, open) => {
  await p.setViewportSize({width:1280,height:720});
  assert.equal(await open(),3);
  for (const n of [0,1,2,4,3]) {
    await p.getByRole("button",{name:/Settings/i}).first().click();
    await p.locator("details.set-adv > summary").click();
    await p.locator("#leg-layout").selectOption(String(n));
    assert.equal(await p.evaluate(()=>ST.lg),n);
    assert.equal(await open(),n,"reopen preserves the choice");
    assert.equal(await open("?leg=M2"),2);
    assert.equal(await open("?leg=B"),4);
    // The desktop launcher's query allowlist strips unsupported aliases.
    assert.equal(await open("?legislature=B"),n);
    assert.equal(await open("?look=original"),0);
    assert.equal(await open(),n);
  }
  await p.evaluate(()=>comparisonStorage.setItem("chamberPreference","__proto__"));
  assert.equal(await open(),3);
});

run("the federal bench compares every judge at desktop zoom, including the open background", async (p, open) => {
  await open();
  await p.evaluate(() => {
    MN.on=0;startFresh();
    newGame({st:"OH",pt:"D",sd:5,ix:-40,se:"comp",nm:"Dana Whitfield",age:36,bg:"teacher",pri:["edu","hlt"],start:"office"});
    G.intro=0;tab="Courts";render();
  });
  await p.getByRole("button",{name:"Federal courts",exact:true}).click();
  const cards=p.locator(".judicial-bench .jus");
  // Verify the full day-one bench first. Exercise the shortage fallback separately
  // by withholding one associate justice's image for a single render.
  for(const missing of [false,true]){
    if(missing){
      await p.setViewportSize({width:640,height:360});
      await p.evaluate(()=>{
        const face=castFaceOf,id=benchOf("F")[1].id;
        try{castFaceOf=person=>person===id?null:face(person);render()}finally{castFaceOf=face}
      });
    }
    assert.equal(await cards.count(),9);
    assert.equal(await cards.locator(".bench-method").count(),missing?1:0);
    assert.equal(await cards.locator(".pf img").count(),missing?8:9);
    await cards.locator(".pf img").evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
    assert.equal(await cards.locator(".pf-plate").count(),0);
    assert.equal(await p.locator(".jus:has(.jus-chief) .pf img").count(),1);
    await cards.first().locator("summary").focus();
    await p.keyboard.press("Enter");
    for (const [width,height] of [[640,360],[720,450],[960,540],[1280,720],[1440,900]]) {
      await p.setViewportSize({width,height});
      const bad=await p.evaluate(async () => {
        await document.fonts.ready;
        return [...document.querySelectorAll(".judicial-bench .bench,.bench-method,.jus,.jus-more[open]>small")].filter(el=>
          el.scrollWidth>el.clientWidth+1 && !el.classList.contains("jus") ||
          el.classList.contains("bench-method") && el.scrollHeight>el.clientHeight+1 ||
          el.getBoundingClientRect().right>innerWidth+1
        ).map(el=>el.className);
      });
      assert.deepEqual(bad,[],"width "+width);
      assert.equal(await p.locator(".jus-more[open]").count(),1);
    }
  }
});
