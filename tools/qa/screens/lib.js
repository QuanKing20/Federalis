const path=require("path"),fs=require("fs");const R=path.join(__dirname,"..","..","..");
const {chromium}=require("playwright");const {openLauncher}=require(R+"/tests/helpers/launcher");
exports.R=R;
exports.boot=async(w=1440,h=900,o={})=>{const g=await openLauncher(),b=await chromium.launch(),ctx=await b.newContext({viewport:{width:w,height:h},...o}),p=await ctx.newPage(),errs=[];
 p.on("pageerror",e=>errs.push("pageerror "+String(e.message).slice(0,200)));p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url())});
 await p.goto(g.url);await p.waitForTimeout(1800);return{g,b,ctx,p,errs,close:async()=>{await b.close();g.close()}}};
exports.settle=async(p,ms=450)=>{await p.waitForTimeout(ms);await p.evaluate(async()=>{document.querySelectorAll("img[loading=lazy]").forEach(i=>i.loading="eager");await document.fonts.ready;await Promise.race([Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>0))),new Promise(r=>setTimeout(r,2500))])});await p.waitForTimeout(120)};
// role careers; governor/president are placed in office by script
exports.career=(p,role)=>p.evaluate(role=>{MN.on=0;startFresh();
 const cit=role==="citizen"||role==="organizer";
 newGame({st:role==="governor"?"MI":"OH",pt:"D",sd:21,ix:-40,se:cit?"comp":"safe",nm:"Dana Whitfield",age:role==="president"?52:role==="citizen"?29:44,bg:"teacher",pri:["edu","hlt"],start:cit?role:"office"});G.intro=0;G.mm=[];
 const off={governor:1,president:2,senator:5,house:4,statesen:3}[role];
 if(off){if(off<3)setExec(off===1?"gov":"pres",G.me,"defeated");G.me.tm=1;G.off=off;syncSeat();if(typeof exStale==="function")exStale();if(typeof officeStaffing==="function")officeStaffing()}
 render()},role);
exports.adv=async(p,n)=>{for(let i=0;i<n;i++){await p.waitForFunction(()=>!(SB.enabled&&saveBrowserQueueFull()),null,{timeout:20000});await p.evaluate(()=>{if(G.en){enSkip();enClose()}QREP=null;PRO=null;HLP=0;MNU=0;tab="Office";render();nq(1);if(ADV)advGo()});await p.waitForTimeout(150)}await p.evaluate(()=>{QREP=null;msg="";render()})};

exports.toNight=async(p,max=12)=>{for(let i=0;i<max;i++){await p.waitForFunction(()=>!(SB.enabled&&saveBrowserQueueFull()),null,{timeout:20000});if(await p.evaluate(()=>{QREP=null;G.mm=[];msg="";tab="Office";render();nq(1);if(ADV)advGo();return !!(G.en&&!G.en.seen&&!G.en.none)}))return true;await p.waitForTimeout(120)}return false};
