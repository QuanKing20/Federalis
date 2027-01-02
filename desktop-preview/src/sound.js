// Federalis sound: music, the chamber room and short action sounds. Where every recording comes from: docs/SOUND.md.
// It only reads the game. It never changes G, never uses rnd(), and the game plays the same with sound off.
const SND=(()=>{
const DIR="assets/audio/";
// name: [start, length] in seconds inside effects.ogg (printed by tools/sound/effects.py)
const FX={tap1:[0,0.2346],tap2:[0.2946,0.2387],tap3:[0.5934,0.2311],page1:[0.8844,0.744],page2:[1.6884,0.9401],page3:[2.6885,0.8439],on:[3.5924,0.1341],off:[3.7865,0.1403],no:[3.9869,0.2913],alert:[4.3381,1.0499],good:[5.448,2.274],bad:[7.782,2.5584],vote:[10.4003,1.5979],quarter:[12.0583,1.3401],sign:[13.4583,3.2],gavel:[16.7183,1.1251],applause:[17.9034,6.5126],sworn:[24.476,9.3199],honor:[33.8558,6.2549],farewell:[40.1707,14.0575]};
// sounds that carry news: the music steps back for them, and one at a time is enough
const NEWS={sworn:10,farewell:10,honor:6,gavel:9,sign:8,bad:7,good:6,vote:5,alert:4,quarter:3,applause:9};
// which piece belongs to which screen
const PAGE={Office:"play-office",Stories:"play-office",People:"play-office",News:"play-office",Legislature:"play-chamber",Laws:"play-chamber",Courts:"play-courts",Justice:"play-courts",Elections:"play-trail",Executive:"play-executive",State:"play-state",Economy:"play-state",Energy:"play-state",Draft:"play-quiet",History:"play-quiet"};
const PIECES={title:"Federalis theme","play-office":"At the desk","play-office2":"Late at the desk","play-chamber":"On the floor","play-chamber2":"Roll call","play-trail":"On the road","play-trail2":"County fair","play-executive":"The executive office","play-state":"Home","play-quiet":"Reading room","play-quiet2":"Margins","play-courts":"The bench","play-meeting":"A private word","play-crisis":"State of emergency"};
// pages heard the most have two pieces, which take turns
const TURNS={"play-office":["play-office","play-office2"],"play-chamber":["play-chamber","play-chamber2"],"play-trail":["play-trail","play-trail2"],"play-quiet":["play-quiet","play-quiet2"],"play-crisis":["play-crisis","play-office"]},turn={};
const choice=()=>{const t=S().trk;return t&&t!=="auto"&&PIECES[t]?t:""},piece=s=>{const l=!choice()&&TURNS[s];return l?l[(turn[s]||0)%l.length]:s};
// music for a card that marks a moment in the career, by the start of its name (moment() in office.js)
const MOMENT=[[/^(office|sworn|spe)/,"sworn"],[/^lt/,"farewell"],[/^(primwin|nompres|chair|clo|site|prj|gra)/,"honor"],[/^(lose|primlose|removed)/,"bad"]];
const ROOMS={Legislature:"room-chamber",Elections:"room-crowd",Office:"room-office"};
const TRIM={"play-quiet":.63,"play-quiet2":.63,title:1};// reading and writing get the softest music
const has=typeof window!=="undefined"&&typeof document!=="undefined"&&(window.AudioContext||window.webkitAudioContext),DIRECT=typeof location!=="undefined"&&location.protocol==="file:";
let ac=null,out,musBus,duckBus,fxBus,amBus,fxBuf=null,cur=null,want="",wantT=0,timer=null,last=null,lastFx={},hushed=0,busy={n:"",t:-9},loads=0;
const buf=new Map(),spot={},called=typeof WeakSet==="function"?new WeakSet:null;
const S=()=>typeof ST!=="undefined"?ST:{},vol=k=>{const v=Number(S()[k]);return Number.isFinite(v)?Math.pow(Math.max(0,Math.min(100,v))/100,2):0},on=()=>!!S().snd;
const ramp=(p,v,s)=>{const t=ac.currentTime;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t)}p.linearRampToValueAtTime(v,t+s)};
function boot(){ // browsers allow sound only after the first click or key
 if(!has)return;if(DIRECT){ac=ac||{direct:1};levels();step();return}
 if(!ac){ac=new has({latencyHint:"interactive"});const g=()=>ac.createGain(),lim=ac.createDynamicsCompressor();
  lim.threshold.value=-4;lim.knee.value=2;lim.ratio.value=16;lim.attack.value=.002;lim.release.value=.12;
  out=g();musBus=g();duckBus=g();fxBus=g();amBus=g();out.gain.value=0;duckBus.connect(musBus);for(const b of[musBus,fxBus,amBus])b.connect(out);out.connect(lim);lim.connect(ac.destination);levels(1);
  ready()}
 if(ac.state==="suspended"&&on()&&!document.hidden)ac.resume().catch(()=>{});step();if(!timer)timer=setInterval(step,500)}
