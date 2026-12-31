"use strict";
// Small flat-ink document illustrations, independent of party and character art.
const DecisionArt=(()=>{
  const slate="#18334a",blue="#40728e",light="#9fbfca",paper="#fff6df",gold="#e5ad51",red="#ac4938",green="#386755";
  const shape=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>';
  const dot=(fill,x,y,r)=>'<circle fill="'+fill+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const rules=(n,w=34)=>Array.from({length:n},(_,i)=>shape(blue,"M0 "+i*6+"h"+w+"v2H0Z")).join("");
  const block=(x,y,s,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+s+'</g>';
  const coin=(x,y)=>dot(slate,x+2,y+2,13)+dot(gold,x,y,13)+dot(red,x,y,10)+dot(gold,x,y,8)+shape(paper,"M"+(x-1)+" "+(y-6)+"h2v12h-2z");
  const page=shape(slate,"M0 0h45l10 11v55H0z")+shape(paper,"M2 2h42l9 10v52H2z")+shape(light,"M44 2v11h9z")+block(9,18,rules(5,36));
  const envelope=shape(slate,"M0 0h74v48H0z")+shape(light,"M2 2h70v43H2z")+shape(paper,"M2 46l30-26h10l30 26z")+shape(blue,"M0 0h74L37 31z")+shape(paper,"M2 2h70L37 27z")+dot(red,37,27,8)+dot(gold,37,27,4);
  const plate={
    diplomacy:dot(slate,61,43,37)+dot(blue,61,43,34)+shape(light,"M30 30L44 15L53 19L54 29L63 35L54 41L43 39L41 46L34 40ZM47 47L59 46L69 53L56 69L52 59ZM65 18L83 23L87 33L80 38L76 32L68 37L66 43L79 42L75 59L68 56L61 40L66 31L61 25Z")+shape(slate,"M91 14H96V77H91ZM84 72H104V79H84Z")+shape(paper,"M96 16Q105 10 115 16T134 16V42Q125 48 115 42T96 42Z")+shape(red,"M96 33Q105 27 115 33T134 33V42Q125 48 115 42T96 42Z")+dot(gold,93,13,5),
    interview:block(10,27,page,-15)+shape(slate,"M75 28a16 16 0 0 1 32 0v15a16 16 0 0 1-32 0ZM88 61h6v16h-6zM71 75h40v5H71z")+shape(gold,"M79 28a12 12 0 0 1 24 0v14a12 12 0 0 1-24 0Z")+shape(slate,"M66 37h5v6a20 20 0 0 0 40 0v-6h5v6a25 25 0 0 1-50 0ZM77 27h13v3H77zM77 35h13v3H77zM77 43h13v3H77z")+dot(red,121,19,6),
    works:shape(blue,"M4 68H140V78H4Z")+shape(slate,"M5 51H139V60H5ZM31 15H40V75H31ZM104 15H113V75H104Z")+shape(red,"M31 16H39Q72 68 105 16H113Q72 80 31 16Z")+[0,1,2,3,4].map(i=>block(46+i*12,32+Math.min(i,4-i)*6,shape(slate,"M0 0H2V19H0Z"))).join("")+shape(paper,"M8 69h18v2H8zM50 73h31v2H50zM89 69h8v2H89z")+dot(gold,20,24,9),
    appointment:block(21,14,page,-5)+shape(slate,"M70 40H119V74H70ZM82 31H107V43H102V36H87V43H82Z")+shape(green,"M73 43H116V71H73Z")+shape(slate,"M71 54H118V57H71Z")+shape(gold,"M90 51H99V61H90Z")+dot(slate,109,22,16)+dot(gold,109,22,13)+shape(slate,"M100 22L106 27L117 15L120 18L106 32L97 24Z"),
    // Neighborhood canvass route and a marked-up bill.
    sympathy:block(31,26,envelope,-5)+shape(green,"M104 74Q87 52 99 20L102 21Q93 53 108 72Z")+shape(green,"M96 53Q75 51 78 35Q95 40 96 53M98 43Q101 28 118 33Q112 48 98 43")+[0,1,2,3,4].map(i=>dot(paper,100+Math.cos(i*1.257)*8,19+Math.sin(i*1.257)*8,7)).join("")+dot(gold,100,19,6),
    organize:shape(slate,"M7 21l40-11 42 12 42-10v58l-42 11-42-12L7 80z")+shape(paper,"M10 23l37-10v53L10 76zM89 25l39-10v53L89 78z")+shape(light,"M47 13l42 12v53L47 66z")+shape(red,"M17 57l16-17 29 8 12-12 21 7 15-17 3 3-17 19-21-7-12 12-29-8-14 15z")+[18,62,111].map((x,i)=>dot(slate,x,[58,50,28][i],7)+dot(gold,x,[58,50,28][i],4)).join(""),
    markup:block(26,14,page,-8)+block(81,12,shape(slate,"M0 0h16v60L8 76 0 60z")+shape(gold,"M2 11h12v48H2z")+shape(red,"M2 2h12v7H2z")+shape(paper,"M3 61h10L8 70z"),26)+shape(red,"M37 53h27v3H37z"),
    budget:block(24,13,page,-8)+block(78,19,shape(slate,"M0 0h45v58H0z")+shape(light,"M5 5h35v11H5z")+[0,1,2].map(j=>block(5,21+j*12,shape(paper,"M0 0h9v8H0zM13 0h9v8h-9z")+shape(j===2?red:gold,"M26 0h9v8h-9z"))).join(""),6)+coin(61,63)+coin(44,69),
    justice:shape(slate,"M23 73h98v7H23zM35 66h74v7H35zM69 18h7v51h-7zM23 22l100-12v6L23 28z")+dot(gold,72,16,9)+dot(slate,72,16,4)+[block(36,24,pan()),block(108,15,pan())].join(""),
    power:shape(slate,"M46 6L19 78h7l20-59 20 59h8zM22 25l24-13 24 13zM13 43l33-15 33 15zM19 40l45 32H58L22 47zM68 41L26 73h7l33-25z")+shape(blue,"M1 31Q13 39 24 25v3Q14 43 1 34zM1 54Q8 56 18 43v4Q10 61 1 57z")+dot(slate,103,42,32)+shape(gold,"M109 13L81 47h19l-5 25 29-38h-19z"),
    campaign:block(45,1,page,10)+shape(slate,"M16 36h104l12 11v33H16z")+shape(blue,"M16 47h94v33H16z")+shape(light,"M16 36h104l12 11H16z")+shape(slate,"M36 39h64v3H36z")+shape(paper,"M38 15l46-6 5 32H42z")+shape(green,"M50 26l10 5 14-17 4 3-16 21-15-9z")+shape(gold,"M62 50l4 10 11 1-9 7 3 10-9-6-10 6 4-10-9-7 11-1z"),
    housing:shape(slate,"M23 40L63 9l19 14V14h12v18l12 9v38H23z")+shape(paper,"M29 40l34-25 35 26v35H29z")+shape(red,"M13 40L63 2l50 38-5 6-45-34-45 34z")+shape(blue,"M38 45h14v16H38zM57 43h15v33H57zM78 45h13v16H78z")+dot(gold,64,30,7)+coin(103,65)+coin(122,72),
    health:shape(slate,"M52 29V10h39v19h-6V16H58v13zM22 24h100v54H22z")+shape(blue,"M28 29h88v43H28z")+dot(paper,72,50,21)+shape(red,"M66 34h12v10h10v12H78v10H66V56H56V44h10z")+shape(gold,"M34 23h9v13h-9zM101 23h9v13h-9z"),
    school:shape(slate,"M18 48h104v30H18z")+shape(red,"M16 46h104v12H16z")+shape(paper,"M26 49h95v6H26zM28 64h91v10H28z")+shape(blue,"M35 22h72v20q-34 17-72 0z")+shape(slate,"M9 21L71 1l63 20-63 17z")+shape(gold,"M68 17l52 3v26h-4V23l-48-2zM118 40l-5 16h11z")+dot(gold,70,19,5),
    letter:block(24,8,page,-6)+block(48,18,page,10)+block(38,35,envelope),
    record:block(28,9,page,-6)+block(74,23,shape(slate,"M0 0h44v29H0zM18 26h8v43h-8z")+shape(red,"M3 3h38v23H3z")+shape(gold,"M7 0h5v29H7zM32 0h5v29h-5z"),32)+shape(slate,"M77 72h53v8H77zM82 67h43v5H82z"),
    receipt:block(28,9,page,-6)+dot(slate,92,51,30)+dot(green,92,51,27)+shape(paper,"M72 50l13 10 24-27 5 5-28 32-19-15z")
  };
  function pan(){return shape(slate,"M-1 0h2l18 29h-3L0 4l-16 25h-3zM-21 28h42q-21 28-42 0z")+shape(gold,"M-16 30h32q-16 16-32 0z")}
  function topic(t){
    for(const [k,re] of [
      ["sympathy",/funeral|has lost (?:his|her|their)|bereavement|condolence/],
      ["diplomacy",/treaty|diploma(?:t|cy)|foreign policy|ambassador|alliance|an ally/],
      ["interview",/interview|reporter|newsroom|journalist|press conference/],
      ["works",/infrastructure|transit|bridge|highway|railroad|transportation/],
      ["appointment",/cabinet|appointment|appoint a|department head|staff vacancy/],
      ["organize",/volunteer|neighborhood|organizer|rival|building a (?:base|team|following)/],
      ["markup",/objection|markup/],
      ["power",/energy|grid|rate hike|utility|power |electric|renewable|blackout/],
      ["housing",/property tax|rent|housing|mortgage|home price/],
      ["health",/hospital|medical|health|medicare|medicaid|clinic/],
      ["school",/school|university|college|education|student|teacher/],
      ["justice",/crime|streets|justice|court|police|prison|judg|clemency|criminal|lawsuit/],
      ["campaign",/campaign|election|endorse|debate|fundrais|primary|ballot/],
      ["budget",/budget|tax |revenue|funding|subsid|wage|salary|payroll|jobs|econom/],
      ["letter",/letter|constituent|request|invitation|asks|asking/]
    ])if(re.test(t))return k;
    return "record";
  }
  function print(el,kind){
    if(el.querySelector(".da-print"))return;
    const art=document.createElement("span");
    art.className="da-print";art.dataset.subject=kind;art.setAttribute("aria-hidden","true");
    art.innerHTML='<svg viewBox="0 0 144 90">'+dot(light,70,44,43)+shape(gold,"M5 79h134v3H5z")+plate[kind]+'</svg>';
    el.prepend(art);
  }
  function apply(view){
    for(const item of view.querySelectorAll(".dk-staged .it,.dk-staged .dec")){
      const button=item.querySelector('button[onclick^="inboxAct("],button[onclick^="sxDo("]');
      const match=button?.getAttribute("onclick")?.match(/^(inboxAct|sxDo)\((\d+)/);
      if(!match)continue;
      const entry=(match[1]==="sxDo"?G.sx?.st:G.inbox)?.find(x=>x.id===Number(match[2]));
      if(!entry)continue;
      const target=item;
      print(target,topic([entry.k==="camp"?"campaign":"",entry.t,entry.body].join(" ").toLowerCase()));
    }
    for(const receipt of view.querySelectorAll(".chr"))print(receipt,"receipt");
    for(const card of view.querySelectorAll(".ch67-card.decide .bst-t")){
      const title=card.querySelector("h3");
      if(title)print(card,topic((title.textContent+" "+(card.querySelector(".bst-lead")?.textContent||"")).toLowerCase()));
    }
  }
  function report(){
    if(typeof QREP==="undefined"||!QREP||QREP.g!==G)return;
    document.querySelectorAll(".qr .qr-fig").forEach((box,i)=>{
      if(box.querySelector(".da-chart"))return;
      const r=QREP.rows[i];if(!r||![r.a,r.b].every(Number.isFinite))return;
      const low=Math.min(0,r.a,r.b),high=Math.max(r.f==="pct"?100:0,r.a,r.b);
      if(high===low)return;
      const bar=document.createElement("span");
      bar.className="da-chart";bar.setAttribute("aria-hidden","true");
      const x=n=>100*(n-low)/(high-low);
      bar.style.setProperty("--from",x(Math.min(0,r.b))+"%");
      bar.style.setProperty("--amount",100*Math.abs(r.b)/(high-low)+"%");
      bar.style.setProperty("--before",x(r.a)+"%");
      box.querySelector("b")?.after(bar);
    });
  }
  function install(){
    if(!G||MN.on)return;
    report();
    if(tab!=="Office"&&tab!=="Stories")return;
    const view=document.getElementById("main-content");
    if(!view)return;
    apply(view);
    if(tab==="Stories")requestAnimationFrame(()=>requestAnimationFrame(()=>{if(view.isConnected&&tab==="Stories")apply(view)}));
  }
  return {install};
})();
