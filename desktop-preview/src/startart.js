"use strict";
// Pictures of the opening that are made while it is shown (start.css, docs/research/opening.md). Display only: nothing here draws from the seeded random stream or touches the career.
// Cuts a drawn portrait out of its plain backdrop: returns a canvas with the person only, or null when the backdrop is not one of the plain drawn ones.
function stCut(img){const W=img.naturalWidth,H=img.naturalHeight,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(img,0,0);
 const im=x.getImageData(0,0,W,H),d=im.data,n=W*H,pal=new Map();
 const add=i=>{const k=(d[i*4]>>3)<<10|(d[i*4+1]>>3)<<5|d[i*4+2]>>3;pal.set(k,(pal.get(k)||0)+1)};
 for(let q=0;q<W;q++)for(let y=0;y<6;y++)add(y*W+q);for(let y=0;y<H*.42;y++)for(let q=0;q<5;q++){add(y*W+q);add(y*W+W-1-q)}
 const P=[...pal].sort((a,b)=>b[1]-a[1]).slice(0,24).filter((e,i,L)=>e[1]>L[0][1]*.04).map(([k])=>[(k>>10)*8+4,(k>>5&31)*8+4,(k&31)*8+4]);
 const lut=new Float32Array(32768).fill(-1),near=i=>{const r=d[i*4],g=d[i*4+1],b=d[i*4+2],k=(r>>3)<<10|(g>>3)<<5|b>>3;if(lut[k]>=0)return lut[k];let m=1e9;for(const p of P){const v=(p[0]-r)**2+(p[1]-g)**2+(p[2]-b)**2;if(v<m)m=v}return lut[k]=Math.sqrt(m)};
 const T=30,bg=new Uint8Array(n),S=new Int32Array(n);let t=0;const put=i=>{if(!bg[i]&&near(i)<T){bg[i]=1;S[t++]=i}};
 for(let q=0;q<W;q++)put(q);for(let y=0;y<H;y++){put(y*W);put(y*W+W-1)}
 while(t){const i=S[--t],q=i%W;if(q)put(i-1);if(q<W-1)put(i+1);if(i>=W)put(i-W);if(i<n-W)put(i+W)}
 let sum=0;for(let i=0;i<n;i++)sum+=bg[i];if(sum<n*.12||sum>n*.75)return null;
 // holes between locks of hair, upper half only
 const seen=new Uint8Array(n);for(let s=0;s<n*.62;s++){if(bg[s]||seen[s]||near(s)>=18)continue;const L=[s];seen[s]=1;for(let a=0;a<L.length;a++){const i=L[a];for(const j of [i-1,i+1,i-W,i+W])if(j>=0&&j<n&&!bg[j]&&!seen[j]&&near(j)<18){seen[j]=1;L.push(j)}}if(L.length>40)for(const i of L)bg[i]=1}
 // soft edge: 2 px in, and the backdrop's blue taken out of it
 const A=new Float32Array(n);for(let i=0;i<n;i++)A[i]=bg[i]?0:1;const B=A.slice();
 for(let y=2;y<H-2;y++)for(let q=2;q<W-2;q++){const i=y*W+q;if(bg[i])continue;let s=0,w=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const k=a*a+b*b>4?0:1;s+=k*A[i+a*W+b];w+=k}const f=s/w;B[i]=f>=.999?1:Math.max(0,Math.min(1,(f-.42)/.42))}
 for(let i=0;i<n;i++){d[i*4+3]=B[i]*255;if(B[i]>0&&B[i]<1){/* color from further in */const y=i/W|0,q=i%W;let r=0,g=0,b=0,k=0;for(let a=-4;a<=4;a++)for(let e=-4;e<=4;e++){const j=(y+a)*W+q+e;if(y+a<0||y+a>=H||q+e<0||q+e>=W||B[j]<1)continue;r+=im.data[j*4];g+=d[j*4+1];b+=d[j*4+2];k++}if(k){d[i*4]=r/k;d[i*4+1]=g/k;d[i*4+2]=b/k}}}
 x.putImageData(im,0,0);return c}