const miss={}; // a recording that could not be loaded is asked for again after 5 seconds, then 10, and so on up to a minute
const ready=()=>load("effects").then(b=>{fxBuf=b||fxBuf});
function load(n){if(miss[n]&&Date.now()<miss[n].t)return Promise.resolve(null);if(buf.has(n)){const p=buf.get(n);buf.delete(n);buf.set(n,p);return p} // keep the last four recordings ready and let older ones go
 loads++;const p=fetch(DIR+n+".ogg").then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(b=>(ac||new OfflineAudioContext(2,1,48000)).decodeAudioData(b)).then(b=>{delete miss[n];return b}).catch(()=>{buf.delete(n);const k=miss[n]?miss[n].k+1:0;miss[n]={k,t:Date.now()+Math.min(60,5*2**k)*1000};return null});
 buf.set(n,p);for(const k of buf.keys()){if(buf.size<=5)break;if(k!=="effects")buf.delete(k)}return p}
function levels(now){if(!ac)return;if(ac.direct){if(cur&&cur.el)cur.el.volume=on()?Math.min(1,vol("musv")*cur.g):0;if(!on()&&cur&&cur.el)cur.el.pause();return}
 const s=now?0.01:.15;ramp(out.gain,on()?1:0,s);ramp(musBus.gain,vol("musv"),s);ramp(fxBus.gain,1.7*vol("fxv"),s);ramp(amBus.gain,1.5*vol("amv"),s)}
// ---- what should be playing now
const night=()=>{const n=typeof G!=="undefined"&&G&&G.en;return n&&!n.none&&!n.seen?n:null};
const shown=n=>typeof electionReportCursor==="function"?electionReportCursor(n):n.t||0;
const menuOn=()=>typeof MN!=="undefined"&&MN.on;
function scene(){const t=choice();if(menuOn()&&MN.v==="set"&&t)return t; // a piece picked in Settings is heard right away
 if(typeof G==="undefined"||!G)return"title";
 if(menuOn())return MN.v==="set"&&cur&&cur.n!=="election"?cur.set:"title";
 const n=night();if(n)return shown(n)>=n.fr.length?"ending":"election";
 if(t)return t;if(G.cv)return"play-meeting";const at=typeof tab!=="undefined"?tab:"Office";
 return URGENT.includes(at)&&emergency()?"play-crisis":PAGE[at]||"play-office"}
const URGENT=["Office","Executive","State"],emergency=()=>{const e=G.ex&&G.ex.em;return!!e&&["S","F"].some(l=>e[l]&&e[l].q1>G.n.q)};
// How tense the count is, from what the screen already shows and nothing else.
function tension(n){const i=shown(n),f=n.fr[i-1];if(!f)return 0;const late=i/n.fr.length;let gap=.5;
 if(f.ev)gap=Math.min(1,Math.abs(f.ev.D-f.ev.R)/150);else if(f.D!=null)gap=Math.min(1,Math.abs(f.D-f.R)/14);
 return Math.max(0,Math.min(1,.05+.6*late+.4*(1-gap)))}
function stop(c,s){if(!c)return;if(c.el){c.el.pause();return}if(c.src&&c.dur)spot[c.n]=(c.at0+ac.currentTime-c.t0)%c.dur;c.dead=1;if(!c.gain)return;ramp(c.gain.gain,0,s);for(const x of c.all||[])try{x.stop(ac.currentTime+s+.05)}catch(e){}}
function play(n,o={}){const old=cur,c=cur={n,set:o.set||n,g:TRIM[n]||1,once:o.once,key:o.key};
 if(ac.direct){stop(old);const e=c.el=new Audio(DIR+(n==="election"?"election-count":n)+".ogg");e.loop=!o.once;e.volume=on()?Math.min(1,vol("musv")*c.g):0;if(on())e.play().catch(()=>{});return}
 const parts=n==="election"?["election-count","election-tension"]:[n];
 Promise.all(parts.map(load)).then(B=>{if(c.dead||cur!==c||!B[0]){if(cur===c&&!B[0]){c.failed=1}return}
  const t=ac.currentTime+.05,f=o.fade??2.5;stop(old,o.cut??f);c.gain=ac.createGain();c.gain.gain.setValueAtTime(0,t);c.gain.gain.linearRampToValueAtTime(c.g,t+(o.fade??(spot[n]?2.5:.4)));c.gain.connect(duckBus);
  c.at0=o.once||n==="election"?0:spot[n]||0;c.t0=t;c.dur=B[0].duration;c.all=B.filter(Boolean).map((b,i)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=!o.once;if(i){c.tg=ac.createGain();c.tg.gain.value=0;s.connect(c.tg);c.tg.connect(c.gain)}else s.connect(c.gain);s.start(t,c.at0);return s});c.src=c.all[0];
  if(o.once)c.src.onended=()=>{c.over=1;step()}});
 if(!old||old.failed)return;if(o.hold!==1&&!buf.has(parts[0]))stop(old,2.5)}
