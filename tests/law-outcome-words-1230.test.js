"use strict";
// Found by playing a governor: the Laws page said "0 rentGap" for what a rent law had done. Whatever a law records must be said in words.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { newGame } = require("./desktop-hourly-harness.js");
const src = path.resolve(__dirname, "../desktop-preview/src");
test("every outcome a law can record has words of its own", () => {
  const keys = new Set(); for (const f of fs.readdirSync(src).filter(f => f.endsWith(".js"))) for (const m of fs.readFileSync(path.join(src, f), "utf8").matchAll(/\bit\.out\.([a-zA-Z]+)\s*=|\brec\(it,\s*"([a-zA-Z]+)"/g)) keys.add(m[1] || m[2]);
  assert.ok(keys.size >= 14, [...keys].join()); const g = newGame("OH", "D", 12);
  for (const k of keys) { assert.ok(g.run(`typeof OUTW["${k}"]==="function"`), "no words for " + k);
    for (const v of [0, .4, -3, 12, 45e6]) { const t = g.run(`outSay("${k}",${v})`); assert.doesNotMatch(t, /undefined|NaN|[a-z][A-Z]/, k + ": " + t); if (k !== "suppressedPressure" && v === 12) assert.ok(/ /.test(t), k + " says a sentence: " + t); } }
  assert.equal(g.run('outSay("revenue",-2e6)+"|"+outSay("rentGap",0)+"|"+outSay("spent",0)+"|"+outSay("unheardOf",3)'), "$2.0 million less tax collected|no effect yet: rents rise more slowly than the limit||");
});
test("the lawbook shows a rent law's effect in words, true to the model", () => {
  const g = newGame("WI", "D", 47); g.run('render=function(){};enact(h0(),{t:"Rent Stabilization Act",p:parse("Cap rent increases at 1% a year.",h0(),false).P},null,G.n.q);enact(h0(),{t:"Extra",p:parse("Add a 2% income tax on incomes over $300,000. Spend $12 million on healthcare. Build 900 homes.",h0(),false).P},null,G.n.q);for(let i=0;i<8;i++){if(G.en)enClose();G.mm=[];tick(1)}');
  const r = JSON.parse(g.run('JSON.stringify((()=>{const L=h0().laws.find(l=>l.title=="Rent Stabilization Act"),it=L.items[0];return{v:it.out.rentGap,real:rentGap(h0())*100,t:outsOf(it).join("|"),x:h0().laws.find(l=>l.title=="Extra").items.map(i=>outsOf(i))}})())'));
  assert.ok(r.v > .1 && Math.abs(r.v - r.real) < .6 && r.v <= r.real + .1, JSON.stringify(r)); assert.equal(r.t, `rents are ${g.run("f1(" + r.v + ")")}% lower than without it`);
});
test("a state that is out of savings shows what it owes, never a negative amount of savings", () => {
  const g = newGame("WI", "D", 47), page = r => g.run(`h0().res=${r};ecState()`);
  assert.match(page(-46), /Has unpaid bills of<\/span><b>\$46/); assert.doesNotMatch(page(-46), /\$-/); assert.match(page(210), /Has saved<\/span><b>\$210/);
});
test("a federal law's count in the player's state is called that, and a nationwide figure is not", () => {
  const g = newGame("WI", "D", 47); assert.equal(g.run('outsOf({fed:1,out:{started:71,homesCompleted:31}}).join("|")'), "in Wisconsin, 71 homes started|31 homes finished"); assert.equal(g.run('outsOf({fed:1,out:{rate:4}}).join("|")'), "tariffs are " + g.run("f1(4)") + " points above normal"); assert.equal(g.run('outsOf({out:{started:71}}).join("|")'), "71 homes started");
});
