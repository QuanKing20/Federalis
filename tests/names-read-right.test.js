"use strict";
// Small grammar that appears on the first screens: the kind of district as an adjective, and the possessive of a group's name.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"office",age:45,se:"comp"});G.intro=0;MN.on=0;`);
const J = s => JSON.parse(run(`JSON.stringify((()=>{${s}})())`));
const WANT = { core: "an urban-core district", inner: "an inner-suburban district", outer: "an outer-suburban district", town: "a small-city and college-town district", farm: "a farm-country district", resort: "a retirement and resort district" };
test("every kind of district reads properly before the word district", () => {
  assert.deepEqual(J(`return Object.fromEntries(DK.map(k=>[k.k,dAn(distAdj(k))+" district"]))`), WANT);
});
test("the first-day desk and the district record use it for every kind", () => {
  const r = J(`return Object.fromEntries(DK.map(k=>{G.me.dst.ar=k.k;return[k.k,[firstDay(),distH()]]}))`);
  for (const k in WANT) { const [desk, rec] = r[k]; assert.ok(desk.includes(WANT[k]), k + " on the desk"); assert.ok(rec.toLowerCase().includes(WANT[k]), k + " on the record"); }
});
test("a group whose name ends in s takes the apostrophe alone", () => {
  assert.deepEqual(J(`return GROUPS.map(g=>ownOf(g[1]))`), ["Teachers’ Union’s", "Labor Federation’s", "Chamber of Commerce’s", "Realtors & Builders’", "Taxpayers Association’s", "Hospital & Health Alliance’s", "Seniors’ Alliance’s", "Tenants Union’s"]);
  const src = path.join(ROOT, "src"); for (const f of fs.readdirSync(src).filter(f => f.endsWith(".js"))) assert.doesNotMatch(fs.readFileSync(path.join(src, f), "utf8"), /\$\{GNAME\([^)]*\)\}[’']s/, f);
});