// The same sun for everybody: cool shade on the side away from it, warm light on the side toward it, painted on the person only. An unknown person (st-ink) is the plain shape.
function stLight(d,c,ink){const x=d.getContext("2d"),W=d.width,H=d.height,wash=(op,x0,y0,x1,y1,L)=>{const g=x.createLinearGradient(x0*W,y0*H,x1*W,y1*H);for(const [a,b] of L)g.addColorStop(a,b);x.globalCompositeOperation=op;x.fillStyle=g;x.fillRect(0,0,W,H)};
 x.drawImage(c,0,0);if(ink){x.globalCompositeOperation="source-in";x.fillStyle="#14233f";x.fillRect(0,0,W,H);x.globalCompositeOperation="source-atop";x.fillStyle="#22385c";x.beginPath();x.moveTo(W*.5,0);x.lineTo(W,0);x.lineTo(W,H);x.lineTo(W*.62,H);x.lineTo(W*.47,H*.72);x.lineTo(W*.56,H*.5);x.fill();return}
 // source-atop keeps the person's own edge; the two washes are drawn once more as light
 wash("source-atop",0,.3,.62,.5,[[0,"#0b1a3a8c"],[1,"#0b1a3a00"]]);wash("source-atop",1,.1,.52,.42,[[0,"#ffc46a66"],[1,"#ffc46a00"]]);wash("source-atop",0,.62,0,1,[[0,"#0a122200"],[1,"#0a122273"]]);
 // a thin edge of sun: the person, moved a little, taken away from the person
 const e=document.createElement("canvas");e.width=W;e.height=H;const y=e.getContext("2d");y.drawImage(c,0,0);y.globalCompositeOperation="destination-out";y.drawImage(c,-W*.004,H*.003);y.globalCompositeOperation="source-in";const g=y.createLinearGradient(W*.45,0,W,0);g.addColorStop(0,"#ffe2a400");g.addColorStop(1,"#ffe2a4");y.fillStyle=g;y.fillRect(0,0,W,H);x.globalCompositeOperation="source-atop";x.globalAlpha=.4;x.drawImage(e,0,0);x.globalAlpha=1;x.globalCompositeOperation="source-over"}
// Every picture marked data-cut becomes a figure standing in the scene. Done one after another, so the page answers while it happens; each picture is cut once.
const ST_CUT=new Map();
function stFigures(){if(typeof document==="undefined"||!document.querySelectorAll)return;
 const L=[...document.querySelectorAll(".st-fig img[data-cut]")];
 const show=(img,c)=>{if(!img.hasAttribute("data-cut"))return;const f=img.closest(".st-fig");if(!f)return;if(c){const d=document.createElement("canvas");d.width=c.width;d.height=c.height;stLight(d,c,f.classList.contains("st-ink"));img.after(d);img.hidden=true;f.classList.add("cut")}else f.classList.add("framed");img.removeAttribute("data-cut")};
 const next=()=>{const img=L.shift();if(!img)return;if(!img.isConnected)return next();const k=img.getAttribute("src");if(ST_CUT.has(k)){show(img,ST_CUT.get(k));return next()}
  const go=()=>{let c=null;try{c=stCut(img)}catch(e){}ST_CUT.set(k,c);show(img,c);setTimeout(next,0)};
  if(img.complete&&img.naturalWidth)go();else{img.addEventListener("load",go,{once:true});img.addEventListener("error",()=>{show(img,null);next()},{once:true})}};
 next()}
