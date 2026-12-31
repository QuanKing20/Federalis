"use strict";
// Illustrated navigation for the federal executive. These are spot illustrations
// of the instruments of office. No place names or data are baked into the art.
const PresidentDesk=(()=>{
 const ink="#0e2033",navy="#1b3853",blue="#3c6580",sky="#92b8c6",paper="#fff2d4",gold="#e7b869",rust="#ab533e",jade="#669b92";
 const r=(x,y,w,h,c,a=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+a+'" fill="'+c+'"/>';
 const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const dot=(x,y,a,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+a+'" fill="'+c+'"/>';
 const g=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>';
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
 const page=r(0,0,52,69,paper,1)+r(7,9,25,4,navy)+times(7,i=>r(7,19+i*5,i%3===2?27:38,2,sky));
 const chair=(x,y)=>g("translate("+x+" "+y+")",r(0,0,28,34,ink,7)+r(3,3,22,21,rust,5)+r(5,4,18,3,gold,1)+r(3,21,22,2,navy));
 const cabinet=r(0,0,200,90,navy)+times(5,i=>r(15+i*36,-5,26,43,sky)+r(26+i*36,0,3,44,navy)+r(15+i*36,10,26,3,navy)+p("M"+(15+i*36)+" 29l26-16v24h-26z",blue))+
 r(0,36,200,5,gold)+times(5,i=>chair(i*36+14,21))+p("M15 46H185L214 90H-14Z",ink)+p("M20 46H180L210 87H-10Z",gold)+p("M24 49H176L203 85H-3Z",rust)+p("M46 51H154L174 82H26Z",navy)+
 times(3,i=>g("translate("+(52+i*39)+" 54)",r(0,0,18,9,paper)+r(3,3,11,1,blue)))+chair(15,65)+chair(157,65)+p("M81 75h39l-4-12H85Z",ink)+r(85,65,31,8,gold)+r(91,68,19,2,rust);
 const chamber=r(0,0,200,90,blue)+times(7,i=>r(i*31,0,12,46,sky)+r(i*31+2,0,3,46,paper)+r(i*31-3,36,18,7,navy))+
 r(66,0,68,42,ink)+times(11,i=>r(71+i*5.4,0,3,36,navy))+circleSeal()+r(63,38,74,14,gold)+r(67,41,66,11,rust)+p("M0 47H200V90H0Z",navy)+
 p("M58 48h84l10 9H48Z",sky)+p("M87 40h26l-2 25H89Z",ink)+r(85,39,30,4,paper)+r(92,45,16,14,rust)+
 times(3,j=>times(8,i=>g("translate("+(2+i*25)+" "+(51+j*13+9*Math.sin(i*3.14/7))+") rotate("+(3.5-i)*5+")",r(0,0,21,12,ink,2)+r(0,0,21,3,gold)+r(3,4,15,5,rust))));
 function circleSeal(){return dot(100,17,14,gold)+dot(100,17,11,ink)+p("M100 8l2 6h7l-6 4 2 7-5-4-5 4 2-7-6-4h7z",paper)}
 const ledger=r(0,0,200,90,jade)+p("M0 0H186L69 90H0Z",blue)+g("translate(40 -6) rotate(12)",r(-7,-8,99,103,ink,5)+r(0,0,85,95,paper)+r(9,7,53,4,navy)+times(9,i=>r(8,18+i*8,69,1,sky))+times(4,i=>r(27+i*15,18,1,67,sky))+times(5,i=>r(12,22+8*i,10,2,blue)+r(32,22+8*i,7,2,rust)))+
 g("translate(114 7) rotate(-7)",r(0,0,57,77,ink,5)+r(5,6,47,15,sky,2)+times(4,i=>r(12+10*i,9,6,9,navy,1))+times(16,i=>r(6+i%4*12,26+Math.floor(i/4)*12,9,9,i%4===3?rust:paper,1)))+
 times(2,i=>times(4+i*3,j=>r(66+i*25,82-j*5,23,4,j%2?paper:gold,2)));
 const orders=r(0,0,200,90,rust)+p("M0 0H190L92 90H0Z",navy)+g("translate(28 1) rotate(-8)",r(-5,-5,119,111,ink)+r(0,0,107,102,gold)+g("translate(7 8) scale(1.5)",page)+dot(74,64,12,rust)+dot(74,64,8,gold))+
 g("translate(157 -5) rotate(39)",r(0,0,13,81,ink,4)+r(2,1,3,72,sky)+r(0,61,13,4,gold)+p("M0 78h13L6 99Z",gold)+r(5,80,2,13,ink))+
 r(151,45,27,12,gold,3)+r(144,55,41,25,ink,4)+r(148,59,8,16,sky,2)+r(158,61,22,12,blue,2);
 const agency=r(0,0,200,90,sky)+p("M0 57L111 0H200V90H0Z",blue)+g("translate(48 2) rotate(8)",r(-4,0,104,100,ink,5)+r(3,7,90,85,paper)+r(28,0,39,12,gold,3)+times(5,i=>r(13,23+11*i,61,4,sky)+r(13,23+11*i,[33,56,23,48,28][i],4,navy)))+
 g("rotate(-40 139 47)",r(134,53,11,52,ink,3)+r(134,70,11,6,gold)+dot(139,37,28,ink)+dot(139,37,23,gold)+dot(139,37,20,navy)+p("M124 37l10 10 19-20-4-5-15 15-6-5z",paper));
 const images={cabinet,prog:chamber,ord:orders,bud:ledger,agency};
 const picture=id=>'<svg class="potus-print" viewBox="0 0 200 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'+images[id]+'</svg>';
 function seatBars(budget){
   return '<section class="potus-votes" aria-label="'+(budget?"Budget support":"Party strength")+'">'+["USH","USS"].map(ch=>{
     const b=budget?.ch?.[ch],m=members(ch),total=b?b.tot:m.length;
     if(!total)return "";
     const count=b?b.y:m.filter(a=>a.p===G.me.p).length;
     const goal=b?b.need:Math.floor(total/2)+1;
     return '<div><b>'+CHN[ch]+'</b><span>'+count+' of '+total+(b?" in favor":" in your party")+'</span><i><u style="width:'+100*count/total+'%"></u><em style="left:'+100*goal/total+'%"></em></i><small>'+goal+(b?" needed":" for a majority")+'</small></div>';
   }).join("")+'</section>';
 }
 function drawSection(el,key){
   const body=el.querySelector(".xg-acc-b");
   if(!body||!el.open||!body.children.length||body.querySelector(".potus-back"))return;
   const back=document.createElement("button");back.type="button";back.className="potus-back s";back.textContent="↑ White House desk";
   back.onclick=()=>jump(document.querySelector('.potus-rail button[data-route="'+key+'"]'));
   body.prepend(back);
   if(key==="prog")back.insertAdjacentHTML("afterend",seatBars(null));
   if(key==="bud"&&G.ex.bud?.st==="draft"&&G.ex.bud.tally?.ch){
     back.insertAdjacentHTML("afterend",seatBars(G.ex.bud.tally));
     for(const line of body.querySelectorAll(".stp")){
       const k=line.querySelector("button")?.getAttribute("onclick")?.match(/bSet\('([^']+)'/)?.[1];
       const n=G.ex.bud.req[k];if(!Number.isFinite(n))continue;
       line.insertAdjacentHTML("beforeend",'<i class="potus-change" aria-hidden="true"><u style="left:'+Math.min(50,50+n*12.5)+'%;width:'+Math.abs(n*12.5)+'%;background:'+(n<0?"#df9679":"#85cfbd")+'"></u></i>');
     }
   }
   if(key==="ord"){
     for(const el of body.querySelectorAll(".ordc")){
       const meter=el.querySelector(".au i");if(!meter)continue;
       const value=parseFloat(meter.style.width);if(!Number.isFinite(value))continue;
       const gauge=document.createElement("span");gauge.className="potus-gauge";
       gauge.style.setProperty("--level",Math.max(0,Math.min(100,value))+"%");
       gauge.setAttribute("aria-hidden","true");
       gauge.innerHTML="<b>"+value+"%</b><small>Authority</small>";el.prepend(gauge);
     }
   }
 }
 function jump(target){
   if(!target)return;
   if(target.tagName!=="BUTTON")target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:"start",behavior:"instant"});
 }
 function install(){
   if(typeof document==="undefined"||!G||MN.on||G.off!==2)return;
   const view=document.getElementById("main-content");
   if(!view||view.dataset.screen!==tab)return;
   if(tab==="Office"){
     const index=view.querySelector(".rec-index");
     if(!index||index.querySelector(".potus-link"))return;
     for(const btn of index.querySelectorAll("button"))if(btn.textContent==="District")btn.textContent="Nation";
     const link=document.createElement("button");link.className="potus-link";link.type="button";link.textContent="White House →";
     link.onclick=()=>{tab="Executive";render()};index.append(link);
     return;
   }
   if(tab!=="Executive"||view.querySelector(".potus-rail"))return;
   const anchor=view.querySelector(".xg-a .xhero"),compare=view.querySelector(".civic-panel");
   if(!anchor||!compare)return;
   const nav=document.createElement("nav");nav.className="potus-rail";nav.setAttribute("aria-label","White House desk");
   const rows=ags("F"),acting=rows.filter(a=>!headOf(a)).length;
   const count=G.ex.ord.filter(o=>o.st==="active"&&o.l==="F"&&o.kind==="order").length;
   const pending=G.bills.filter(b=>b.req&&b.lvl==="F"&&b.st!=="dead"&&b.st!=="law").length;
   const refs={cabinet:view.querySelector(".graphics-cabinet,#xga-c"),agency:compare};
   for(const key of ["prog","bud","ord"]){
     const el=view.querySelector('.xg-levers details[ontoggle*="'+key+'"]');
     if(!el)continue;
     refs[key]=el;
     el.addEventListener("toggle",()=>drawSection(el,key));
     drawSection(el,key);
   }
   const info=[["cabinet","Cabinet",acting?acting+(acting===1?" acting head":" acting heads"):"All posts filled"],["prog","Congress",pending+(pending===1?" request":" requests")],["ord","Orders",count+" in force"],["bud","Budget",refs.bud?"FY "+G.ex.bud.fy:"Opens in Q3"],["agency","Agencies","Compare "+rows.length]];
   nav.innerHTML=info.map(([key,name,stat])=>'<button type="button" data-route="'+key+'" '+(!refs[key]?"disabled":"")+'>'+picture(key)+'<span><strong>'+name+'</strong><small>'+esc(stat)+'</small></span></button>').join("");
   const agency=nav.querySelector('[data-route="agency"]');
   compare.classList.add("potus-compare");compare.hidden=true;agency.setAttribute("aria-expanded","false");
   for(const btn of nav.querySelectorAll("button")){
     btn.onclick=()=>{
       const key=btn.dataset.route,el=refs[key];
       if(key==="agency"){compare.hidden=!compare.hidden;agency.setAttribute("aria-expanded",String(!compare.hidden));return}
       if(el.tagName==="DETAILS"){
         el.open=true;
         // Run the game's lazy renderer before scrolling to the opened workspace.
         xgTog(key,el);drawSection(el,key);jump(el.querySelector("summary"));
       }else jump(el);
     };
   }
   // On small desktops the pending choice and its tab list take priority.
   // Keep the comparison next to its toggle in visual and keyboard order.
   const desk=view.querySelector(".xg-a .xg-desk");
   if(desk && window.matchMedia("(max-width:900px)").matches)desk.append(nav,compare);
   else anchor.after(nav);
 }
 return {install};
})();
