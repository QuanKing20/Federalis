// ================= Favors ledger =================
// One place for what the player owes and is owed: by whom, for what, and when it lapses. Nothing is stored here. It reads the two books the game
// already settles, G.dl (promises and favors, office.js) and G.ob (favors owed after a co-sponsorship or a vote on credit, world.js), and never
// writes G, draws a random number or creates a person. The lapse quarters below are the ones those files enforce; tests/favors.test.js ages every
// kind of entry and fails when a stated quarter and the quarter the game ends it stop matching.
const FVL={favor:16,cause:12,ob:25};
const FVST={committee:"in committee",calendar:"on the calendar",conference:"in conference",exec:"on the executive’s desk"};
function fvBill(id){return(G.bills||[]).find(b=>b.id==id)||null}
// when an entry ends: a quarter where the game sets one, else the event it waits for
function fvWhen(d){if(d.k=="favor")return{q:d.q+FVL.favor};if(d.k=="cause")return{q:d.q+FVL.cause};if(d.k=="ob")return{q:d.q+FVL.ob};if(d.due!=null)return{q:d.due,due:1};
 if(d.k=="endorse")return{t:d.yr?`Comes due at the ${d.yr} election.`:"Comes due at their next race."};
 const b=d.bill&&fvBill(d.bill);return{t:d.k=="sign"?"Comes due when the bill reaches the desk.":b?`Comes due at the vote. The bill is ${FVST[b.st]||"moving"} now.`:"Comes due at the vote."}}
function fvRow(d,side){const m=d.mid?who(d.mid):null,c=!m&&d.cid?(G.con||[]).find(x=>x.id==d.cid):null,b=d.bill?fvBill(d.bill):null,w=fvWhen(d),t=d.t||"";
 const nm=m?m.nm:c?c.nm:d.grp?"The "+GNAME(d.grp):d.k=="sign"?(d.exec=="F"?"The President":"The Governor"):"Your chamber";
 const what=d.k=="ob"?(d.kind=="vote"?"A favor, for a vote they gave you on credit":"A favor, for putting their name on your bill"):d.k=="favor"?(/^return the favor for /.test(t)?`A favor, for ${t.replace(/^return the favor for /,"")}`:"A favor"):
  d.k=="vote"&&side=="them"?`Their vote on ${t}`:t.replace(/^./,x=>x.toUpperCase());
 const ask=side=="me"&&d.k=="ob"?(G.inbox||[]).find(i=>i.st=="open"&&i.ob===d.id):side=="them"?(G.inbox||[]).find(i=>i.st=="open"&&i.sub=="waver"&&i.did===d.id):null;
 const note=ask?(side=="me"?"They are asking for it now. Answer on your desk.":"They are having doubts. Answer on your desk."):w.q!=null?`${d.k=="ob"?"Repaid with your Yea on a bill they back; they will tell you which. ":""}${w.due?"Due":"Lapses"} ${qlab(w.q)}.`:w.t;
 return{id:d.id,k:d.k,cid:d.cid||0,side,m,nm,what,note,q:w.q!=null?w.q:null,soon:!!ask||w.q!=null&&w.q-G.n.q<=2,ask:!!ask,bill:b?b.id:0,ch:b?b.ch:"",ow:d.k=="favor"&&side=="them"}}
// {me: what you owe, them: what you are owed}, the most pressing first; only=id keeps one person's entries
function fvBook(only){const D=(G.dl||[]).filter(d=>d.st=="open"&&(only==null||d.mid==only)),O=(G.ob||[]).filter(o=>o.st=="open"&&o.db===0&&(only==null||o.cr==only)).map(o=>({...o,k:"ob",mid:o.cr}));
 const sort=L=>L.sort((a,c)=>(c.ask-a.ask)||(a.q==null)-(c.q==null)||(a.q||0)-(c.q||0)||a.id-c.id);
 return{me:sort(D.filter(d=>d.by=="me").concat(O).map(d=>fvRow(d,"me"))),them:sort(D.filter(d=>d.by=="them").map(d=>fvRow(d,"them")))}}
// a favor is called in from a meeting about a bill, so its button opens that meeting when the player has a bill in the person's chamber
function fvMeet(m){const b=m&&pch()&&members(pch()).includes(m)?(G.bills||[]).find(b=>b.sp.id===0&&!b.req&&b.ch==pch()&&["committee","calendar"].includes(b.st)&&!(b.cmt&&b.cmt[m.id]>0)):null;return b?b.id:0}
function fvGo(id,ch){tab="Legislature";CHV=ch;G.foc=id;render()}
function fvRowH(r,mini){const mt=r.ow&&!mini?fvMeet(r.m):0,bt=r.ask?`<button class="s" onclick="PRO=null;tab='Office';render()">Go to your desk</button>`:mt?`<button class="s" onclick="talk(${r.m.id},${mt})">Call it in</button>`:r.bill&&r.k!="ob"?`<button class="s" onclick="PRO=null;fvGo(${r.bill},'${r.ch}')">Open the bill</button>`:r.k=="pledge"&&r.cid&&!mini&&pch()?`<button class="s" onclick="tab='Draft';render()">Draft a bill</button>`:r.m&&!mini?`<button class="s" onclick="openPro(${r.m.id})">Open their profile</button>`:"";
 return`<li class="fv-row${r.soon?" fv-soon":""}">${mini?"":r.m?`<span class="fv-face">${portrait(r.m,40)}</span>`:`<span class="fv-face fv-none" aria-hidden="true">${ic("people",18)}</span>`}<div>${mini?"":`<b>${esc(r.nm)}</b>`}<span>${esc(r.what)}</span><small>${esc(r.note)}</small></div>${bt}</li>`}
const fvN=n=>n?`${n}`:"nothing";
function fvLedgerH(){const B=fvBook(),n=B.me.length+B.them.length;if(!n)return"";const soon=B.me.concat(B.them).filter(r=>r.soon).length,col=(h,L,none)=>`<div><h4>${h} <b>${L.length}</b></h4>${L.length?`<ul>${L.map(r=>fvRowH(r)).join("")}</ul>`:`<p class="m">${none}</p>`}</div>`;
 return`<details class="c fv-ledger" id="fvled"${soon?" open":""}><summary><span>Favors and promises</span><b>You owe ${fvN(B.me.length)} · ${fvN(B.them.length)} owed to you${soon?` · ${soon} need${soon==1?"s":""} attention`:""}</b></summary><div class="fv-cols">${col("You owe",B.me,"You owe nobody.")}${col("Owed to you",B.them,"Nobody owes you.")}</div></details>`}
// the same entries for one person, on their profile
function fvPersonH(m){if(!m||m.P)return"";const B=fvBook(m.id);if(!B.me.length&&!B.them.length)return"";const col=(h,L)=>L.length?`<h4>${h}</h4><ul>${L.map(r=>fvRowH(r,1)).join("")}</ul>`:"";return`<section class="fv-person" aria-label="Between you">${col("You owe them",B.me)}${col("They owe you",B.them)}</section>`}
