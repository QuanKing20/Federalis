const {chromium}=require('playwright');const R=process.argv[2];const {start}=require(R+'/tools/runtime-profile/launch.cjs');
(async()=>{const g=start(R,{testPort:+process.argv[3],desktop:true});await g.listen();const b=await chromium.launch();let bad=0,ok=0;
for(const [w,h] of JSON.parse(process.argv[4])){const p=await b.newPage({viewport:{width:w,height:h}});const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto(g.origin+'/');await p.waitForTimeout(1200);
await p.evaluate(()=>{MN.on=0;startFresh();newGame({st:'OH',pt:'D',sd:5,ix:-40,se:'comp',nm:'Dana Whitfield',age:44,bg:'teacher',pri:['edu','hlt'],start:'office'});G.intro=0;for(let i=0;i<3;i++)tick(1);G.mm=[];QREP=null});
for(const t of ['People','Office','Stories','Legislature','Elections','Executive','Courts']){
const reset=async()=>{await p.evaluate(t=>{PRO=null;G.mm=[];QREP=null;tab=t;render();window.scrollTo(0,0);const m=document.querySelector('main.view');if(m)m.scrollTop=0},t);await p.waitForTimeout(350)};await reset();
const sel='#main-content :is([onclick*="openPro("],[onclick*="PRO="],.r80-row,.pc-who button)';const n=await p.locator(sel).filter({visible:true}).count();const idx=n>9?[0,1,2,3,4,5,Math.floor(n/2),n-1]:[...Array(n).keys()];
for(const i of idx){await reset();const e=p.locator(sel).filter({visible:true}).nth(i);let nm='';try{nm=(await e.textContent()).trim().slice(0,28);await e.click({timeout:4000})}catch(x){console.log(w,t,i,nm,'CLICK FAILED',x.message.split('\n')[0]);console.log((x.message.match(/<[^\n]*intercepts[^\n]*/)||[""])[0].slice(0,250));bad++;continue}
await p.waitForTimeout(700);const r=await p.evaluate(()=>{const c=[...document.querySelectorAll('.profile-identity')].find(e=>e.offsetWidth),bar=document.querySelector('#bar').getBoundingClientRect().top;if(!c)return {none:1,PRO};const q=c.getBoundingClientRect(),x=[...document.querySelectorAll('.drawer .x,.x')].find(e=>e.offsetWidth),z=x&&x.getBoundingClientRect(),hit=z&&document.elementFromPoint(z.x+z.width/2,z.y+z.height/2);return {top:Math.round(q.top),bar:Math.round(bar),x:!!(hit&&x.contains(hit))}});
if(r.none||r.top<40||r.top>r.bar-60||!r.x){bad++;console.log(w,t,i,nm,JSON.stringify(r))}else ok++}}
if(er.length)console.log(er);await p.close()}
console.log('ok',ok,'bad',bad);await b.close();g.server.close();process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});
