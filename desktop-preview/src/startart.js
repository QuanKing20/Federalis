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
// Every picture marked data-cut becomes a figure standing in the scene. Done one after another, so the page answers while it happens; each picture is cut once.
const ST_CUT=new Map();
function stFigures(){if(typeof document==="undefined"||!document.querySelectorAll)return;
 const L=[...document.querySelectorAll(".st-fig img[data-cut]")];
 const show=(img,c)=>{if(!img.hasAttribute("data-cut"))return;const f=img.closest(".st-fig");if(!f)return;if(c){const d=document.createElement("canvas");d.width=c.width;d.height=c.height;d.getContext("2d").drawImage(c,0,0);img.after(d);img.hidden=true;f.classList.add("cut")}else f.classList.add("framed");img.removeAttribute("data-cut")};
 const next=()=>{const img=L.shift();if(!img)return;if(!img.isConnected)return next();const k=img.getAttribute("src");if(ST_CUT.has(k)){show(img,ST_CUT.get(k));return next()}
  const go=()=>{let c=null;try{c=stCut(img)}catch(e){}ST_CUT.set(k,c);show(img,c);setTimeout(next,0)};
  if(img.complete&&img.naturalWidth)go();else{img.addEventListener("load",go,{once:true});img.addEventListener("error",()=>{show(img,null);next()},{once:true})}};
 next()}
// The opening is drawn as text; whenever a page with figures appears, they are cut in before the next frame where they are already known.
if(typeof MutationObserver==="function"&&typeof document!=="undefined"&&document.documentElement)new MutationObserver(()=>{if(document.querySelector(".st-fig img[data-cut]"))stFigures()}).observe(document.documentElement,{childList:true,subtree:true});
// The places of the opening are large stages (tools/scenes/start-places.js and wide.js), listed in the scene manifest like every other picture.
const stScene=(k,cls="pr-paint")=>{const a=typeof SCENE_PAINT!=="undefined"&&SCENE_PAINT[k];return a?`<img class="${cls}" data-scene="${k}" src="assets/scenes/${a.file}" alt="" aria-hidden="true" decoding="async" draggable="false" onerror="this.remove()">`:""};
// ---- the arrival: the career has begun and is already saved behind this page; it only shows the player walking in, and goes at the first click or key.
function stArriveText(){const st=sn(NG.st),n=SIZES[NG.st];
 if(NG.start==="organizer")return["start-hall","Your first evening",st,"They came to hear you","You hold no office and have little money. But the chairs are full, and that is how it starts.","Start organizing"];
 if(NG.start==="citizen")return["wide-street","Your first evening",st,"Nobody here knows your name yet","That changes one door at a time.","Knock on the first door"];
 return["start-chamber","Your first day",st,"They are calling the roll",NG.st==="NE"?`${n.find(Boolean)} senators are finding their desks. One of the desks is yours.`:`${n[0]} members of the ${loHouse(NG.st)} are finding their desks. One of the desks is yours.`,"Take your seat"]}
function stArrive(){if(typeof document==="undefined"||!document.body)return;const old=$("st-arr");if(old)old.remove();const t=stArriveText(),d=document.createElement("div");d.id="st-arr";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","st-arr-h");
 d.innerHTML=`<div class="st-place">${stScene(t[0])}</div><div class="st-fig">${ngPort(640,0,1).replace('loading="lazy"','loading="eager"').replace("<img ","<img data-cut ")}</div><div class="st-words"><small>${t[1]} · ${esc(t[2])}</small><b class="st-who">${esc(NG.nm.trim())}</b><h2 id="st-arr-h">${t[3]}</h2><p>${t[4]}</p><button type="button" id="st-go">${t[5]} <span aria-hidden="true">→</span></button></div>`;
 const go=()=>{document.removeEventListener("keydown",key,true);if(!d.isConnected||d.classList.contains("gone"))return;d.classList.add("gone");d.style.pointerEvents="none";setTimeout(()=>d.remove(),ST.rm||!ST.fx?0:480)},key=e=>{if(!d.isConnected)return document.removeEventListener("keydown",key,true);if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();e.stopPropagation();go()}else if(e.key!=="Tab")e.stopPropagation();else{e.preventDefault();$("st-go")?.focus()}};
 d.addEventListener("click",go);document.addEventListener("keydown",key,true);document.body.append(d);$("st-go").focus({preventScroll:true})}
