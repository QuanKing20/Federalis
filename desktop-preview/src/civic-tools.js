"use strict";
// Three read-only views. Each selector belongs to the current page only.
const CivicTools = (() => {
  function panel(anchor, title, options, draw) {
    if (!anchor || !options.length) return;
    const box = document.createElement("section");
    box.className = "civic-panel";
    box.setAttribute("aria-label", title);
    box.innerHTML = '<label>'+esc(title)+'<select aria-label="'+esc(title)+'"></select></label><div class="civic-read" aria-live="polite"></div>';
    const picker = box.querySelector("select");
    for (const [key, name] of options) picker.add(new Option(name, key));
    picker.onchange = () => {box.lastElementChild.innerHTML = draw(picker.value)};
    picker.onchange();
    if (tab==="People" || (tab==="Executive" && G.off!==2)) {
      const fold=document.createElement("details");
      fold.className="capitol-lookup";
      const button=document.createElement("summary");
      button.textContent=title;
      fold.append(button,box);
      anchor.after(fold);
    } else anchor.after(box);
  }
  function committees(view) {
    if (!view.querySelector(".people-directory")) return;
    const list = [];
    // The directory also switches chamber in place. Include chamber names in the independent lookup.
    const order = [PCH, ...CHALL.filter(ch => ch !== PCH)];
    for (const ch of order) {
      if (!G.cm?.[ch]?.length || !members(ch).length) continue;
      for (const c of G.cm[ch]) list.push([CHN[ch]+" · "+c.nm, c]);
    }
    panel(view.querySelector(":scope > .scene"), "Committee seats", list.map(([n],i)=>[i,n]), key => {
      const c = list[key][1], roster = c.mem.map(id => who(id)).filter(Boolean);
      const party = m => m.aff==="I" ? "I" : m.p;
      const chair = roster.find(m => m.id === c.chair);
      const bars = ["D","R","I"].map(p => {
        const n = roster.filter(m=>party(m)===p).length;
        return n ? '<span data-party="'+p+'" style="flex:'+n+'">'+n+' '+p+'</span>' : "";
      }).join("");
      return '<div class="civic-coalition">'+bars+'</div><div><strong>Chair · '+esc(chair ? chair.nm : "Vacant")+'</strong><br>'+roster.length+' seats filled · '+(roster.some(m=>m.P)?"You sit here":"You are off this committee")+'</div>';
    });
  }
  function bench(view) {
    if (!G.ct?.sc) return;
    const rows = sitting(CTV);
    const balance = [["lib","Liberal"],["mid","Centrist"],["con","Conservative"]]
      .map(([k,label])=>label+" "+rows.filter(j=>phBand(j.ph)===k).length).join("  /  ");
    const options = Object.keys(ARGS).map(k=>[k,ARGS[k]]);
    panel(view.querySelector(".court-nav"), "Judicial approach", options, key => {
      const group = rows.filter(j=>j.me===key), count = group.length;
      const marks = rows.map((j,i)=>'<i class="'+(i<count?"hit":"")+'"></i>').join("");
      return '<div><strong>'+count+' of '+rows.length+' sitting justices</strong><div class="civic-dots" aria-hidden="true">'+marks+'</div></div><div class="civic-names"><small class="bench-counts">'+balance+'</small>'+(count?group.map(j=>esc(j.nm)).join(" · "):"No sitting justice favors this approach.")+'</div>';
    });
  }
  function departments(view) {
    if (!G.ex?.ag) return;
    const names = {edu:"Education",hlt:"Health",inf:"Transportation",wel:"Labor",hou:"Housing",com:"Commerce",jus:"Justice"};
    const pairs = ags("S").map(a=>[a,agOf("F",a.id)]).filter(pair=>pair[1]);
    if (!pairs.length) return;
    panel(view.querySelector(".xhero") || view.querySelector(":scope > .scene"), "Agency comparison",
      [["perf","Performance"],["stf","Staffing"],["mor","Morale"]], key => {
        const row = (name,a) => '<div><span>'+name+'</span><i><b style="width:'+Math.min(100,Math.max(0,a))+'%"></b></i><strong>'+Math.round(a)+'</strong></div>';
        return '<div class="civic-agencies">'+pairs.map(([s,f])=>'<div><strong>'+esc(names[s.id]||s.id)+'</strong>'+row(esc(G.home),s[key])+row("US",f[key])+'</div>').join("")+'</div>';
      });
  }
  function install() {
    const view=document.getElementById("main-content");
    if (!view || view.dataset.screen!==tab || !G || MN.on || view.querySelector(".civic-panel")) return;
    if (tab==="Executive") departments(view);
    if (tab==="People") committees(view);
    if (tab==="Courts") bench(view);
  }
  return {install};
})();
