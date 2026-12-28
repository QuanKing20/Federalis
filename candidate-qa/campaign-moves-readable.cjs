"use strict";
// Descriptions of campaign moves keep a readable width beside long price buttons, and nothing runs off the panel, at three window sizes.
// Start the game first: cd desktop-preview && node tools/runtime-profile/desktop.cjs --no-open --foreground. Then: node candidate-qa/campaign-moves-readable.cjs [url]
const {chromium}=require("playwright"),url=process.argv[2]||"http://127.0.0.1:47725/";
(async()=>{const b=await chromium.launch(),page=await b.newPage();let bad=0,n=0;try{await page.goto(url);await page.waitForFunction(()=>typeof newGame==="function");await page.waitForTimeout(2500);
for(const k of["seat","pres"]){await page.setViewportSize({width:1440,height:900});await page.evaluate(k=>{startFresh();newGame(k==="pres"?{st:"OH",pt:"R",sd:78,nm:"Gordon Hale",age:52,start:"office",se:"safe"}:{st:"GA",pt:"R",sd:8,nm:"Grace Lowell",age:45,start:"office",se:"comp"});
  if(k==="pres"){G.yrs=8;setExec("gov",G.me,"won");G.off=1;G.run="gov";campTick();cdAsk("pres");cdFile("pres")}for(let i=0;i<(k==="pres"?1:6);i++){G.inbox=[];tick(1)}G.cash=900;if(G.en)G.en.seen=1;G.intro=0;render()},k);
 await page.waitForTimeout(500);await page.locator("button:visible,a:visible").filter({hasText:/^\s*Elections/}).first().click();
 for(const[name,w,h]of[["1280x720",1280,720],["1440x900",1440,900],["1440x900 at 150%",960,600]]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(500);
  const r=await page.evaluate(()=>{const L=[...document.querySelectorAll(".rk-mv")].filter(e=>e.offsetParent);return{n:L.length,min:Math.round(Math.min(...L.map(e=>e.firstElementChild.getBoundingClientRect().width))),off:L.filter(e=>{const p=e.getBoundingClientRect();return[...e.querySelectorAll("button,small")].some(x=>{const q=x.getBoundingClientRect();return q.right>p.right+1||q.left<p.left-1})}).length}});
  n++;const ok=r.n>=8&&r.min>=240&&r.off===0;if(!ok)bad++;console.log(ok?"PASS":"FAIL",k,name+": narrowest description "+r.min+"px of "+r.n+" moves, "+r.off+" off the panel")}}}finally{await b.close()}
console.log(n-bad+"/"+n+" passed");process.exit(bad?1:0)})();