function ending(n){const me=typeof G!=="undefined"&&G.me;return n.myShare==null||!n.mine?"night-result":n.w===me.nm?"night-win":"night-loss"}
function step(){if(!ac)return;
 if(!ac.direct){if(!on()||document.hidden){room("");return}if(ac.state==="suspended")return}else if(!on())return;
 let s=scene();const n=s==="ending"||s==="election"?night():null,now=Date.now();
 room(!menuOn()&&!n&&s!=="ending"&&typeof G!=="undefined"&&G&&typeof tab!=="undefined"?ROOMS[tab]:"");
 if(s==="ending"){const e=ending(n);
  if(cur&&cur.key===n&&cur.once){if(cur.over&&!ac.direct){play("play-quiet",{fade:4});cur.key=n}return}
  if(cur&&cur.key===n)return;
  if(called&&called.has(n)){play("play-quiet",{fade:3});cur.key=n;return} // a loaded or reopened night does not announce itself twice
  if(called)called.add(n);play(e,{once:1,fade:.02,cut:.5});cur.key=n;if(e==="night-win")fx("applause",2.5,1);return}
 if(cur&&cur.failed)cur=null;
 if(s==="election"){if(!cur||cur.n!=="election")play(s,{fade:1.2});else if(cur.tg)ramp(cur.tg.gain,tension(n),2.2);return}
 if(cur&&cur.set===s&&(!choice()||cur.n===s)){want=s;rest();return}
 // Let a screen settle before its music comes in, so a quick look at a page does not restart everything.
 if(want!==s){want=s;wantT=now}const big=!cur||cur.key||cur.n==="title"||s==="title"||cur.n==="election";if(big||now-wantT>=3500)play(piece(s),{set:s})}
// A background piece plays twice through, rests for most of a minute, then returns. Music that never stops wears thin.
function rest(){const c=cur;if(!c.src||c.n==="title"||c.once)return;const t=ac.currentTime-c.t0,len=2*c.dur-c.at0;
 if(!c.quiet&&t>len-6){c.quiet=ac.currentTime;ramp(c.gain.gain,0,6)}else if(c.quiet&&ac.currentTime-c.quiet>50){stop(c,.1);delete spot[c.n];cur=null;turn[c.set]=(turn[c.set]||0)+1;play(piece(c.set),{set:c.set,fade:1.5})}}
// ---- rooms: a murmur of members on the floor, people waiting at a campaign stop, a clock and a closed door in the office
let rm=null;
function room(y){if(!ac||ac.direct||rm&&rm.n===y)return;
 if(rm){const r=rm;rm=null;r.dead=1;if(r.s){ramp(r.g.gain,0,1.5);r.s.stop(ac.currentTime+1.6)}}
 if(y){const r=rm={n:y};load(y).then(b=>{if(!b||rm!==r)return;r.g=ac.createGain();r.g.gain.value=0;r.s=ac.createBufferSource();r.s.buffer=b;r.s.loop=true;r.s.connect(r.g);r.g.connect(amBus);r.s.start(0,Date.now()/1000%b.duration);ramp(r.g.gain,1,2.5)})}}
