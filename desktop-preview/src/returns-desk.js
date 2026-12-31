// Read-only views. Choices still use the campaign and member controls.
function returnsPlate(kind) {
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
 const city=repeat(24,i=>{
   const h=12+(i*93%31)+((i*7)%17);
   return '<g transform="translate('+i*16+' '+(100-h)+')"><path fill="'+(i%2?"#203e53":"#29485d")+'" d="M0 0h15v'+h+'H0z"/>'+
     repeat(6,j=>'<path stroke="'+((i+j)%3?"#ffc273":"#6490ad")+'" d="M'+(3+j%2*6)+' '+(4+Math.floor(j/2)*6)+'h3"/>')+'</g>';
 });
 const dome=`<g stroke="#dca85f" stroke-width="1.5" fill="#152b40">
  <path d="M109 96V69h32q3-20 14-27h2q3-15 29-24V8h9v10q24 8 28 24h2q13 10 14 27h32v27z"/>
  <path d="M151 45h79m-69-5q9-18 28-21l-10 22m42 0q-9-18-28-22l10 22M137 71l54-22 53 22zM126 91h128M115 95h151"/>
  <path stroke-width="4" d="${repeat(9,i=>'M'+(148+i*11)+' 74v14')}"/>
  <path d="M190 9V1l12 2-12 2M114 75h24v13h-24zM244 75h22v13h-22z" fill="#f8c77c"/>
  <path d="${repeat(10,i=>'M'+(158+i*7)+' 48v5')}" stroke-width="3"/></g>`;
 const podium=x=>`<g transform="translate(${x} 0)" stroke="#edbd73" stroke-width="1.6">
   <path d="M-8 62V48l10-6M2 42l5-2" fill="none"/><path d="M-25 59h50l-6 34h-38z" fill="#162d42"/>
   <path d="M-28 55h56v6h-56zM-24 93h48v3h-48z" fill="#986342"/>
   <circle cy="74" r="8" fill="#a24939"/><path fill="#ffd782" d="M0 68l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z"/></g>`;
 const stage=`<path d="M0 20Q70 59 135 19T270 19T400 18V95H0" fill="#25435c"/>
  <path stroke="#496379" stroke-width="3" d="${repeat(37,i=>'M'+i*11+' 36V89')}"/>
  <path fill="#0d2033" d="M0 85H380v15H0z"/>
  <path d="M74 0h12l91 92H64zM294 0h12l10 92H203z" fill="#ffe8b8" opacity=".18"/>
  <path d="M0 31H380M0 87H380" stroke="#f9c778"/>
  ${repeat(9,i=>'<path transform="translate('+(62+i*32)+' 20)" fill="#f9da9a" d="M0-6L2-2H6L3 1L4 5L0 3L-4 5L-3 1L-6-2H-2Z"/>')}
  ${podium(121)}${podium(259)}`;
 return `<svg viewBox="0 0 380 104" class="rd-scene" aria-hidden="true" focusable="false">
   <path d="M0 0H380V104H0z" fill="#0d2033"/>
   ${repeat(42,i=>'<circle cx="'+(i*43%377)+'" cy="'+(i*11%51)+'" r=".9" fill="#f7deb2"/>')}
   ${kind==="debate"?stage:`<circle cx="283" cy="29" r="17" fill="#f6c87e"/>${city}${dome}`}
   <path d="M0 99H380" stroke="#fbd397" stroke-width="2"/></svg>`;
}
function congressionalDesk(st){
 const {ch,ld,M}=st;
 if(!["USH","USS"].includes(ch))return "";
 const member=(id,role)=>{
  const m=id==null?null:who(id);
  if(!m)return '<span>'+esc(role)+' · Vacant</span>';
  const label=m.P?"You":m.nm;
  return `<button type="button" class="s rd-member" data-side="${esc(m.p)}" onclick="openPro(${Number(m.id)})"><small>${esc(role)}</small><b>${esc(label)}</b> <span>${esc(m.p)}</span></button>`;
 };
 const total=M.length,half=Math.floor(total/2)+1,n=M.filter(m=>m.p===ld.maj).length;
 const committees=G.cm?.[ch]||[];
 return `<details class="rd-pane rd-congress"><summary>${returnsPlate("capitol")}<span><small>${ch==="USH"?"House":"Senate"} · ${esc(PN(ld.maj))} control</small><b>Congressional leadership</b></span>
 <span class="rd-value">${n} of ${total} seats</span></summary>
 <div class="rd-body"><div class="rd-flex"><div class="rd-bloc"><b>Majority party · ${n} seats</b><span>${half} seats for an outright majority</span>
 <div class="rd-meter" aria-hidden="true"><i style="width:${100*n/total}%;background:${ld.maj==="D"?"#74baff":"#f38c76"}"></i></div></div>
 ${member(ld.lead,LEADN[ch])}${member(ld.min,"Minority leader")}</div>
 <h3>Committee leadership</h3>
 <div class="rd-grid">${committees.map(c=>`<div><h4>${esc(c.nm)}</h4><div class="rd-pair">${member(c.chair,"Chair")}${member(c.rank,"Ranking member")}</div></div>`).join("")||"No committees assigned."}</div></div></details>`;
}
function debateDesk(d){
 const c=d.C,prep=d.s.prep||0,done=!!c.debated,closed=debateClosed(c);
 const report=c.log?.find(e=>/^debate:/i.test(e.t))?.t;
 if(c.ind===G.me || !d.inR)return "";
 const topic=c.iss?.[0]?.k;
 const heading=done?"Debate recap":"Debate preparation";
 const note=done?(report?.replace(/^debate: /i,"").replace(/^no clear winner; the/,"No clear winner. The").replace(" is judged the winner; the"," won. The")||"The debate has closed."):d.primary?"Practice now for the primary and the fall debate. Only the nominees take the stage.":"Preparation, your record and temperament all affect the debate.";
 return `<details class="rd-pane rd-debate" ${done?"open":""}><summary>${returnsPlate("debate")}<span><small>Campaign · ${esc(String(c.yr))}</small><b>${heading}</b></span><span class="rd-value">${prep} of 2 sessions</span></summary>
 <div class="rd-body"><div class="rd-flex"><div class="rd-copy"><b>${done?"From the stage":"Leading issue · "+esc(ISSN[topic]||"Economy")}</b>
 <p>${esc(note)}</p></div><div class="rd-sessions" aria-hidden="true">${[1,2].map(i=>'<i class="'+(prep>=i?"ready":"")+'">'+i+'</i>').join("")}</div>
 ${done?"":`<button type="button" class="rd-practice" onclick="returnsPractice()" ${closed||prep>=2||G.cap<1?"disabled":""}>${prep>=2?"Practice complete":G.cap<1?"No slots left":"Rehearse · 1 slot"}</button>`}</div>${done?"":`<div class="rd-work"><span><b>Rehearsal</b> ${prep===2?"Both sessions complete":(2-prep)+" session"+(prep?"":"s")+" available"}</span><span><b>Schedule</b> ${G.cap} slot${G.cap===1?"":"s"} left this quarter</span><span><b>Communications</b> ${G.hq?.com?"Staff support":"No director hired"}</span></div>`}</div></details>`;
}
function returnsPractice(){
 prepDebate();
 const panel=document.querySelector(".rd-debate");
 if(panel){panel.open=true;(panel.querySelector(".rd-practice:enabled")||panel.querySelector("summary"))?.focus({preventScroll:true});panel.scrollIntoView({block:"nearest"})}
}
