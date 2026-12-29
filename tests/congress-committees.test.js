"use strict";
// Committees of Congress carry real names and get the bills those committees handle. Sources: docs/research/legislative-procedure.md, "Committees of Congress carry their real names".
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness");
const HOUSE = ["Appropriations", "Education and Workforce", "Energy and Commerce", "Financial Services", "Transportation and Infrastructure", "Ways and Means"];
const SENATE = ["Agriculture, Nutrition, and Forestry", "Appropriations", "Banking, Housing, and Urban Affairs", "Environment and Public Works", "Finance", "Health, Education, Labor, and Pensions"];
const g = newGame("OH", "D", 9), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));

test("both chambers of Congress have real committees, and state houses keep plain names", () => {
  assert.deepEqual(J("G.cm.USH.map(c=>c.nm).sort()"), HOUSE); assert.deepEqual(J("G.cm.USS.map(c=>c.nm).sort()"), SENATE);
  assert.ok(J("G.cm.SH.map(c=>c.nm)").includes("Finance & Revenue"));
});
test("a federal bill goes to the committee that handles its subject", () => {
  const at = (text, ch) => g.run(`(()=>{const P=parse(${JSON.stringify(text)},h0(),true).P;if(!P.length)return"unread";return cmName(commOf({p:P,ch:"${ch}"}),"${ch}")})()`);
  assert.equal(at("Raise the minimum wage by $1.", "USH"), "Education and Workforce"); assert.equal(at("Raise the minimum wage by $1.", "USS"), "Health, Education, Labor, and Pensions");
  assert.equal(at("Raise income tax by 1 point.", "USH"), "Ways and Means"); assert.equal(at("Raise income tax by 1 point.", "USS"), "Finance");
  assert.equal(at("Build 20,000 homes over 5 years at $200,000 each.", "USH"), "Financial Services"); assert.equal(at("Build 20,000 homes over 5 years at $200,000 each.", "USS"), "Banking, Housing, and Urban Affairs");
});
test("an older career shows the real names after loading, with the same members and chairs", () => {
  g.run('for(const c of G.cm.USH)c.nm="Old name"'); const before = J("G.cm.USH.map(c=>[c.id,c.chair,c.mem.length])");
  g.run("loadText(saveText())"); assert.deepEqual(J("G.cm.USH.map(c=>c.nm).sort()"), HOUSE); assert.deepEqual(J("G.cm.USH.map(c=>[c.id,c.chair,c.mem.length])"), before);
});
test("a chair who left the chamber is replaced before the committee takes up its next bill", () => {
  const { newGame } = require("./desktop-hourly-harness.js"), g = newGame("OH", "R", 12);
  const r = g.run(`(()=>{let b=null;for(let q=0;q<8&&!b;q++){G.mm=[];if(G.en)enClose();tick(1);b=G.bills.find(x=>x.ch=="USH"&&x.st=="committee"&&x.cm&&x.sp.id!==0&&!who(cmte("USH",x.cm).chair).P)}
    const C=cmte("USH",b.cm),old=C.chair,i=G.USH.findIndex(m=>m.id==old),w=JSON.parse(JSON.stringify(G.USH[i]));w.id=990001;G.USH[i]=w;IX=null;delete (G.pool||{})[old];const gone=!who(old);b.hs=0;stepCommittee(b);const c=cmte("USH",b.cm).chair;return[gone,c!=old,!!who(c)].join()})()`);
  assert.equal(r, "true,true,true");
});
