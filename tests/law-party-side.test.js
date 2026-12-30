"use strict";
// A law must suit the party whose voters and beliefs support it (docs/research/law-effects.md, "Which party a law suits"). lean: plus is left. pvOf: plus is right.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const g = newGame("MI", "D", 42);
const RIGHT = ["{t:'jus',k:'police',d:5}", "{t:'prison',beds:1000,len:8}", "{t:'sent',cat:'v',m:1.5}", "{t:'mand',cat:'p',rm:0}", "{t:'immig',d:-20}", "{t:'defense',d:10}", "{t:'tariff',d:5}", "{t:'epermit',d:1,srcs:['gas']}", "{t:'eenv',d:-1}", "{t:'eplant',src:'coal',gw:1,own:'util'}", "{t:'ecredit',src:['coal'],d:10}", "{t:'tax',k:'inc',d:-1}", "{t:'reg',d:-1}"];
const LEFT = ["{t:'jus',k:'rehab',d:2}", "{t:'jus',k:'prev',d:2}", "{t:'sent',cat:'d',m:.7}", "{t:'mand',cat:'d',rm:1}", "{t:'decrim',sub:'m'}", "{t:'decrim',sub:'all'}", "{t:'divert',cats:['d']}", "{t:'prison',beds:-500}", "{t:'immig',d:20}", "{t:'defense',d:-10}", "{t:'tariff',d:-5}", "{t:'ctax',d:20}", "{t:'erps',pct:50}", "{t:'estd',kind:'coal',yr:2040}", "{t:'eenv',d:1}", "{t:'egrid',d:5}", "{t:'eeff',d:5}", "{t:'erate',cap:3}", "{t:'eplant',src:'sol',gw:1,own:'util'}", "{t:'ecredit',src:['win'],d:10}", "{t:'cmw',d:2}", "{t:'mw',d:2}", "{t:'rentcap',cap:3}", "{t:'housing',units:1000,cost:2e5}"];
for (const [name, L, s] of [["right", RIGHT, -1], ["left", LEFT, 1]]) test(`laws the ${name} supports pull its way, and beliefs agree`, () => {
  for (const p of L) { const [l, v] = g.run(`(()=>{const p=${p};return[PROV[p.t].lean(p),pvOf([p]).reduce((a,x)=>a+x,0)]})()`); assert.ok(l * s > 0, `${p} lean ${l}`); assert.ok(v * s < 0 || /defense/.test(p), `${p} beliefs ${v}`); }
});
test("in a divided chamber more Republicans than Democrats back police and prisons, and more Democrats back reform", () => {
  const share = p => g.run(`(()=>{const P=[${p}],b={id:9,p:P,sp:{id:0,p:'I'},i:bi(P),def:stat(h0(),P)/rev(h0()),ver:{SH:P}},n={D:[0,0],R:[0,0]};for(const m of G.leg){if(m.P||!n[m.p])continue;n[m.p][1]++;if(vote(m,bv(b,P))>0)n[m.p][0]++}return[n.D[0]/n.D[1],n.R[0]/n.R[1]]})()`);
  for (const p of RIGHT.slice(0, 3)) { const [d, r] = share(p); assert.ok(r > d + .2, `${p}: D ${d}, R ${r}`); }
  for (const p of LEFT.slice(0, 2).concat(LEFT[5])) { const [d, r] = share(p); assert.ok(d > r + .2, `${p}: D ${d}, R ${r}`); }
});
test("a crime bill or a rent cap shows what it aims at on the drafting desk", () => {
  const h = t => g.run(`(()=>{TXT=${JSON.stringify(t)};TTL="Test Act";an();return cpDraftH().replace(/<[^>]+>/g," ")})()`);
  assert.match(h("Increase court funding by $89 million."), /People locked up\s+−\d/); assert.match(h("Freeze rents."), /Rents\s+−\d.*Private home building\s+−\d/s); assert.doesNotMatch(h("Give a tax credit of $200 to every veteran."), /People locked up|Rents /);
});
