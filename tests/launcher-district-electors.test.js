// playwright coverage of both the standard campaign page and the selectable map.
const {test,assert,path,chromium,start,open,go}=require("./launcher-stage-support.js");
test("presidential splits are readable on the polls page and the state map",async()=>{
 const lib=require("../tools/qa/screens/lib.js");
 const game=start(path.resolve(__dirname,"../desktop-preview"),{testPort:31127,desktop:true});
 await game.listen();
 const b=await chromium.launch({args:["--disable-gpu"]});
 try{
  const p=await open(b,game,"office",0,1138,613);
  await lib.career(p,"president");await lib.adv(p,5);
  await p.evaluate(()=>{G.mm=[];msg="";ST.elx=1;RKO.poll=true});
  await go(p,"Elections");
  await p.locator(".rk-districts summary").click({timeout:5000});
  const summary=await p.locator(".rk-districts").innerText();
  assert.match(summary,/ME-1 .*ME-2/);
  assert.match(summary,/NE-1 .*NE-2 .*NE-3/);
  await p.evaluate(()=>{ST.elx=3});
  for(const [width,height] of [[1138,613],[1440,900]]){
   await p.setViewportSize({width,height});await go(p,"Elections");
   for(const id of ["ME","NE"]){
    const tile=p.locator('.rk-tile[onclick*="'+id+'"]');
    const expected=await tile.locator("small").innerText({timeout:5000});
    assert.match(expected,id==="ME"?/^[0-4]\/4$/:/^[0-5]\/5$/);
    await tile.click({timeout:5000});
    const panel=p.locator(".rk-sp");
    assert.ok((await panel.innerText()).includes(expected+" electoral votes for you"));
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.ok(await tile.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
  }
 }finally{await b.close();game.server.close()}
});
