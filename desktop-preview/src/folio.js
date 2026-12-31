"use strict";
// Spot illustrations use only geometry and the print palette. The game's registered
// location studies stay separate, so there is no lettering baked into a picture.
const Folio=(()=>{
 const ink="#102339",blue="#335475",sky="#8eb5c9",paper="#fff1ce",gold="#f1bd67",red="#bb5742",mint="#84b9a3";
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const group=(tr,s)=>'<g transform="'+tr+'">'+s+'</g>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
 const sheet=rect(33,9,54,65,paper,2)+rect(41,17,24,4,blue)+repeat(6,i=>rect(41,28+6*i,i%3===2?24:38,2,sky));
 const nib=group("rotate(35 82 42)",rect(78,1,10,53,ink,3)+rect(79,3,3,47,sky)+rect(78,12,10,4,gold)+rect(78,49,10,4,gold)+path("M78 54h10l-5 16z",gold)+rect(82,57,2,8,ink));
 const seal=path("M67 53l-8 26 9-4 5 6 5-22 6 22 5-6 9 4-10-26z",red)+circle(78,49,17,gold)+circle(78,49,13,red)+path("M78 38l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z",paper);
 const ballot=rect(20,39,80,36,blue,3)+path("M20 39l9-12h62l9 12z",sky)+rect(35,32,50,3,ink)+group("rotate(-8 60 30)",rect(43,2,34,32,paper)+path("M49 16l8 9 15-15-3-3-12 11-5-5z",mint))+rect(20,39,80,5,ink)+rect(39,50,42,17,paper,2)+rect(43,55,34,2,blue)+rect(43,60,25,2,blue);
 const file=path("M14 22h32l8 7h49v44H14z",gold)+group("translate(-4,-8)",sheet)+path("M15 35h95l-8 39H21z",blue)+path("M15 35h95l-2 7H16z",sky)+rect(43,47,38,15,ink,2)+rect(46,49,32,10,paper,1)+rect(51,53,22,2,blue);
 const calendar=rect(22,14,76,60,paper,4)+rect(22,14,76,16,red,3)+repeat(5,i=>rect(30+i*14,7,4,16,ink,2))+repeat(15,i=>rect(30+i%5*13,36+Math.floor(i/5)*12,9,8,i===8?red:sky,1))+circle(89,57,20,ink)+circle(89,57,16,gold)+path("M87 45h4v11l7 5-2 3-9-6z",ink);
 const sound=rect(12,18,96,54,blue,5)+rect(17,23,86,44,ink,3)+repeat(6,i=>rect(24+13*i,29,3,32,sky,1)+rect(20+13*i,[42,32,49,37,53,39][i],11,7,i===1||i===4?gold:paper,1))+repeat(13,i=>rect(22+6*i,12-(i%3)*2,3,3+(i%3)*2,i<9?mint:gold));
 const bench=rect(28,64,68,9,ink,3)+rect(35,59,54,6,gold,2)+group("rotate(-28 56 38)",rect(42,33,65,10,ink,5)+rect(64,34,38,3,sky)+rect(25,15,28,44,blue,4)+rect(20,11,38,10,ink,3)+rect(20,53,38,10,ink,3)+rect(24,22,30,4,gold)+rect(24,48,30,4,gold)+rect(29,26,6,22,sky));
 const mic=rect(56,45,8,25,ink)+rect(35,68,50,6,ink,3)+rect(37,30,46,28,blue,12)+rect(40,25,40,28,sky,12)+rect(44,5,32,44,paper,13)+repeat(5,i=>rect(44,15+i*6,12,3,blue,1)+rect(64,15+i*6,12,3,blue,1))+repeat(3,i=>path("M"+(31-8*i)+" 18l-4 9 4 10h-4l-4-10 4-9z",gold))+repeat(3,i=>path("M"+(89+8*i)+" 18l4 9-4 10h4l4-10-4-9z",gold));
 const book=repeat(3,i=>group("translate("+(i===1?11:3)+" "+(i*19)+")",rect(16,17,79,20,ink,4)+rect(26,20,69,13,paper)+rect(28,25,65,2,sky)+rect(16,17,16,20,i===1?red:blue,3)+rect(21,19,3,16,gold)))+path("M77 20h10v27l-5-5-5 5z",red);
 const issue=group("rotate(-8 60 42)",sheet)+group("rotate(6 60 42)",sheet)+rect(43,27,24,22,blue)+circle(59,33,4,gold)+path("M43 49l8-11 5 5 5-4 6 10z",mint);
 const notice=path("M11 25l48-22 50 22v48H11z",gold)+group("translate(0,1)",sheet)+path("M11 25l49 31 49-31v48H11z",blue)+path("M11 73l49-30 49 30z",sky)+circle(60,50,9,red)+circle(60,50,4,gold);
 const drawings={sound,file,calendar,ballot,bench,mic,book,issue,notice,writing:sheet+nib,
   signed:sheet+seal,veto:sheet+group("rotate(-16 60 45)",rect(30,35,64,21,red,2)+rect(34,39,56,13,paper)+rect(39,43,46,5,red)),
   win:ballot+group("translate(21,1) scale(.83)",seal),loss:group("rotate(-10 55 42)",notice)+circle(88,58,16,ink)+rect(78,56,20,4,paper),
   budget:repeat(3,i=>repeat([3,6,9][i],j=>rect(13+31*i,68-j*6,28,5,j%3?gold:paper,2)))+rect(9,74,102,3,ink)};
 function art(key){
   if(!Object.hasOwn(drawings,key))return "";
   return '<svg class="folio-art" data-print="'+key+'" viewBox="0 0 120 84" aria-hidden="true" focusable="false">'+
     '<ellipse cx="60" cy="75" rx="51" ry="5" fill="#091422" opacity=".35"/>'+drawings[key]+'</svg>';
 }
 // Each handbook topic links to other playable systems. Scene keys are from
 // assets/scenes/accuracy.json, including the named source for every place.
 const rooms={office:"legislative-office",stories:"news-room",people:"people-hall",elections:"campaign-hq",chamber:"legislative-chamber",draft:"drafting-room",laws:"law-library",exec:"governor-office",courts:"judicial-chamber",justice:"justice-institution",nation:"national-atlas",economy:"economic-office",energy:"power-grid",press:"press-desk",history:"archives"};
 const topics={
 office:["calendar","Plan your quarter","s-stories","s-draft"],stories:["notice","Read a case","s-people","s-press"],
 people:["file","Find an ally","s-chamber","s-elections"],elections:["ballot","Stand for election","candidacy","campaign"],
 chamber:["bench","Count the votes","s-draft","s-laws"],draft:["writing","Write a bill","s-chamber","s-laws"],
 laws:["signed","Trace a law","s-chamber","s-courts"],exec:["budget","Run a department","s-economy","s-laws"],
 courts:["bench","Review a ruling","s-laws","s-justice"],justice:["file","Track a case","s-courts","s-laws"],
 nation:["issue","Compare states","s-economy","s-energy"],economy:["budget","Read the figures","s-energy","s-exec"],
 energy:["budget","Check the grid","s-economy","s-laws"],press:["mic","Follow a story","s-stories","s-elections"],
 history:["book","Read your record","s-laws","s-elections"],
 "walk-law":["writing","Follow your bill","s-draft","s-chamber"],floor:["bench","Before the vote","s-people","s-chamber"],
 candidacy:["ballot","Getting on the ballot","s-elections","campaign"],campaign:["mic","Reach voters","s-people","s-press"],
 slots:["calendar","Spend your time","s-office","s-stories"]};
 function room(id){
   const key=id.replace(/^s-/,"");
   if(key==="office"&&G)return G.off===2?"president-office":G.off===1?"governor-office":G.off<0?"citizen-office":G.off===5?"senate-office":G.off===4?"house-office":"legislative-office";
   if(key==="exec"&&G?.off===2)return "president-office";
   return rooms[key]||({"walk-law":"drafting-room",floor:"legislative-chamber",slots:"citizen-office",campaign:"campaign-hq",candidacy:"people-hall"})[key];
 }
 function crosslinks(id){
   const t=topics[id.replace(/^s-/,"")];
   if(!t)return "";
   const links=t.slice(2).map(k=>{
     const topic=GT.find(q=>q.id===k);
     return topic?'<button class="s" type="button" onclick="gGo(\''+k+'\')">'+esc(topic.t)+' →</button>':"";
   });
   return '<aside class="folio-links" aria-label="Related handbook topics">'+art(t[0])+'<strong>'+t[1]+'</strong>'+links.join("")+'</aside>';
 }
 function place(host,key){
   if(!host||host.querySelector(".folio-art"))return;
   host.classList.add("folio-host");
   host.insertAdjacentHTML("afterbegin",art(key));
 }
 function steps(host,labels){
   if(!host||host.querySelector(".folio-path"))return;
   host.insertAdjacentHTML("beforeend",'<ol class="folio-path" aria-label="Possible next steps">'+labels.map(([key,label],i)=>'<li'+(i?'':' aria-current="step"')+'>'+art(key)+'<span>'+label+'</span></li>').join("")+'</ol>');
 }
 function install(){
   if(typeof document==="undefined"||!document.querySelector)return;
   if(MN.on){
     place(document.querySelector(".settings-pane > h2"),"sound");
     place(document.querySelector(".load-none"),"file");
     place(document.querySelector(".slot-ask"),"notice");
     return;
   }
   if(!G)return;
   place(document.querySelector(".svp > h2"),"file");
   place(document.querySelector(".adv-t"),"calendar");
   place(document.querySelector(".svc-ask"),"notice");
   if(tab==="Draft"){
     const title=document.querySelector(".dfconf .dff-t");
     if(title)steps(title,[["writing","File"],["bench","Committee"],["ballot","Floor vote"],["signed","Enactment"]]);
   }
   if(tab==="Elections"){
     const card=document.querySelector(".cd-step-t");
     if(card&&CD.ask==="none")place(card,"loss");
     else if(card)steps(card,[["writing","Declare"],["mic","Campaign"],["ballot",NEXTY()+" election"]]);
   }
   const m=G.mm?.[0],h=document.querySelector(".mmh");
   if(m&&h&&!h.querySelector(".folio-art")){
     const k=String(m.k),icon=/^veto/.test(k)?"veto":/^law/.test(k)?"signed":/^office|^primwin|^nompres/.test(k)?"win":/^(?:lose|primlose)/.test(k)?"loss":/^removed/.test(k)?"bench":/^pass/.test(k)?"writing":"issue";
     h.dataset.event=icon;
     const badge=h.querySelector(".mmh-seal");
     if(badge)badge.remove();
     h.insertAdjacentHTML("afterbegin",'<div class="folio-mark">'+art(icon)+'</div>');
   }
 }
 return {install,room,crosslinks};
})();
