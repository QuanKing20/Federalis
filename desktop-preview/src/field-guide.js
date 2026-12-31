// Six engraved vignettes for the campaign desk. No IDs or external resources:
// these plates can appear more than once in the same elections workspace.
function fieldPlate(scene){
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
 const rule=(x,y,w)=>'<path d="M'+x+' '+y+'h'+w+'"/>';
 const columns=repeat(7,i=>'<path d="M'+(62+9*i)+' 50v25" stroke-width="5"/>');
 const windows=repeat(17,i=>'<path d="M'+(i*12)+' 83v-'+(9+i*11%25)+'h11V83" fill="#213d4a" stroke="none"/>');
 const plates={
  petition:`<g transform="rotate(-9 93 53)">
   <rect x="55" y="19" width="74" height="69" rx="5" fill="#944c32"/>
   <path d="M61 25h62v57H61z" fill="#ffe9b7"/>
   <rect x="79" y="15" width="27" height="14" rx="4" fill="#d5a65d"/>
   <g stroke="#83503a" stroke-width="1.6">${repeat(4,i=>rule(68,42+i*11,45))}
   <path fill="none" d="M70 42q10-20 5 0l7-5q-5 7 15 0M70 53l7-7-2 8 5-3q7-5 20 0M73 63q-7-7 9-6l-3 7 9-4 9 1"/></g></g>
   <path d="M100 71l6-15 43-33 7 9-44 32z" fill="#18303e"/><path d="M100 71l6-15 6 8zM142 29l7-6 7 9-8 6z" fill="#ffdb83"/>`,
  senate:`<g fill="#183542"><path d="M60 46q1-20 27-25v-8h8v8q26 5 27 25z"/>
   <path fill="none" d="M91 4v9m-5 10q-14 6-14 23m24-23q14 6 14 23M85 26l-3 19m15-19 3 19"/>
   <path d="M46 51h90l-45-16zM58 42h66M53 55h76v23H53z"/>${columns}
   <path d="M48 76h86v4H48zm-7 5h100v4H41z"/></g>`,
  primary:`<path d="M48 47l28-11h48l19 11-19 8H48z" fill="#305465"/>
   <path d="M48 47h76v35H48z" fill="#8c4135"/><path d="M124 47l19-1v29l-19 7z" fill="#542c29"/>
   <path d="M68 43h53" stroke="#0d1720" stroke-width="4"/>
   <path d="M84 43L71 17l35-9 10 34" fill="#ffefc8"/>
   <path d="M85 27l8 5 8-15" stroke="#225363" fill="none" stroke-width="4"/>
   <path d="M86 53l3 8h9l-7 5 3 9-8-5-8 5 3-9-7-5h9z" fill="#ffdb94"/>`,
  general:`<path d="M60 84V12m0 6q20-10 45 0t44-3v43q-20 11-44 2T60 60" fill="#923e36"/>
   ${repeat(4,i=>'<path stroke-width="4" d="M61 '+(23+10*i)+'q19-10 44 0t43-3"/>')}
   <path d="M61 17q17-8 39-1v24q-19-7-39 1z" fill="#1b3b59"/>
   ${repeat(12,i=>'<circle cx="'+(68+i%4*8)+'" cy="'+(20+Math.floor(i/4)*7)+'" r=".9"/>')}
   <circle cx="60" cy="10" r="3" fill="#ffe0a1"/>`,
  team:`<g transform="rotate(-14 90 50)">
   <path d="M65 52l7 31h15l-6-29" fill="#9a4535"/>
   <path d="M43 34h37l49-18v62L80 58H43z" fill="#e5b978"/>
   <path d="M43 34h32v24H43z" fill="#a44733"/>
   <ellipse cx="128" cy="47" rx="12" ry="31" fill="#1b3744"/>
   <path d="M126 36q-14 11 0 22z" fill="#fff0c5"/>
   <path d="M147 45h17m-21-12 12-9m-11 34 11 9" stroke-width="3"/></g>`,
  record:`<path fill="#96583a" d="M40 28h60l9-8h34v60H40z"/>
   <g transform="rotate(7 90 55)"><path d="M58 17h68v61H58z" fill="#f9e4b9"/>
   <path d="M67 30h49M67 37h29M67 45h43M67 52h43" stroke="#8b6344"/></g>
   <path d="M40 53h103l9 28H47z" fill="#244256"/>
   <circle cx="95" cy="64" r="14" fill="#96382b"/><path d="M88 64l6 6 9-13" stroke-width="3" fill="none"/>`
 };
 return `<svg viewBox="0 0 190 92" class="fg-etch" aria-hidden="true" focusable="false">
  <circle cx="94" cy="55" r="41" fill="#ecab61" opacity=".7"/>
  <g stroke="#ffdf9e" opacity=".48">${repeat(21,i=>'<path d="M94 10V1" transform="rotate('+(i*9-90)+' 94 55)"/>')}</g>
  <path d="M0 70L35 44l21 10 60-18 32 15 42-13v43H0z" fill="#52707a"/>${windows}
  <g stroke="#ffdfa3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${plates[scene]}</g>
  <path d="M14 86h162M38 90h114" stroke="#ffdf9f" opacity=".8"/></svg>`;
}
function fieldBand(scene,title,label,detail){
 return `<div class="fg-band" data-plate="${scene}">${fieldPlate(scene)}<div><b>${esc(title)}</b><span>${esc(label)}</span></div><strong>${esc(detail)}</strong></div>`;
}
function fieldLean(k){
 if(k!=="uss"&&k!=="gov")return "";
 const lean=G.S[G.home].lean;
 const district=G.me.dst&&G.me.dl;
 const scale=Math.max(10,Math.abs(lean),Math.abs(district||0));
 const row=(name,value)=>{
  const width=50*Math.abs(value)/scale;
  const label=Math.abs(value)<.05?"Even":(value>0?"D":"R")+" +"+Number(Math.abs(value).toFixed(1));
  return '<div class="fg-row"><span>'+name+'</span><i aria-hidden="true"><i style="left:'+(value>0?50-width:50)+'%;width:'+width+'%;background:'+(value>0?"#7dcaff":"#ff9c85")+'"></i></i><b>'+label+'</b></div>';
 };
 return '<div class="fg-band" data-plate="senate">'+fieldPlate("senate")+'<div><b>'+esc(sn(G.home))+' · Statewide race</b><span>The whole state votes. These are partisan leans, not polls.</span></div><div class="fg-compare">'+(Number.isFinite(district)?row("Home district",district):"")+row("State",lean)+'</div></div>';
}
