"use strict";
stApply();
render();
sgDiscover();
document.addEventListener("keydown",onKey);
window.addEventListener("resize",stApply);
// floating tooltip for every element with data-t: lives on <html> (outside the zoomed body), clamped to the viewport, flips below when there is no room above
(function(){if(typeof document=="undefined"||!document.documentElement)return;const t=document.createElement("div");t.id="tip";t.setAttribute("role","tooltip");document.documentElement.appendChild(t);let cur=null,dismissed=null;
 const place=el=>{const r=el.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;t.style.left="0px";t.style.top="0px";const w=t.offsetWidth,h=t.offsetHeight;let x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(x,vw-w-8));let y=r.top-h-10;if(y<8)y=r.bottom+10;if(y+h>vh-8)y=Math.max(8,vh-h-8);t.style.left=Math.round(x)+"px";t.style.top=Math.round(y)+"px"};
 const show=el=>{const s=el.getAttribute("data-t");if(!s)return;cur=el;t.textContent=s;t.classList.add("on");place(el)},hide=()=>{cur=null;t.classList.remove("on")};
 const hover=e=>{const el=e.target.closest&&e.target.closest("[data-t]");if(el!==dismissed)dismissed=null;if(el&&el!==cur&&el!==dismissed)show(el);else if(!el&&cur)hide()};
 document.addEventListener("mouseover",hover);document.addEventListener("mousemove",hover);
 document.addEventListener("focusin",e=>{const el=e.target.closest&&e.target.closest("[data-t]");if(el)show(el)});document.addEventListener("focusout",e=>{if(cur&&cur.contains(e.target))hide()});
 document.addEventListener("keydown",e=>{if(e.key=="Escape"){dismissed=cur;hide()}});
 window.addEventListener("scroll",()=>{if(cur&&cur.matches(":hover"))place(cur);else hide()},true);window.addEventListener("resize",hide);document.addEventListener("click",()=>{if(cur&&!document.body.contains(cur))hide()});
 window.tipHide=hide})();
