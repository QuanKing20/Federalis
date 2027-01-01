"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(process.env.FEDERALIS_EDITORIAL_SOURCE||path.join(__dirname,"../desktop-preview/src/ch79-editorial.js"),"utf8");
// A small deterministic DOM harness checks node visits, style reads and deferred queues.
// Actual browser typography/visibility/save parity remains covered by desktop-roster.
function fixture(initialWide=true){
 const flags={SHOW_ELEMENT:1,SHOW_TEXT:4,FILTER_ACCEPT:1,FILTER_REJECT:2,FILTER_SKIP:3};
 const frames=[],stats={texts:0,styles:0},callbacks={},observed=new Set();let observer,intersection;
 class Element{
  constructor(tag="div",classes=[]){this.tag=tag;this.nodeType=1;this.classes=new Set(classes);this.children=[];this.dataset={};this.parentElement=null;this.classList={contains:c=>this.classes.has(c),add:c=>this.classes.add(c)};}
  append(...nodes){for(const n of nodes){n.parentElement=this;this.children.push(n)}}
  remove(n){this.children=this.children.filter(x=>x!==n);n.parentElement=null}
  contains(n){return n===this||this.children.some(c=>c===n||(c.nodeType===1&&c.contains(n)))}
  get isConnected(){return root.contains(this)}
  matches(selector){return selector.split(",").some(s=>s.startsWith(".")?this.classes.has(s.slice(1)):s.includes(".")?s.split(".")[0]===this.tag&&this.classes.has(s.split(".")[1]):s===this.tag)}
  closest(selector){for(let e=this;e;e=e.parentElement)if(e.matches(selector))return e;return null}
  querySelector(){return null}
  getClientRects(){return [1]}
  getBoundingClientRect(){return this.rect||{top:0,bottom:30}}
  checkVisibility(){return this.visible!==false}
 }
 class TextNode{constructor(s){this.nodeType=3;this.nodeValue=s;this.parentElement=null}get isConnected(){return root.contains(this)} }
 const root=new Element("html"),view=new Element("main",["view"]);view.dataset.screen="People";root.append(view);
 const document={documentElement:root,querySelector:s=>s==="main.view"&&root.contains(view)?view:null,addEventListener:(event,fn)=>callbacks[event]=fn,createTreeWalker:(root,mask,filter)=>{
  const out=[];function walk(el){for(const child of el.children||[]){const maskMatch=child.nodeType===1?mask&1:mask&4;const verdict=maskMatch?(filter?.acceptNode(child)||flags.FILTER_ACCEPT):flags.FILTER_SKIP;if(verdict===flags.FILTER_REJECT)continue;if(verdict===flags.FILTER_ACCEPT&&maskMatch){out.push(child);if(child.nodeType===3)stats.texts++}if(child.nodeType===1)walk(child)}}walk(root);let i=0;return {nextNode:()=>out[i++]||null};}};
 const wide={matches:initialWide,addEventListener:(event,fn)=>callbacks["media-"+event]=fn};
 const context={innerHeight:900,IntersectionObserver:class{constructor(fn){intersection=fn}observe(el){observed.add(el)}unobserve(el){observed.delete(el)}},URLSearchParams,location:{search:"?ch79=on"},document,NodeFilter:flags,matchMedia:()=>wide,requestAnimationFrame:fn=>frames.push(fn),MutationObserver:class{constructor(fn){observer=fn}observe(){}},getComputedStyle:()=>{stats.styles++;return {fontSize:"11px",fontFamily:"Georgia, serif",display:"block",visibility:"visible"}}};
 vm.runInNewContext(source,context);return {root,view,stats,Element,TextNode,observed,reveal:el=>intersection?.([{target:el,isIntersecting:true}]),flush:()=>{while(frames.length)frames.shift()()},mutate:(target,nodes)=>observer([{type:"childList",target,addedNodes:nodes}]),frames,resize:value=>{wide.matches=value;callbacks["media-change"]?.()}};
}
test("full typography pass prunes excluded roster subtrees and reads repeated parent styles once",()=>{
 const {view,stats,Element,TextNode,flush}=fixture(),visible=new Element("span"),excluded=new Element("div",["r80-list"]);visible.append(new TextNode("has not dealt with you"),new TextNode("No order in force."));
 for(let i=0;i<435;i++){const row=new Element("span");row.append(new TextNode("Hidden roster entry "+i));excluded.append(row)}view.append(visible,excluded);flush();
 assert.equal(stats.texts,2,"excluded roster subtree is never walked");assert.equal(stats.styles,1,"one style inspection for both text nodes");assert.equal(visible.children[0].nodeValue,"No prior interaction");assert.equal(visible.children[1].nodeValue,"No orders in force.");assert.ok(visible.classes.has("ch79-readable"));assert.ok(visible.classes.has("ch79-serif"));assert.equal(excluded.children[0].classes.has("ch79-readable"),false);
});
test("deferred mutation bursts preserve visible styling and ignore detached and unrelated nodes",()=>{
 const {root,view,stats,Element,TextNode,flush,mutate,frames}=fixture();flush();stats.texts=stats.styles=0;
 const unrelated=new Element("aside");unrelated.append(new TextNode("Outside the view"));root.append(unrelated);mutate(root,[unrelated]);assert.equal(frames.length,0,"unrelated changes do not request a full viewport scan");
 const detached=new Element("span");detached.append(new TextNode("Removed before paint"));view.append(detached);mutate(view,[detached]);view.remove(detached);
 const batch=Array.from({length:300},()=>{const el=new Element("span");el.append(new TextNode("Visible update"));return el});view.append(...batch);mutate(view,batch);assert.equal(frames.length,1);flush();assert.equal(stats.texts,300);assert.equal(stats.styles,300);assert.ok(batch.every(el=>el.classes.has("ch79-readable")));assert.equal(detached.classes.has("ch79-readable"),false);assert.equal(unrelated.classes.has("ch79-readable"),false);
});

