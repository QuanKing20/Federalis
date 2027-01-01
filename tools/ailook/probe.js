"use strict";
// Runs INSIDE a page. Counts design habits that people read as "an AI made this".
// Every check is a plain measurement of what is on screen; no check guesses. How often each one is right: docs/research/ai-look.md.
function aiLookProbe(rootSel){
  const root=(rootSel&&document.querySelector(rootSel))||document.body,W=innerWidth,H=Math.max(innerHeight,Math.min(Math.max(document.documentElement.scrollHeight,rootSel?root.scrollHeight:0),6000));
  const hue=c=>{const m=(c||"").match(/[\d.]+/g);if(!m)return null;let[r,g,b,a]=m.map(Number);if(a===0)return null;r/=255;g/=255;b/=255;const x=Math.max(r,g,b),n=Math.min(r,g,b),d=x-n;const h=!d?0:x===r?((g-b)/d+6)%6*60:x===g?((b-r)/d+2)*60:((r-g)/d+4)*60;return{h,s:x?d/x:0,l:(x+n)/2,a:a===undefined?1:a}};
  const vivid=c=>{const k=hue(c);return!!k&&k.a>.35&&k.s>.35&&k.l>.2&&k.l<.85};
  const purple=c=>{const k=hue(c);return!!k&&k.a>.5&&k.h>=236&&k.h<=292&&k.s>.35&&k.l>.25&&k.l<.8};
  const els=[];
  for(const e of root.querySelectorAll("*")){if(/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HEAD|OPTION)$/.test(e.tagName)||e.closest("svg")&&e.tagName.toLowerCase()!=="svg")continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top+scrollY>H)continue;const s=getComputedStyle(e);if(s.visibility==="hidden"||+s.opacity<.05)continue;els.push({e,r,s})}
  const map=new Map(els.map(x=>[x.e,x])),own=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ").trim(),say=e=>(e.innerText||"").replace(/\s+/g," ").trim().slice(0,70);
  const px=v=>parseFloat(v)||0,border=s=>["Top","Right","Bottom","Left"].map(k=>s["border"+k+"Style"]==="none"?0:px(s["border"+k+"Width"]));
  const bg=s=>{const k=hue(s.backgroundColor);return!!k&&k.a>.05},boxed=x=>x.r.width>90&&x.r.height>44&&x.r.width<W*.96&&(border(x.s).filter(b=>b>0).length>=3||((bg(x.s)||x.s.backgroundImage!=="none")&&(px(x.s.borderTopLeftRadius)>0||x.s.boxShadow!=="none")))&&!/^(INPUT|SELECT|TEXTAREA|IMG)$/.test(x.e.tagName)
    &&(!/^(BUTTON|A)$/.test(x.e.tagName)||x.r.height>=72&&(x.e.innerText||"").trim().split(/\n+/).filter(t=>t.trim()).length>=2); // a choice drawn as a card counts; an ordinary button does not
  const hit={},add=(k,e)=>{(hit[k]=hit[k]||[]).push(e?say(e):"")};
  const box=els.filter(boxed),boxSet=new Set(box.map(x=>x.e));
  // text
  let words=0,centered=0,caps=0;const fonts={};
  for(const x of els){const t=own(x.e);if(!t)continue;const n=t.split(/\s+/).length,fs=px(x.s.fontSize);words+=n;const f=x.s.fontFamily.split(",")[0].replace(/["']/g,"").trim();fonts[f]=(fonts[f]||0)+n;if(x.s.textAlign==="center"&&!x.e.closest("button,nav,th,td"))centered+=n;
    const up=x.s.textTransform==="uppercase"||(/[A-Z]{4,}/.test(t)&&t===t.toUpperCase()&&/\s/.test(t));
    if(up&&fs<=14&&/[a-z]{3}/i.test(t)){caps++;add("smallCaps",x.e)}
    if(/\p{Extended_Pictographic}/u.test(t.replace(/[©®™↔↕↩↪▶◀☰✓✔✕✖☐☑☒★☆♥♦♣♠☎✉✂✏✒➡⬅⬆⬇]/gu,"")))add("emoji",x.e);
    if(x.s.webkitBackgroundClip==="text"||x.s.backgroundClip==="text")add("gradientText",x.e);
    if(/[→➔➜⟶]$/.test(t)&&x.e.closest("a,button"))add("arrowButtons",x.e);
    if(/^0\d$|^0\d[.\s/—-]/.test(t)&&t.length<40)add("zeroNumbers",x.e);
    if(t.length<34&&px(x.s.borderTopLeftRadius)>=x.r.height/2-1&&x.r.height<40&&x.r.width>x.r.height*1.3&&(bg(x.s)||border(x.s)[0]>0)&&!x.e.closest("button,a,input"))add("pills",x.e)}
  // one word of a headline set in italics or another color
  for(const x of els.filter(x=>/^H[12]$/.test(x.e.tagName)||px(x.s.fontSize)>=34&&own(x.e)))for(const k of x.e.querySelectorAll("em,i,span,strong,mark")){const t=own(k);if(!t||t.length>30||!own(x.e))continue;const s=getComputedStyle(k);if(s.fontStyle==="italic"&&x.s.fontStyle!=="italic"||s.color!==x.s.color&&vivid(s.color)&&/^(EM|I)$/.test(k.tagName)){add("accentWord",x.e);break}}
  // eyebrow: small spaced or all-capital line sitting directly above a heading
  for(const x of els){if(x.r.height>46||px(x.s.fontSize)>16)continue;const t=say(x.e);if(!t||t.length>=60||!/[a-z]{3}/i.test(t))continue;const spaced=s=>s.textTransform==="uppercase"||px(s.letterSpacing)>=.8;if(!spaced(x.s)&&![...x.e.querySelectorAll("*")].some(k=>spaced(getComputedStyle(k))))continue;
    const nx=x.e.nextElementSibling,q=nx&&map.get(nx);if(!q||!/[a-z]{3}/i.test(say(nx).replace(/\b(million|billion|points?)\b/g,""))||q.r.top-x.r.bottom>40||q.r.top<x.r.top+4)continue;if(px(q.s.fontSize)>=px(x.s.fontSize)*(/^H[1-4]$/.test(nx.tagName)?1.3:1.6)&&(/^H[1-4]$/.test(nx.tagName)||own(nx)))add("eyebrow",x.e)}
  // boxes
  let grad=0;const radii={};
  for(const x of els){const im=x.s.backgroundImage;if(/gradient/.test(im)&&x.r.width*x.r.height>W*40)grad+=Math.min(x.r.width*x.r.height,W*H);
    if(/blur/.test(x.s.backdropFilter||""))add("glass",x.e);
    const sh=x.s.boxShadow;if(sh&&sh!=="none")for(const m of sh.matchAll(/(rgba?\([^)]+\)) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g))if(+m[4]>=12&&vivid(m[1].replace(/, ?0?\.\d+\)/,")"))&&hue(m[1]).a>=.12){add("glow",x.e);break}
    if(/^(BUTTON|A)$/.test(x.e.tagName)&&x.r.height>=26&&x.r.width>=50&&(purple(x.s.backgroundColor)||/gradient/.test(im)&&(im.match(/rgba?\([^)]+\)/g)||[]).some(purple)))add("purpleButtons",x.e)}
  for(const x of box){const b=border(x.s),c=["Top","Right","Bottom","Left"].map(k=>x.s["border"+k+"Color"]);for(const i of[0,3])if(b[i]>=2&&b[i]>=b[(i+2)%4]+2&&vivid(c[i])){add("edgeStripe",x.e);break}
    if((x.s.boxShadow.match(/(rgba?\([^)]+\)) (-?[\d.]+)px 0px 0px 0px inset/g)||[]).some(m=>vivid(m)&&Math.abs(px(m.split(") ")[1]))>=2))add("edgeStripe",x.e);
    const r=px(x.s.borderTopLeftRadius);if(r>0)radii[Math.round(r)]=(radii[Math.round(r)]||0)+1;
    let d=0;for(let p=x.e.parentElement;p&&p!==root;p=p.parentElement)if(boxSet.has(p)){const P=map.get(p).r;if(P.width-x.r.width>6||P.height-x.r.height>6)d++}if(d>=2)add("boxInBoxInBox",x.e)}
  // rows of three or more equal boxes built the same way
  const seen=new Set();let big=0;
  for(const x of box){const p=x.e.parentElement;if(!p||seen.has(p))continue;const k=[...p.children].map(c=>map.get(c)).filter(c=>c&&boxSet.has(c.e));if(k.length<3)continue;seen.add(p);
    const shape=c=>[...c.e.children].map(n=>n.tagName).join(">"),same=k.filter(c=>Math.abs(c.r.width-k[0].r.width)<4&&Math.abs(c.r.top-k[0].r.top)<12&&Math.abs(c.r.height-k[0].r.height)<8);
    if(same.length>=3&&new Set(same.map(shape)).size<=2){add("equalCards",p);big=Math.max(big,same.length);
      const icon=same.filter(c=>{const f=c.e.querySelector("svg,i,img");if(!f)return false;const r=f.getBoundingClientRect();return r.width<64&&r.width>8&&r.top-c.r.top<60});if(icon.length>=3)add("iconCards",p);
      const stat=same.filter(c=>[...c.e.querySelectorAll("*")].some(n=>/^[~<>+−-]?[$€£]?\d[\d.,]*\s?([%+kMBx]|million|billion)?\+?$/.test(own(n))&&px(getComputedStyle(n).fontSize)>=20));if(stat.length>=3)add("statTiles",p)}}
  let cream=0;for(const x of els){const k=hue(x.s.backgroundColor);if(k&&k.a>.8&&k.h>=25&&k.h<=62&&k.l>=.84&&k.l<.985&&k.s>=.015&&k.s<=.25)cream=Math.max(cream,Math.min(x.r.width*x.r.height/(W*H),1))}
  const rn=Object.values(radii).reduce((a,b)=>a+b,0),rt=Math.max(0,...Object.values(radii));
  const top=Object.entries(fonts).sort((a,b)=>b[1]-a[1]),aiFont=/^(Inter|Geist|Space Grotesk|Instrument (Serif|Sans)|Syne|Fraunces|Plus Jakarta Sans|DM Sans|Outfit|Manrope|Playfair Display|Cormorant.*|JetBrains Mono|Space Mono|DM Serif Display|Sora|Bricolage Grotesque)$/i;
  const n=k=>(hit[k]||[]).length;
  return{words,boxes:box.length,fonts:top.slice(0,4).map(f=>f[0]),
    m:{smallCaps:n("smallCaps"),eyebrow:n("eyebrow"),equalCards:n("equalCards"),iconCards:n("iconCards"),statTiles:n("statTiles"),edgeStripe:n("edgeStripe"),boxInBoxInBox:n("boxInBoxInBox"),pills:n("pills"),glow:n("glow"),glass:n("glass"),emoji:n("emoji"),gradientText:n("gradientText"),arrowButtons:n("arrowButtons"),zeroNumbers:n("zeroNumbers"),purpleButtons:n("purpleButtons"),
      accentWord:n("accentWord"),cream:+cream.toFixed(2),gradientArea:+(grad/(W*H)).toFixed(2),centeredShare:+(centered/Math.max(words,1)).toFixed(2),oneRadius:rn>=8?+(rt/rn).toFixed(2):0,defaultFont:top.slice(0,3).filter(f=>aiFont.test(f[0])).length},
    where:Object.fromEntries(Object.entries(hit).map(([k,v])=>[k,[...new Set(v)].slice(0,5)]))};
}
if(typeof module!=="undefined")module.exports=aiLookProbe;