// The opening is drawn as text; whenever a page with figures appears, they are cut in before the next frame where they are already known.
if(typeof MutationObserver==="function"&&typeof document!=="undefined"&&document.documentElement)new MutationObserver(()=>{if(document.querySelector(".st-fig img[data-cut]"))stFigures()}).observe(document.documentElement,{childList:true,subtree:true});
// The places of the opening are large stages (tools/scenes/start-places.js and wide.js), listed in the scene manifest like every other picture.
const stScene=(k,cls="pr-paint")=>{const a=typeof SCENE_PAINT!=="undefined"&&SCENE_PAINT[k];return a?`<img class="${cls}" data-scene="${k}" src="assets/scenes/${a.file}" alt="" aria-hidden="true" decoding="async" draggable="false" onerror="this.remove()">`:""};
// What stands between you and the player on the first day: your desk, the sign-up table, the first gate. Drawn in flat planes like the rooms; the name on it is the player's.
const ST_FORE={"start-chamber":(w,st)=>`<path d="M0 46 1600 30V200H0z" fill="#8a4f2e"/><path d="M0 46 1600 30V50L0 68z" fill="#d79a5e"/><path d="M0 68 1600 50V62L0 82z" fill="#5c321d"/><path d="M0 96h340v104H0zM380 92h340v108H380zM760 88h340v112H760zM1140 84h340v116h-340z" fill="#6e3d24"/><path d="M0 96 340 92v8L0 104zM380 92l340-4v8l-340 4zM760 88l340-4v8l-340 4zM1140 84l340-4v8l-340 4z" fill="#4b2817"/>
 <path d="M150 52l230-4 26-16-214 4z" fill="#efe5cf"/><path d="M168 47l226-4 14-9-214 4z" fill="#fffaf0"/><path d="M214 42l120-2M204 46l150-3" stroke="#8b8578" stroke-width="2"/><path d="M690 47l8-46h34l8 45z" fill="#9fb6c8" opacity=".55"/><path d="M694 30h43l3 16-50 1z" fill="#cfe0ea" opacity=".6"/>
 <path d="M880 12h330l14 32H866z" fill="#a8772f"/><path d="M880 12h330l9 24H871z" fill="#e9bf72"/><text x="1045" y="33" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="#2a1a0c" textLength="${Math.min(286,w.length*13)}" lengthAdjust="spacingAndGlyphs">${esc(w)}</text>`,
"start-hall":w=>`<path d="M0 50 1600 34V200H0z" fill="#1b3657"/><path d="M0 50 1600 34V48L0 66z" fill="#2f5680"/><path d="M0 66 1600 48v5L0 71z" fill="#d9b765"/>${Array.from({length:8},(_,i)=>{const x=i*210-20,y=70-i*2.4;return`<path d="M${x} ${y}h210q-20 62-105 62T${x} ${y}z" fill="#e9dfc8"/><path d="M${x+22} ${y}h166q-18 42-83 42t-83-42z" fill="#a8392f"/><path d="M${x+52} ${y}h106q-12 22-53 22t-53-22z" fill="#e9dfc8"/><path d="M${x+105} ${y}h105q-20 62-105 62z" fill="#0a1222" opacity=".22"/>`}).join("")}
 <path d="M170 49l190-3 26-20-166 3z" fill="#6e3d24"/><path d="M184 44l172-3 20-14-154 3z" fill="#efe5cf"/><path d="M222 39l110-2M230 34l112-2" stroke="#8b8578" stroke-width="2"/>
 <path d="M896 44l236-4-12-32-214 3z" fill="#efe5cf"/><path d="M904 40l220-3-10-25-202 3z" fill="#2b5f92"/><text x="1014" y="33" transform="rotate(-.8 1014 33)" text-anchor="middle" font-family="Georgia,serif" font-size="19" font-weight="700" fill="#fff4d9">${esc(w)}</text>`,
"wide-street":()=>`<path d="M0 88 1600 74v14L0 102zM0 150 1600 138v14L0 164z" fill="#4c5573"/>${Array.from({length:25},(_,i)=>{const x=i*66-10,y=40-i*.55;return`<path d="M${x} ${y+20}l20-22 20 22V200h-40z" fill="#77809c"/><path d="M${x+20} ${y-2}l20 22V200h-20z" fill="#4a5372"/>`}).join("")}<path d="M560 8h46v192h-46zM826 4h46v196h-46z" fill="#8a92ad"/><path d="M583 8h23v192h-23zM849 4h23v196h-23z" fill="#555e7c"/><path d="M552 8l31-22 31 22zM818 4l31-22 31 22z" fill="#9aa2bb"/>`};
const stFore=(k,nm,st)=>ST_FORE[k]?`<svg class="st-fore" viewBox="0 -34 1600 190" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">${ST_FORE[k](nm,st)}</svg>`:"";
// ---- the arrival: the career has begun and is already saved behind this page; it only shows the player walking in, and goes at the first click or key.
function stArriveText(){const st=sn(NG.st),n=SIZES[NG.st];
 if(NG.start==="organizer")return["start-hall","Your first evening",st,"They came to stand with you","You hold no office and have little money. But the hall is full, and that is how it starts.","Start organizing"];
 if(NG.start==="citizen")return["wide-street","Your first evening",st,"Nobody here knows your name yet","That changes one door at a time.","Knock on the first door"];
 return["start-chamber","Your first day",st,"They are calling the roll",NG.st==="NE"?`${n.find(Boolean)} senators are finding their desks. One of the desks is yours.`:`${n[0]} members of the ${loHouse(NG.st)} are finding their desks. One of the desks is yours.`,"Take your seat"]}
function stArrive(){if(typeof document==="undefined"||!document.body)return;const old=$("st-arr");if(old)old.remove();const t=stArriveText(),d=document.createElement("div");d.id="st-arr";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","st-arr-h");
 d.innerHTML=`<div class="st-place">${stScene(t[0])}</div><div class="st-fig">${ngPort(640,0,1).replace('loading="lazy"','loading="eager"').replace("<img ","<img data-cut ")}</div>${stFore(t[0],NG.nm.trim(),sn(NG.st))}<div class="st-words"><small>${t[1]} · ${esc(t[2])}</small><b class="st-who">${esc(NG.nm.trim())}</b><h2 id="st-arr-h">${t[3]}</h2><p>${t[4]}</p><button type="button" id="st-go">${t[5]} <span aria-hidden="true">→</span></button></div>`;
 const go=()=>{document.removeEventListener("keydown",key,true);if(!d.isConnected||d.classList.contains("gone"))return;d.classList.add("gone");d.style.pointerEvents="none";setTimeout(()=>d.remove(),ST.rm||!ST.fx?0:480)},key=e=>{if(!d.isConnected)return document.removeEventListener("keydown",key,true);if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();e.stopPropagation();go()}else if(e.key!=="Tab")e.stopPropagation();else{e.preventDefault();$("st-go")?.focus()}};
 d.addEventListener("click",go);document.addEventListener("keydown",key,true);document.body.append(d);$("st-go").focus({preventScroll:true})}