test("desktop width transition decorates existing visible text without waiting for a mutation",()=>{
 const {view,Element,TextNode,resize,flush}=fixture(false),el=new Element("span");el.append(new TextNode("Visible after the width change"));view.append(el);flush();assert.equal(el.classes.has("ch79-readable"),false);
 resize(true);flush();assert.equal(el.classes.has("ch79-readable"),true);assert.equal(el.classes.has("ch79-serif"),true);
});

test("newly attached offscreen Chamber panel is not formatted before layout; reveal and detach are bounded",()=>{
 const {view,stats,Element,TextNode,flush,mutate,observed,reveal}=fixture();
 view.dataset.screen="Legislature";flush();stats.styles=0;
 const panel=new Element("div",["lgx-panel"]),text=new Element("span");
 panel.rect={top:7000,bottom:7120};text.append(new TextNode("Deferred panel text"));panel.append(text);
 // Model Chromium's pre-layout interval: checkVisibility says true, but the
 // outer placeholder has already moved far below the viewport.
 view.append(panel);mutate(view,[panel]);flush();
 assert.equal(text.classes.has("ch79-readable"),false);assert.equal(stats.styles,0);assert.ok(observed.has(panel));
 panel.rect={top:780,bottom:900};reveal(panel);flush();
 assert.ok(text.classes.has("ch79-readable"));assert.equal(stats.styles,1);assert.equal(observed.size,0);
 const stale=new Element("div",["lgx-panel"]),nested=new Element("span");stale.rect={top:9000,bottom:9120};nested.append(new TextNode("Detached deferred panel"));stale.append(nested);view.append(stale);mutate(view,[stale]);flush();assert.ok(observed.has(stale));
 view.remove(stale);mutate(view,[]);flush();assert.equal(observed.size,0);
});
