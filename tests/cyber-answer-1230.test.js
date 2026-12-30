"use strict";
// A cyberattack is answered through networks, never with ships and the 60-day limit (docs/research/crises-abroad.md).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const pres = ty => { const g = newGame("GA", "D", 21); g.run(`render=function(){};G.off=2;syncSeat();setExec("pres",G.me);G.cap=4;frInit();G.fr.rd=60;
  G.fr.ks=Object.keys(FRK).filter(k=>k!=="${ty}");globalThis.c1=STY.frc.mk();c1.d.ty="${ty}"`); return g; };
test("a cyberattack offers a network strike and no ships; every other crisis keeps its forces", () => {
  const g = pres("cyber"), a = J(g, "STY.frc.ask(c1)"); assert.equal(J(g, "c1.d.t"), "Cyberattack on American infrastructure");
  assert.ok(a.opts.some(o => o.id === "strike" && /networks/.test(o.l))); assert.ok(!a.opts.some(o => o.id === "deploy")); assert.match(a.body, /within 48 hours/); assert.doesNotMatch(a.body, /Sending forces/);
  for (const ty of ["border", "oil", "test", "chem", "embassy", "ally"]) { const b = J(pres(ty), "STY.frc.ask(c1).opts.map(o=>o.id)"); assert.ok(b.includes("deploy") && !b.includes("strike"), ty); }
});
test("the strike calms the world, starts no 60-day limit, costs less than a deployment, and is judged later in its own words", () => {
  for (const [truth, want] of [[0, /attacks stopped/], [1, /Nobody has proved/], [2, /wrong country/]]) {
    const g = pres("cyber"), tn = J(g, "G.fr.tn"); g.run(`c1.d.truth=${truth}`); assert.match(g.run('STY.frc.act(c1,"strike")'), /written notice/);
    assert.ok(J(g, "G.fr.tn") < tn); assert.equal(J(g, "c1.d.wp==null&&c1.stg===0"), true); assert.equal(J(g, "STY.frc.ask(c1)"), null);
    g.run("pcReveal(c1)"); const t = J(g, "c1.log.map(l=>l.t).join(' ')"); assert.match(t, want); assert.doesNotMatch(t, /deployment|troops/);
  }
});
test("the notes give the sources", () => { const t = fs.readFileSync("docs/research/crises-abroad.md", "utf8"); for (const u of ["uscode/text/10/395", "nbcnews.com", "pbs.org", "2026-12-30"]) assert.ok(t.includes(u), u); });
