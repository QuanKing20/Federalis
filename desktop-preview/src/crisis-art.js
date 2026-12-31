"use strict";
// Hand-drawn spot art for non-character documents only. Vote and relief
// graphics read the same membership and accounting inputs as the simulation.
const CrisisArt=(()=>{
  const navy="#0d2135",slate="#234564",blue="#397198",sky="#90bdcf",paper="#fff3d6",gold="#e7b361",red="#b44e39";
  const path=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>';
  const rect=(c,x,y,w,h,r=0)=>'<rect fill="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
  const dot=(c,x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
  const lines=(x,y)=>repeat(5,i=>rect(i===0?navy:sky,x,y+8*i,i===4?37:58,i===0?5:3));
  const trial=rect(blue,0,0,220,156)+path(slate,"M0 67L116 0h104v156H0Z")+
    '<g transform="rotate(6 133 72)">'+rect(navy,86,21,100,124)+rect(gold,79,14,100,124)+rect(paper,70,9,100,124)+lines(87,26)+lines(87,74)+path(red,"M143 111h15l3 27-10-6-10 6z")+dot(gold,150,105,16)+dot(red,150,105,12)+path(paper,"M150 96l2 6h7l-6 4 2 7-5-4-6 4 3-7-6-4h7z")+'</g>'+
    rect(navy,10,132,119,16,5)+rect(gold,20,126,100,7,3)+rect(slate,25,114,90,12,4)+
    '<g transform="rotate(-31 67 86)">'+rect(navy,65,79,145,17,8)+rect(gold,99,80,7,15)+rect(blue,109,82,91,4,2)+rect(navy,40,51,50,71,5)+rect(slate,44,58,16,59)+rect(gold,37,61,56,6)+rect(gold,37,108,56,6)+rect(navy,32,44,65,16,5)+rect(sky,39,47,28,4,1)+rect(navy,32,115,65,15,5)+'</g>';
  const relay=path(blue,"M0 0h220v156H0z")+dot(gold,110,58,41)+dot(paper,110,58,30)+
    repeat(3,i=>'<g fill="none" stroke="'+(i===2?sky:paper)+'" stroke-width="5"><path d="M'+(76-i*18)+' '+(35-i*12)+'q-'+(20+i*12)+' '+(23+i*12)+' 0 '+(46+i*24)+'"/><path d="M'+(144+i*18)+' '+(35-i*12)+'q'+(20+i*12)+' '+(23+i*12)+' 0 '+(46+i*24)+'"/></g>')+
    path(navy,"M0 156V112l24 4 32-12 38 12 45-13 31 11 50-20v62z")+
    path(sky,"M110 49L76 156h9l25-78 25 78h9zM90 112l40 33 4-4-41-35zm40 0-40 33-4-4 41-35zM99 95h22v6H99zM92 119h36v6H92z")+dot(red,110,57,13)+dot(paper,110,57,6);
  const kit=path(slate,"M0 0h220v156H0z")+path(blue,"M0 0h143L0 114z")+
    repeat(4,i=>path(sky,"M"+(22+i*52)+" 19l-17 25h5l17-25z"))+
    rect(navy,68,28,84,33,8)+rect(paper,79,36,62,20,3)+rect(navy,26,50,176,91,8)+rect(gold,19,45,176,90,7)+rect(red,19,49,176,82,6)+
    rect(navy,19,76,176,5)+rect(sky,36,68,15,20,2)+rect(sky,163,68,15,20,2)+dot(navy,107,89,34)+rect(paper,99,66,16,46)+rect(paper,84,81,46,16)+
    path(blue,"M0 140l23-6 24 6 24-6 26 6 32-6 30 6 31-6 30 6v16H0z")+repeat(6,i=>rect(sky,i*39+2,144+(i%2)*5,23,3,1));
  const art=k=>'<svg aria-hidden="true" class="ca-ink" viewBox="0 0 220 156">'+({trial,relay,kit})[k]+'</svg>';
  const datum=(title,value)=>'<div class="ca-datum"><span>'+esc(title)+'</span><strong>'+esc(String(value))+'</strong></div>';
  function trialCard(i){
    const ch=impCh(i.l)[1],n=members(ch).filter(m=>m&&m.p).length;
    const need=Math.ceil(2*n/3);
    return datum(CHN[ch]+" trial",qlab(i.tq))+(n?'<div class="ca-votes" aria-hidden="true">'+repeat(n,j=>'<i'+(j<need?' class="ca-needed"':'')+'></i>')+'</div>'+datum("Votes needed to convict",need+" of "+n):"");
  }
  function panel(host,key,heading,body){
    if(!host||host.querySelector(".ca-card"))return;
    const block=document.createElement("section");
    block.className="ca-card";block.dataset.case=key;
    block.innerHTML=art(key)+'<div class="ca-title">'+esc(heading)+'</div><div class="ca-data">'+body+'</div>';
    const poster=host.closest(".bst")?.querySelector(":scope > .bst-print");
    if(poster){
      poster.replaceChildren(block);
      poster.classList.add("ca-paper");
    }else{
      block.classList.add("ca-wide");
      host.querySelector(".da-print")?.remove();
      host.prepend(block);
    }
  }
  function decision(view){
    for(const button of view.querySelectorAll("button[onclick^='inboxAct(']")){
      const id=Number(button.getAttribute("onclick").match(/^inboxAct\((\d+)/)?.[1]);
      const item=G.inbox.find(x=>x.id===id&&x.k==="exec");
      if(!item)continue;
      const host=button.closest(".it,.bst-t");
      if(!host||host.closest(".bst")?.querySelector(".ca-card")||host.querySelector(".ca-card"))continue;
      const trial=G.ex.imp;
      if(item.sub==="imp"&&trial?.st==="trial"&&trial.l===item.l){
        panel(host,"trial","Impeachment",trialCard(trial));
      }else if(["dis","fda"].includes(item.sub)){
        const d=G.ex.dis.find(x=>x.id===item.did);
        if(!d)continue;
        const costs=item.sub==="fda"?[["Full aid",1],["Partial aid",.5]].map(([label,f])=>
          datum(label,moneyM(drfCost(d,f)))+'<div class="ca-cost"><i style="width:'+100*f+'%"></i></div>').join(""):
          datum("Eligible damage",moneyM(drfLoss(d)))+datum("Emergency term",emWords(emDur(d.st)));
        panel(host,"kit",d.kind+" · "+sn(d.st),costs);
      }
    }
  }
  function active(view){
    const l=exLv(),e=l&&emOn(l),i=G.ex.imp;
    const anchor=view.querySelector(".xhero")||view.querySelector(".xg-wrap");
    if(!anchor)return;
    if(i&&i.st==="trial"&&i.l===l&&!view.querySelector('[data-case="trial"]')){
      const block=document.createElement("div");
      block.className="ca-status";anchor.after(block);
      panel(block,"trial",i.d?"Defense presented":"Trial pending",trialCard(i));
    }
    if(!e||view.querySelector(".ca-live"))return;
    const live=document.createElement("section");
    live.className="ca-live ca-status";
    const review=e.nat&&e.rv!=null&&e.rv<e.q1?datum("Next review",qlab(e.rv)):"";
    live.innerHTML=art("relay")+'<div class="ca-title">'+esc(e.k)+' emergency</div>'+datum("Declared",qlab(e.q0))+review+datum("Expires",qlab(e.q1));
    const prior=view.querySelector(".xm-em");
    if(prior){prior.before(live);prior.textContent="Orders issued under these powers end when the emergency expires unless extended."}
    else anchor.after(live);
  }
  // Only draw a verdict when the bulletin has already published the tally.
  function verdict(view){
    const trial=G.ex.imp;
    if(!trial||trial.st!=="done"||trial.tq==null||trial.end!==G.n.q)return;
    const entry=G.news.find(e=>e.q===dt()&&e.h.includes(G.me.nm)&&/is (acquitted at trial|convicted and removed from office)/.test(e.h));
    const match=entry?.b?.match(/(\d+) to convict, (\d+) to acquit/);
    if(!match)return;
    const yes=Number(match[1]),no=Number(match[2]),total=yes+no,needed=Math.ceil(total*2/3);
    if(!total)return;
    const modal=document.querySelector('.mm[data-mood="removed"] .mmt-lead');
    const target=modal||view.querySelector(".xhero");
    if(!target||document.querySelector(".ca-verdict"))return;
    const el=document.createElement("section");el.className="ca-verdict";
    el.setAttribute("aria-label","Trial result");
    el.innerHTML='<div><strong>'+(yes>=needed?"Convicted":"Acquitted")+'</strong><span>'+yes+' to convict · '+no+' to acquit</span><span>'+needed+' needed to convict</span></div><div class="ca-roll" aria-hidden="true"><i style="width:'+100*yes/total+'%"></i><b style="left:'+100*needed/total+'%"></b></div>';
    if(modal)modal.replaceChildren(el);else target.after(el);
  }
  function install(){
    if(typeof document==="undefined"||!G||MN.on||!G.ex||!["Executive","Office"].includes(tab))return;
    const view=document.getElementById("main-content");
    if(!view||view.dataset.screen!==tab)return;
    verdict(view);
    decision(view);
    if(tab==="Executive")active(view);
  }
  return {install};
})();
