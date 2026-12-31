// A temporary view preference only. No new career fields.
let campaignPanel=null;
function studioSelect(key){
 const prior=campaignPanel;
 campaignPanel=prior?.race===G.camp&&prior.key===key?null:{race:G.camp,key};
 render();
 document.querySelector('[data-studio="'+key+'"]')?.focus({preventScroll:true});
 document.querySelector(".cs-nav")?.scrollIntoView({block:"nearest"});
}
function studioArt(k){
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
 const art={
 support:`<g transform="rotate(-8 100 50)"><path d="M45 88V20h98v68" fill="#973f32"/><path d="M54 82V10h80v72Z" fill="#ffe4ad"/>
 <path stroke="#85512b" d="M65 22h57M65 28h44M65 36h57M65 43h37M65 62q8-22 9-3t11-4q2 7 12 2" fill="none"/>
 <path d="M113 60l-5 28 14-8 9 10 3-32" fill="#b54735"/><circle cx="123" cy="57" r="17" fill="#dd9748"/><circle cx="123" cy="57" r="13" fill="#922f2a"/><path d="M116 56l5 6 9-11" fill="none" stroke-width="3"/></g>`,
 funds:`<path d="M43 52l38-29 54 9-39 31z" fill="#548172"/><path d="M43 52v18l53 12 39-31V32L96 63Z" fill="#284d49"/>
 <path d="M46 58l50 11 37-29M46 64l50 11 37-28M96 63v18" stroke="#aad2b2" fill="none"/><path d="M67 57l37-31 13 2-38 32v18l-12-3z" fill="#e7b768"/>
 ${rep(5,i=>'<ellipse cx="137" cy="'+(78-i*6)+'" rx="20" ry="7" fill="#b67231"/>')}
 <ellipse cx="137" cy="53" rx="14" ry="4" fill="#f8c55e"/>`,
 ads:`<path d="M81 17L64 5m17 12L102 3" fill="none"/><rect x="34" y="18" width="128" height="66" rx="8" fill="#985632"/>
 <rect x="41" y="24" width="91" height="54" rx="7" fill="#172e48"/><path d="M44 71l25-21 18 12 26-22 16 11v22H44" fill="#457c82" stroke="none"/>
 <path d="M77 37l24 13-24 13Z" fill="#ffe2a1"/><circle cx="147" cy="35" r="8" fill="#312b2c"/><circle cx="147" cy="54" r="6" fill="#312b2c"/><path d="M139 66h15m-15 5h15m-15 5h15M52 85v5m91-5v5"/>`
 };
 return `<svg aria-hidden="true" viewBox="0 0 200 96"><circle cx="98" cy="54" r="43" fill="#efb858" opacity=".28"/>
 <g stroke="#f6d391" opacity=".45">${rep(27,i=>'<path transform="rotate('+i*13.33+' 98 54)" d="M98 7V-18"/>')}</g>
 <g stroke="#f7d493" stroke-linejoin="round" stroke-width="1.8">${art[k]}</g><path stroke="#edc883" d="M22 91H178M42 95H158"/></svg>`;
}
function studioView(d){
 const c=d.C,active=campaignPanel?.race===c?campaignPanel.key:"";
 const keys=["support","funds","ads"],names=["Endorsements","Fundraising","Advertising"];
 const held=d.s?.el||[],target=adAmt(c,0,"nat");
 const values=[held.length+" secured",hqMoney(G.cash)+" available",hqMoney(target)+" standard buy"];
 let panel="";
 if(active==="support"){
  const list=rkEnds(d);
  panel=`<h3>Coalition desk</h3><p>Close allies can endorse for free. A refusal can strain the relationship.</p>
   ${held.length?'<p>Backing you · '+held.map(id=>esc(who(id)?.nm||"Former colleague")).join(", ")+'</p>':""}
   <div class="cs-grid">${list.map(({m,t,line})=>`<div><small>${esc(t.t)}</small><b>${esc(t.nm)}</b><p>${esc(line)}</p>${endAskH(c,t.id)}</div>`).join("")||"<p>No more requests available.</p>"}</div>`;
 }
 if(active==="funds"){
  const k=contestOffice(c),low=fundAmt(k,0),high=fundAmt(k,1),pay=hqPayroll(c);
  panel=`<h3>Call time</h3><div class="cs-grid">
  <div><small>One fundraising slot</small><b>${esc(hqMoney(low))} – ${esc(hqMoney(high))}</b><p>Estimated range before your next call.</p>
  <button type="button" onclick="fund()" ${G.cap<1?"disabled":""}>Raise money · 1 slot</button></div>
  <div><small>Quarterly payroll</small><b>${esc(hqMoney(pay))}</b><p>${G.cap} schedule slots left this quarter.</p></div>
  <div><small>Standard ad budget</small><b>${affordsAd(target)?"Funded":esc(hqMoney(target-G.cash))+" short"}</b>
  <meter min="0" max="${target}" value="${Math.min(G.cash,target)}" aria-label="Ad budget funded"></meter><p>Before other spending.</p></div></div>`;
 }
 if(active==="ads"){
  const ad=rkMoves(d).filter(x=>x.k==="rec"||x.k==="att");
  const fmt=x=>(x>0?"+":"")+x.toFixed(2);
  const f=c.ph==="prim"?null:(c.k==="pres"?shareOf(c,{st:G.home,dl:G.S[G.home].lean,poll:1}):d.p)?.flow;
  const pct=x=>(100*x).toFixed(1)+"%";
  panel=`<h3>Media plan</h3>${f?`<div class="fd-flow"><strong>Two-party model · ${esc(c.k==="pres"?G.home:c.st)}</strong>
  <div>D loyalty ${pct(f.stayD)} · D → R ${pct(1-f.stayD)}</div>
  <div>R loyalty ${pct(f.stayR)} · R → D ${pct(1-f.stayR)}</div>
  <div>Unaffiliated · ${pct(f.split)} D / ${pct(1-f.split)} R</div>
  <small>Before third-party choices and polling noise. Weak attacks can cost support for several quarters.</small></div>`:""} <p>Estimated vote-share change in points, now and by ${contestedPrimary(c)?"the primary":"election day"}.${c.k==="pres"?" National buys show the effect in your home state.":""}</p>
  ${ad.map(m=>`<h4>${esc(m.t)} · ${m.k==="rec"?"Promote your record":"Challenge a rival"}</h4><div class="cs-grid">${m.tiers.map(x=>`<div><small>${esc(x.cost)}</small>
   <b>${x.see?fmt(x.see.now)+" → "+fmt(x.see.fin):"No forecast"}</b>
   <p>${x.off?esc(x.why):x.see?.fin<0?"Risk of losing support":m.k==="rec"?"Exposure fades each quarter.":"A weak attack can backfire."}</p>
   <button type="button" onclick="${x.act}" ${x.off?"disabled":""}>Buy · ${esc(x.cost)}</button></div>`).join("")}</div>`).join("")}`;
 }
 return `<section class="cs-desk" aria-label="Campaign operations"><div class="cs-nav">${keys.map((key,i)=>`<button type="button" class="s" data-studio="${key}" aria-expanded="${key===active}" aria-controls="cs-panel" onclick="studioSelect('${key}')">${studioArt(key)}<span>${names[i]}<small>${esc(values[i])}</small></span></button>`).join("")}</div><div id="cs-panel" ${panel?"":"hidden"}>${panel}</div></section>`;
}
