/* CH76: read-only desktop analytical layer; no engine calls, persistence or new actions. */
(() => {
  "use strict";
  if (new URLSearchParams(location.search).get("ch76") !== "on") return;
  const e = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const finite = Number.isFinite;
  const num = (v,d=1) => finite(v) ? v.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/^-/,"−") : "Unavailable";
  const money = v => finite(v) ? (v < 0 ? "−" : "") + "$" + (Math.abs(v)>=1000?num(Math.abs(v)/1000,2)+"T":num(Math.abs(v),0)+"B") : "Unavailable";
  const pct = v => num(v)+"%";
  const lab = q => qlab(q);
  const color = ["#d2ae68","#71aacd","#d58e85","#90bba3","#b5a4d4","#a9a39a"];
  const series = (title,rows,idx,fmt,unit,c,rf=fmt) => {
    const a=rows.map(r=>[r[0],r[idx]]).filter(r=>finite(r[0])&&finite(r[1])).slice(-12);
    const last=a.at(-1), prev=last&&a.find(r=>r[0]===last[0]-1);
    const change=prev?last[1]-prev[1]:null;
    const all=a.map(r=>r[1]),lo=Math.min(...all),hi=Math.max(...all),pad=Math.max((hi-lo)*.15,Math.abs(hi)*.015,.05);
    const x=q=>13+(q-a[0][0])/Math.max(1,last[0]-a[0][0])*190,y=v=>8+(hi+pad-v)/(hi-lo+2*pad)*58;
    const points=a.map((r,i)=>i&&r[0]===a[i-1][0]+1?'<line x1="'+x(a[i-1][0])+'" y1="'+y(a[i-1][1])+'" x2="'+x(r[0])+'" y2="'+y(r[1])+'" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round"/>':"").join("");
    const dots=a.map(r=>'<circle cx="'+x(r[0])+'" cy="'+y(r[1])+'" r="3" fill="'+c+'"><title>'+e(lab(r[0])+": "+fmt(r[1]))+'</title></circle>').join("");
    return '<article class="ch76-trend" data-ch76-count="'+a.length+'"><h4>'+e(title)+'</h4><div class="ch76-reading"><strong>'+e(last?fmt(last[1]):"—")+'</strong><span>'+e(change===null?(last?(a.length===1?"Single model reading":"No adjacent reading"):"No recorded history"):Math.abs(change)<.05?"No change from the last quarter":(change>0?"+":"")+num(change)+" "+unit+" from the last quarter")+'</span></div>'+(last?'<svg viewBox="0 0 260 74" role="img" aria-label="'+e(title+", "+a.map(r=>lab(r[0])+" "+fmt(r[1])).join("; "))+'"><path d="M13 8H203 M13 37H203 M13 66H203" stroke="#324252" stroke-width="1"/>'+[8,66].map(k=>{const v=hi+pad-(k-8)/58*(hi-lo+2*pad);return '<text x="209" y="'+(k+3)+'" fill="#c9d2da" font-size="9">'+e(fmt(v).replace(/^(\D*[\d.,]+).*$/,"$1"))+'</text>'}).join("")+points+dots+'</svg><div class="ch76-axis"><span>'+e(lab(a[0][0]))+'</span><span>'+e(a.length>1?lab(last[0]):"Single reading")+'</span></div>'+(a.length>1&&rf(lo)!==rf(hi)?'<div class="ch76-range">Range '+e(rf(lo))+' – '+e(rf(hi))+'</div>':""):'<div class="ch76-empty">Measured after quarters close.</div>')+'</article>';
  };
  const bars=(title,rows,fmt,scale,subtitle="")=>'<article class="ch76-bars"><h4>'+e(title)+'</h4>'+(subtitle?'<p>'+e(subtitle)+'</p>':"")+rows.filter(r=>finite(r[1])).map((r,i)=>'<div class="ch76-bar"><span>'+e(r[0])+'</span><div class="ch76-track"><i style="width:'+Math.min(100,Math.max(0,Math.abs(r[1])/Math.max(1e-9,scale)*100))+'%;background:'+color[i%color.length]+'"></i></div><b>'+e(fmt(r[1]))+'</b></div>').join("")+'</article>';
  const group=(heading,note,body)=>'<section class="ch76-workspace" aria-label="'+e(heading)+'"><div class="ch76-head"><h3>'+e(heading)+'</h3><span>'+e(note)+'</span></div>'+body+'</section>';
  const grid=(items,cls="")=>'<div class="ch76-grid '+cls+'">'+items.join("")+'</div>';
  function economy(){
    const n=G.n,F=G.F,s=G.S[G.home],H=(n.hist||[]).slice(-12);
    // The head of the page (cpEconH in elections.js) shows the national measures and the budget’s two sides, once.
    // The state report draws its own jobs and household tables, each figure once (econui.js ecState).
    return "";
  }
  let fitKey="";
  function energy(sec){
    if(ENSUB!=="st")return "";
    const E=G.S[G.home].en;
    // Opening grid data is generated in the original renderer on a clone. Read its displayed shares, never regenerate.
    const mix=E?ENS.map(k=>[ENN[k],enPct(E.g,[k])]):Array.from(sec.querySelectorAll("table.tb tbody tr")).map(r=>[r.cells[0]?.textContent.trim(),/^under/.test((r.cells[2]?.textContent||"").trim())?.4:Number.parseFloat(r.cells[2]?.textContent)]).filter(r=>r[0]&&finite(r[1]));
    const H=E?(E.h||[]).slice(-12).map((r,i,a)=>[G.n.q-a.length+1+i,...r]):[];
    const top=[...mix].filter(r=>finite(r[1])).sort((a,b)=>b[1]-a[1])[0],rm=E&&E.rm!=null?Math.round(E.rm*100):null,out=[...sec.querySelectorAll(".kpis .kp.bad small")].some(x=>x.textContent==="Outages");
    // Spare capacity is counted for an ordinary day; in a hot quarter demand jumps past it and the cuts last longer (enDisp in energy.js). Say so, because the spare-capacity figure alone looks fine.
    const V=out?E||enPreviewGrid(G.S[G.home]).en:null,hot=V&&V.hot>.2&&V.rm>=.08;
    const mixSay=top?`${esc(top[0])} supplies ${Math.round(top[1])}% of ${esc(sn(G.home))}’s electricity${rm==null?"":rm<8?", and the reserve is dangerously thin":rm<15?", with a thin reserve":rm>20?", with a comfortable reserve":", with an adequate reserve"}.`:"",thin=rm!=null&&rm<15,P=E||V||enPreviewGrid(G.S[G.home]).en,worst=out||thin?null:enWorst(P,G.S[G.home].pop);fitKey=hot||out||thin?"short":worst?worst.k:"";
    const say=hot?[`Extreme weather has made ${esc(sn(G.home))}’s power cuts longer.`,"There is enough spare capacity for ordinary days, but not for the demand in this weather. More plants, or homes that use less, would shorten the cuts."]:worst?[worst.t,mixSay]:[(out?"Power is out more than usual. ":"")+mixSay,thin?"A hot summer or a plant outage could force rationing.":""];
    const lead=top?`<section class="ch76-lead" aria-label="The grid in one line"><small>The grid now</small><h3>${say[0]}</h3>${say[1]?`<p>${say[1]}</p>`:""}</section>`:"";
    // One picture of the mix: the bar names its large parts, the legend names the parts too small to hold a label.
    const parts=mix.filter(r=>finite(r[1])).map(r=>{const k=ENS.find(x=>ENN[x]===r[0]);return{k,n:r[0],v:r[1],raw:E&&E.g?+E.g[k]||0:r[1],c:ENC[k]||"#8a96a8"}}),tot=parts.reduce((x,r)=>x+r.v,0);
    const says=r=>r.raw>0&&Math.round(r.v)===0?"under 1%":Math.round(r.v)+"%",wide=r=>r.v/tot>=.1,mid=r=>wide(r)&&r.v/tot<.17/* room for the name only in a wide window: figures-desk.css moves it to the legend below 1100px */;
    const stack=tot>0?'<section class="ch76-stack" aria-label="Where the electricity comes from"><div class="ch76-sbar" role="img" aria-label="'+e(parts.map(r=>r.n+" "+says(r)).join(", "))+'">'+parts.filter(r=>r.v>0||r.raw>0).map(r=>'<span class="ch76-seg" data-src="'+r.k+'" style="flex:'+Math.max(r.v,.4).toFixed(3)+';background:'+r.c+'">'+(wide(r)?'<b'+(mid(r)?' class="mid"':"")+'>'+e(r.n)+' '+says(r)+'</b>':"")+'</span>').join("")+'</div><ul class="ch76-legend">'+parts.filter(r=>!wide(r)||mid(r)).map(r=>'<li'+(mid(r)?' class="mid"':"")+'><i style="background:'+r.c+'"></i>'+e(r.n)+' <b>'+says(r)+'</b></li>').join("")+'</ul><small>Starting shares: U.S. Energy Information Administration, 2024 (read 25 December 2026), these six sources only.'+(G.home==="HI"?" Hawaii’s oil-fired power is counted under natural gas, because the game has no oil plants.":"")+' Plants, fuel prices and laws in your game move them from there.</small></section>':"";
    // trends need quarters to measure; on day one the figures above say it all
    if(!H.length)return lead+stack;
    return lead+stack+group("Grid performance",E?(H.length===1?"This quarter":"Last "+H.length+" quarters"):"As your career begins",grid([series("Retail electricity price",H,7,v=>num(v)+"¢/kWh","¢",color[0]),series("Spare capacity",H,8,v=>Math.round(v)+"%","points",color[1],v=>v.toFixed(1)+"%"),series("Carbon emissions",H,9,v=>num(v)+" Mt","Mt",color[2])],"ch76-energy"));
  }
  let scheduled=false;
  function apply(){
    if(typeof G==="undefined"||!G)return;
    const main=document.querySelector('main.view[data-screen="Economy"],main.view[data-screen="Energy"]');
    const sec=main?.querySelector(".economic-report");
    if(!sec||sec.querySelector(".ch76-workspace,.ch76-stack"))return;
    const kind=main.dataset.screen,html=kind==="Economy"?economy():energy(sec);
    if(!html)return;
    sec.dataset.ch76=kind.toLowerCase();
    const nav=sec.querySelector(".subnav");
    if(!nav)return;
    // Keep the native KPI strip first, and keep all native controls, charts and detail cards intact.
    const kpi=sec.querySelector(":scope > .kpis");
    (kpi||nav).insertAdjacentHTML("afterend",html);
    // Spare capacity is told once: the gauge has the figure, and its history stands under the gauge.
    const gb=sec.querySelector(".cpe-gaugebox"),sp=[...sec.querySelectorAll(".ch76-energy .ch76-trend")].find(x=>x.querySelector("h4").textContent==="Spare capacity");if(gb&&sp){sp.classList.add("ch76-spare");gb.append(sp);const k=[...sec.querySelectorAll(".kpis>.kp")].find(x=>x.querySelector("small")?.textContent==="Spare capacity");if(k)sp.append(k)}
    // On day one the note about the inherited grid and its button belong to the headline, not to a strip of their own.
    const open=sec.querySelector(":scope > .en-open"),top=sec.querySelector(".ch76-lead");if(open&&top){top.append(open);const b=open.querySelector(".en-all"),fit=enFitH(fitKey);if(b){const w=document.createElement("div");w.className="ch76-act";b.before(w);w.innerHTML=fit;w.append(b)}}
    // First day: the short briefing fills the space under the empty pipeline, beside the plants.
    const et=kind==="Energy"&&open&&sec.querySelector(".ch59-etop");if(et){const c=x=>[...sec.querySelectorAll(".c")].find(n=>n.querySelector("h3")?.textContent.includes(x)),b=c("Briefing"),l=c("Projects in the pipeline");if(b&&l&&l.parentNode===et)l.after(b);c("Power plants")?.classList.add("en-plants")}
    // What is being built sits with the mix it will change, once: the clock carries cost and delays, so the second list of the same plants goes.
    if(kind==="Energy"){
      const pipe=sec.querySelector(".cpe-pipe"),stack=sec.querySelector(".ch76-stack");
      if(pipe&&stack){
        const s=G.S[G.home],T=enTpl(s),ch=enDraftCh(),can=introOpts().length?T.filter((_,i)=>!enTemplateBlock(i,ch)).length:0;
        const next=document.createElement("section");next.className="ch76-next";next.setAttribute("aria-label","What is coming and what you can change");
        const act=document.createElement("div");act.className="ch76-act";
        act.innerHTML='<h3>What you can change</h3><p>'+(can?can+" ready-made energy "+(can===1?"bill is":"bills are")+" open to you, "+(FEDQ(ch)?"from a carbon price to faster reactor licenses.":"from plant permits to rates."):"You hold no office that can file an energy bill now. You can still read what each one would do.")+'</p>'+enFitH(fitKey)+'<button type="button" class="s en-all" onclick="ENSUB=\'law\';render()">'+(can?"Choose an energy bill":"Read the energy bills")+'</button>';
        // The one thing to press stands beside the headline, on the first screen.
        next.append(pipe);stack.after(next);(top||next).append(act);
        Array.from(sec.querySelectorAll(".c")).find(c=>c.querySelector("h3")?.textContent.includes("Projects in the pipeline"))?.remove();
      }
    }
    // Preserve the native opening explanation beneath the explicitly labeled inherited grid.
    if(kind==="Energy"&&!G.S[G.home].en){
      const note=Array.from(sec.children).find(el=>el.classList.contains("c")&&el.querySelector("h3")?.textContent.includes("Opening grid report"));
      const at=sec.querySelector(".ch76-workspace,.ch76-stack");if(note&&at)at.after(note);
    }
  }
  function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;apply();});}
  window.CH76Workspace = {apply};
  new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
  schedule();
})();