// ---- action sounds
function fx(n,late=0,soft=0){if(!ac||!on()||!FX[n]||!vol("fxv")||typeof document!=="undefined"&&document.hidden)return false;const t=Date.now();if(n==="page")n="page1";
 if(t-(lastFx[n]||0)<(NEWS[n]?900:70))return false;
 if(NEWS[n]){if(t-busy.t<1100&&NEWS[busy.n]>=NEWS[n])return false;busy={n,t}}lastFx[n]=t;
 const[a,d]=FX[n];if(ac.direct){const e=new Audio(DIR+"effects.ogg");e.volume=Math.min(1,vol("fxv"));e.currentTime=a;e.play().catch(()=>{});setTimeout(()=>e.pause(),d*1000);return true}
 if(!fxBuf){load("effects").then(b=>{fxBuf=b||fxBuf});return false}const at=ac.currentTime+late,s=ac.createBufferSource();s.buffer=fxBuf;s.connect(fxBus);s.start(at,a,d);SND.log.push(n);if(SND.log.length>50)SND.log.shift();
 if(NEWS[n]&&!soft){const g=duckBus.gain;g.cancelScheduledValues(at);const tune=NEWS[n]===10||n==="honor";g.setTargetAtTime(tune?.04:.5,at,tune?.25:.06);g.setTargetAtTime(1,at+(tune?d-2.5:Math.min(d,2.2)),tune?1.2:.5)/* a tune needs the floor to itself */}return true}
// ---- notice what changed in the game since the last time the page was drawn
function look(){const g=G,me=g.me||{},x=me.xr||[],mine={};// a bill that became law or died has already moved to G.done when the page is drawn
 for(const b of[...g.done||[],...g.bills||[]])if(b.sp&&b.sp.id===0)mine[b.id]=(/^You withdrew/.test(b.why||"")?"withdrawn":b.st)+"/"+b.ch;
 return{g,q:g.n&&g.n.q,vote:(me.vr||[]).length+":"+((me.vr||[]).at(-1)||{}).q+((me.vr||[]).at(-1)||{}).t,x:x.length,xk:(x.at(-1)||{}).k,ord:((g.ex&&g.ex.ord)||[]).filter(o=>o.by===0).length,mine,off:g.off,en:g.en,seen:g.en&&g.en.seen,mm:String((g.mm&&g.mm[0]||{}).k||""),ask:(g.inbox||[]).filter(i=>i.st==="open"&&i.pri>=3).map(i=>i.id)}}
function news(){if(typeof G==="undefined"||!G||!G.me){last=null;return}const a=last,b=last=look();if(!a||a.g!==b.g)return; // a career that was just opened is not news
 if(b.en&&!b.en.none&&!b.seen)return; // election night has its own music, and nothing here may hint at the result
 if(a.en===b.en&&!a.seen&&b.seen&&!b.en.none&&b.en.mine&&b.en.w===G.me.nm)return Date.now()-(lastFx.applause||0)>6e4&&fx("applause");
 if(b.mm&&b.mm!==a.mm){const m=MOMENT.find(m=>m[0].test(b.mm));if(m)return fx(m[1])}
 // an urgent matter knocks by itself, or right after the sound of something bigger
 const urgent=b.ask.some(i=>!a.ask.includes(i)),then=n=>{const ok=fx(n);if(ok&&urgent)setTimeout(()=>{if(G===b.g&&G.n.q===b.q&&!menuOn())fx("alert")},(FX[n][1]+.2)*1000)/* not once the player has moved on */;return ok};
 if(b.x!==a.x&&b.x>a.x&&/[sovwpu]/.test(b.xk||""))return then(b.xk==="s"||b.xk==="o"?"sign":"gavel");if(b.ord>a.ord)return then("sign");
 let w="";for(const k in b.mine){const o=a.mine[k],n=b.mine[k];if(!o||o===n)continue;const st=n.split("/")[0],os=o.split("/")[0];if(st===os&&o.split("/")[1]===n.split("/")[1])continue;
  if(st==="law"&&os!=="law")w="good";else if(st==="dead"&&os!=="dead"&&w!=="good")w="bad";else if(!w&&(st==="exec"||o.split("/")[1]!==n.split("/")[1]))w="gavel"}
 if(!w&&b.mm!==a.mm&&/^law/.test(b.mm))w="good"; // your idea became law in a colleague's bill
 if(w)return then(w);if(b.vote!==a.vote)return then("vote");
 if(urgent)return fx("alert");if(b.q!==a.q)return fx("quarter")}
let leafN=0,tapN=0;
function click(e){const el=e.target&&e.target.closest&&e.target.closest("button,a[href],summary,select,[role=button],[role=switch],[role=tab],[role=radio],input[type=checkbox],input[type=radio]");if(!el)return;
 if(el.id==="snd-b"||el.dataset&&el.dataset.snd)return;
 if(el.disabled)return;if(el.getAttribute("aria-disabled")==="true")return fx("no");
 if(el.getAttribute("role")==="switch")return fx(el.getAttribute("aria-checked")==="true"?"off":"on");
 if(el.classList.contains("nv")||el.getAttribute("role")==="tab"||el.tagName==="SUMMARY"||el.classList.contains("menu-action"))return fx("page"+(1+leafN++%3));fx("tap"+(1+tapN++%3))}
