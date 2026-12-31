"use strict";
// Read-only chamber projections. All actions go through the existing desks.
function sessionPrint(mode,count){
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
 const scene={
  vote:mode==="vote"?divisionLights(count):"",
  draft:`<g transform="rotate(-9 92 50)"><path d="M32 12H126V89H32Z" fill="#efe2b9"/><path d="M43 21H115M43 27H115M43 82H115" stroke="#ad8053"/>${repeat(6,i=>'<path stroke="#494338" d="M46 '+(37+i*7)+'h'+(i%3===2?42:62)+'"/>')}</g><path fill="#142636" d="M86 79L98 60 156 9 168 21 106 71Z"/><path fill="#e8bb68" d="M86 79L98 60 106 71ZM140 22L145 17 157 29 152 34Z"/><circle cx="143" cy="77" r="14" fill="#8b392b"/><circle cx="143" cy="77" r="10" fill="none"/>`,
  calls:`<path fill="#112532" d="M47 76L61 34H139L153 76V87H47Z"/><path fill="#233745" d="M30 44Q20 6 100 8T170 44L135 38 132 28Q100 20 68 28L65 38Z"/><circle cx="100" cy="58" r="23" fill="#d9b475"/><circle cx="100" cy="58" r="11" fill="#213342"/>${repeat(10,i=>'<circle transform="rotate('+36*i+' 100 58)" cx="100" cy="41" r="4" fill="#142534"/>')}<path d="M153 80Q190 98 184 68T165 42" fill="none" stroke-width="3"/>`
 };
 return `<svg aria-hidden="true" viewBox="0 0 200 100"><circle cx="100" cy="50" r="50" fill="#c38a47" opacity=".3"/><g stroke="#e9c68c" stroke-linejoin="round">${scene[mode]}</g></svg>`;
}
function divisionLights([y,n,u]){
 const total=y+n+u,cols=Math.ceil(Math.sqrt(total*2)),rows=Math.ceil(total/cols);
 const cell=Math.min(162/cols,76/rows);
 let dots="";
 for(let i=0;i<total;i++){
  const x=100+((i%cols)-(cols-1)/2)*cell,yPos=48+(Math.floor(i/cols)-(rows-1)/2)*cell;
  dots+='<circle cx="'+x+'" cy="'+yPos+'" r="'+cell*.36+'" fill="'+(i<y?"#73c7ac":i<y+u?"#b5aaa1":"#eb866f")+'"/>';
 }
 return '<rect x="10" y="5" width="180" height="86" rx="5" fill="#102635"/><g stroke="none">'+dots+'</g><path d="M4 92H196L190 98H10Z" fill="#be8d55"/>';
}
function divisionPanel(it){
 const b=G.bills.find(x=>x.id===it.bill);
 if(!b||b.ch!==pch())return "";
 const w=whipN(b,b.ch),ln={n:w.need,t:w.need+" needed to pass"};
 const rows=[["Yea",w.yf],["Undecided",w.u],["Nay",w.nf]];
 const gap=ln.n-w.yf;
 return `<section class="sess sess-vote" aria-label="Projected division">${sessionPrint("vote",[w.yf,w.nf,w.u])}<div><small>${esc(CHN[b.ch])} · Live projection</small>
 <strong>${gap>0?gap+" short":gap===0?"At threshold":-gap+" above threshold"}</strong>
 <div class="sess-line">${rows.map(([k,v])=>'<i style="width:'+100*v/w.tot+'%"></i>').join("")}<b style="left:${100*ln.n/w.tot}%"></b></div>
 ${rows.map(([k,v])=>v+" "+k).join(" · ")}<br>${esc(ln.t)}
 <details><summary>What your choice records</summary>Yea supports passage. Nay opposes it. Present records attendance without a vote for either side. The final roll call can change.</details></div></section>`;
}
function draftingSteps(){
 const ready=dfReady(),fresh=DR&&dfFresh(),phase=dfBare()?0:!fresh?1:2;
 const status=phase===0?"Start with a provision":phase===1?"Analysis needed":DR.bad.length&&!DR.acc?"Review flagged text":ready?"Ready for filing review":"Analysis available";
 return `<small>Legislative counsel · ${esc(CHN[draftCh()])}</small><strong>${status}</strong>
 <ol>${["Write","Analyze","Review"].map((t,i)=>'<li '+(i===phase?'aria-current="step"':'')+'>'+(i+1)+' '+t+'</li>').join("")}</ol>
 ${fresh?DR.P.length+" provisions · "+DR.bad.length+" flagged":(TXT||'').trim().length+" characters"}`;
}
function callDesk(ch){
 const executive=G.off===1||G.off===2;
 if(!executive&&pch()!==ch)return "";
 const bills=G.bills.filter(b=>b.ch===ch&&["committee","calendar"].includes(b.st)&&(!executive||(!b.req&&b.lvl===(G.off===2?"F":"S"))));
 if(!bills.length)return "";
 const index=Math.max(0,bills.findIndex(b=>b.id===G.foc||b.sp.id===0));
 return `<section class="sess sess-call" aria-label="Lobbying desk">${sessionPrint("calls")}<div><small>${esc(CHN[ch])} · ${G.cap} slots available</small><strong>Lobbying desk</strong>
 <select aria-label="Bill to lobby" onchange="this.nextElementSibling.innerHTML=callList(Number(this.value))">${bills.map((b,i)=>`<option value="${b.id}" ${i===index?"selected":""}>${esc(b.t)} · #${b.id}</option>`).join("")}</select>
 <div aria-live="polite">${callList(bills[index].id)}</div></div></section>`;
}
function callList(id){
 const b=G.bills.find(x=>x.id===id);
 if(!b)return "";
 const ch=b.ch,exec=G.off===1||G.off===2,bb=bv(b,b.ver[ch]||b.p),w=whipN(b,ch),ln=lineOf(b,ch,w.need);
 const list=members(ch).filter(m=>!m.P&&!m.out&&m.id!==b.sp.id&&G.met?.[m.id]!==G.n.q&&!(b.cmt?.[m.id]>0)&&!(m.rv&&m.rel< -30)&&(!exec||lobbyOk(m,b)))
 .map(m=>({m,v:V(m,bb)})).filter(x=>x.v>-.6&&x.v<LEAN).sort((a,b)=>Math.abs(a.v)-Math.abs(b.v)).slice(0,3);
 return `<p>${w.yf} likely Yea · ${esc(ln.t)} · ${w.u} undecided</p>`+
 (list.length?list.map(({m,v})=>`<div class="sess-contact"><span>${esc(m.nm)} · ${esc(m.aff||m.p)}<br>${esc(leanOf(v))}</span>
 <button type="button" ${m.rel<30&&G.cap<1?"disabled":""} onclick="talk(${m.id},${id})">Call · ${m.rel>=30?"Free":"1 slot"}</button></div>`).join(""):"No available swing votes for this bill.");
}
