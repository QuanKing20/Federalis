"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const path = require("node:path"), {pathToFileURL} = require("node:url");
let pw;
try { pw = require("playwright"); } catch (error) {
  if (error.code !== "MODULE_NOT_FOUND") throw error;
}

test("a closed volunteer choice appears once in the file and once in the all-files timeline", {
  skip: pw ? false : "playwright is not installed", timeout: 120000
}, async () => {
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 1365, height: 868}});
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(15000);
    const url = pathToFileURL(path.resolve(__dirname, "../desktop-preview/index.html"));
    url.search = "?ch67s=B&ch52=on";
    await page.goto(url.href);
    const id = await page.evaluate(() => {
      startFresh();
      newGame({st:"OH",pt:"D",sd:29,se:"comp",nm:"Alex King",ix:-40,start:"organizer",pri:["edu"]});
      MN.on=0;G.intro=0;PRO=null;G.cap=4;oo().org=18;
      const team=crewS(),lead=crewMk("ris","fund");
      Object.assign(lead,{fat:3,sk:.7,rest:0,loy:.7});
      team.ld=[lead];team.riv=null;crewRival().str=8;
      const d={kd:"burn",i:lead.m.id,rid:team.riv.m.id};
      const s=sxMake("crw",G.home,{},d,crewWhy(d));
      d.tt=crewTitle(s);s.t=d.tt;sxAsk(s,0);
      tab="Stories";SXV=s.id;render();
      return s.id;
    });
    const card='.ch67-card[data-case-id="'+id+'"]';
    await page.locator(card+' button[onclick^="sxDo('+id+',\'rest\'"]').first().press("Enter");
    const result=await page.evaluate(id => {
      const s=G.sx.st.find(o=>o.id===id);
      return {res:G.inbox.find(o=>o.sid===id).res,log:s.log,actions:s.act.length};
    },id);
    assert.equal(result.actions,1);
    assert.ok(result.res);
    const one=async selector=>{
      const entry=page.locator(selector).filter({hasText:result.res});
      await entry.first().waitFor({state:"attached"});
      assert.equal(await entry.count(),1,selector);
      assert.match(await entry.first().getAttribute("class"),/\byou\b/);
    };
    await one(card+" .ch67-chron li");
    await one(".ch67-feed li");
    await page.evaluate(id=>{document.documentElement.dataset.ch67s="A";SXV=id;render()},id);
    await one(".ch67-pane .ch67-chron li");
    assert.deepEqual(await page.evaluate(id=>G.sx.st.find(o=>o.id===id).log,id),result.log);
    assert.deepEqual(errors,[]);
  } finally { await browser.close() }
});
