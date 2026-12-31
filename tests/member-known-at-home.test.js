// A sitting member is better known at home than a newcomer, by the same rule for the player as for everyone else (docs/research/incumbents.md).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), { newGame } = require("./desktop-hourly-harness.js");

test("the player starts a re-election as well known as any other new member, and better known than an ordinary challenger", () => {
  let lead = 0, n = 0;
  for (const [st, pt, sd] of [["OH", "D", 1], ["NH", "R", 2], ["TX", "R", 3], ["CA", "D", 4], ["GA", "R", 5], ["PA", "D", 6]]) {
    const r = JSON.parse(newGame(st, pt, sd).run(`(()=>{tick();const C=G.camp,m={...G.me,P:0,id:-5},o=csNew0({...C,seat:m},m,1).nid,them=[...C.hop.D,...C.hop.R].filter(c=>c!==G.me&&!c.hi).map(c=>cs(C,c).nid);return JSON.stringify({own:C.seat===G.me,me:cs(C,G.me).nid,npc:o,them,wide:pwNidFor("gov"),home:pwNid()})})()`));
    assert.ok(r.own); assert.ok(Math.abs(r.me - r.npc) < 1e-9, JSON.stringify(r)); assert.ok(r.me >= 45 && r.me <= 60, "a first-term member: " + r.me);
    assert.equal(r.home, r.me); assert.ok(r.wide < 15, "but not across the state: " + r.wide);
    for (const x of r.them) { n++; if (r.me - x >= 20) lead++; }
  }
  assert.ok(n >= 6 && lead === n, `${lead} of ${n} newcomers trail by 20 points or more`);
});

test("being known in the district does not carry over to a wider race, and a senator without a race this year is still known", () => {
  const r = JSON.parse(newGame("OH", "D", 8).run(`(()=>{tick();const C=G.camp,before=cs(C,G.me).nid,kb=C.kb;cs(C,G.me).nid+=9;const want=cs(C,G.me).nid-kb;let i=0;const y=C.yr;while(G.camp===C&&!C.res&&i++<12){tick()}const seen=[G.me.nid];const o={kb,want,before,after:G.me.nid};G.camp=null;o.home=G.off>=0?pwNid():null;o.wide=pwNidFor("gov");G.off=-1;o.out=pwNid();return JSON.stringify(o)})()`));
  assert.ok(r.kb > 25, JSON.stringify(r)); assert.ok(r.after < 45, "the district's share stays behind: " + JSON.stringify(r));
  if (r.home != null) assert.ok(r.home >= 45); assert.ok(r.wide < 45); // 2026-12-30: the district no longer forgets its former member overnight (docs/research/incumbents.md, "A district remembers its former member"); only the wider race starts lower
  assert.ok(r.out > 40, "the district still knows a former member: " + JSON.stringify(r));
});

test("the figures the rule rests on are written down", () => {
  const t = fs.readFileSync(path.join(__dirname, "../docs/research/incumbents.md"), "utf8");
  for (const s of ["Craig Johnson", "Darrel Aubertine", "092408_September_SNY_Senate_Poll_Release.pdf", "Pilcher-Cook"]) assert.ok(t.includes(s), s);
});