function sync(){btn();if(!has)return;news();step()}
// ---- the speaker button
const ICO=y=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/>${y?'<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
const say=()=>on()?"Turn sound off":"Turn sound on";
function btn(){if(!has||!document.documentElement)return;let b=document.getElementById("snd-b");if(!b){if(typeof document.createElement!=="function")return;b=document.createElement("button");b.id="snd-b";b.type="button";b.addEventListener("click",toggle);if(!document.body||!document.body.appendChild)return;document.body.appendChild(b)}
 const main=menuOn()&&MN.v==="main"||typeof G==="undefined"||!G&&!menuOn();b.hidden=!main;const h=ICO(on())+`<span>${on()?"Sound on":"Sound off"}</span>`;if(b.dataset.h!==String(on())){b.innerHTML=h;b.dataset.h=String(on());b.setAttribute("aria-label",say())}}
const railH=()=>has?`<button class="nv" data-snd="1" onclick="SND.toggle()" aria-label="${say()}" title="${say()}">${ICO(on())}<span>${on()?"Sound on":"Sound off"}</span></button>`:"";
function toggle(){stSet("snd",on()?0:1);boot();set();if(on())setTimeout(()=>fx("on"),160)}
function set(){if(!ac)return;if(!ac.direct&&on()&&ac.state==="suspended")ac.resume().catch(()=>{});levels();if(ac.direct&&on()&&cur&&cur.el&&cur.el.paused)cur.el.play().catch(()=>{});step()}
// ---- Settings
const bar=(k,t,sub)=>setRow(t,sub,`<input type="range" id="st-${k}" min="0" max="100" step="5" value="${ST[k]}" style="--p:${ST[k]}%" aria-label="${t}" oninput="stRange('${k}',this);SND.set()" onchange="${k==="fxv"?"SND.fx('good')":""}"><b id="sv-${k}" style="min-width:48px">${ST[k]}%</b>`);
const settings=()=>`<h3 class="settings-group">Sound</h3>${setRow("Sound","Music, room sounds and action sounds together.",swc(on(),"SND.toggle()"))}${bar("musv","Music volume","The theme, the pieces behind each screen, and election night.")}${bar("fxv","Action sounds","Clicks, pages, votes, the gavel and signing.")}${bar("amv","Room sounds","Members on the floor, a campaign crowd, and the clock in your office.")}${setRow("Music choice","Automatic picks a piece for each screen. Pick one to hear it now and keep it. Election night always has its own music.",`<select id="st-trk" aria-label="Music choice" onchange="stSet('trk',this.value);SND.set()"><option value="auto">Automatic</option>${Object.entries(PIECES).map(([k,l])=>`<option value="${k}"${ST.trk===k?" selected":""}>${l}</option>`).join("")}</select>`)}`;
if(has&&document.addEventListener){if(!DIRECT&&typeof OfflineAudioContext==="function"&&typeof window!=="undefined")window.addEventListener("load",()=>{if(on())ready()}); // so the very first press is heard
 const first=()=>boot();for(const e of["pointerdown","keydown"])document.addEventListener(e,first,true);document.addEventListener("click",click,true);
 // browsers never report a click on a button that is switched off, so the press is used instead
 document.addEventListener("pointerdown",e=>{const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest("button,input,select");if(b&&b.disabled)fx("no")},true);
 document.addEventListener("keydown",e=>{const t=e.target;if((e.key==="s"||e.key==="S")&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!/^(range|checkbox|radio|button)$/.test(t.type))))toggle()});
 document.addEventListener("visibilitychange",()=>{if(!ac)return;if(ac.direct){if(cur&&cur.el)document.hidden?cur.el.pause():on()&&cur.el.play().catch(()=>{});return}if(document.hidden)ac.suspend().catch(()=>{});else if(on())ac.resume().then(step).catch(()=>{})})}
return{sync,fx,set,toggle,settings,railH,boot,FX,PAGE,PIECES,ROOMS,TURNS,MOMENT,tension,log:[],state:()=>({ac:ac&&(ac.state||"direct"),cur:cur&&cur.n,set:cur&&cur.set,scene:scene(),room:rm?rm.n:"",ready:!!fxBuf,length:cur&&cur.dur||0,loads,tension:cur&&cur.tg?cur.tg.gain.value:0}),_:()=>({ac,out,duckBus})}})();
