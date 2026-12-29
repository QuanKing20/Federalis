const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");

function vacancy(level) {
  const g = newGame("OH", "D", 3);
  g.ctx.level = level;
  g.run(`
    ctInit();
    G.off = level === "F" ? 2 : 1;
    chief(level).P = 1;
    const vacancy = {lv: level, i: 0, q: G.n.q};
    G.ct.sc[level][0] = null;
    G.ct.vac.push(vacancy);
    ctNom(level, vacancy);
    const nomination = G.ex.nom.at(-1);
    const notice = G.inbox.find(x => x.key === "jn" + nomination.id);
  `);
  return g;
}

for (const level of ["F", "S"]) {
  test("Court " + level + " retains the advertised age across save and confirmation", () => {
    const g = vacancy(level);
    const ages = Array.from(g.run("notice.body").matchAll(/age (\d+)/g), m => Number(m[1]));
    assert.equal(ages.length, 3);
    for (let i = 0; i < ages.length; i++) {
      assert.ok(ages[i] >= 48 && ages[i] <= 61);
      g.ctx.choice = i;
      assert.equal(g.run("jAge(nomination.cands[choice])"), ages[i]);
    }
    g.run(`
      G = JSON.parse(JSON.stringify(G));
      const saved = G.ex.nom.at(-1);
      G.n.q += 4;
      ctSeat(saved, saved.cands[1]);
    `);
    assert.equal(g.run("jAge(benchOf(level)[0])"), ages[1] + 1);
  });
}

test("Older nominations still get an age and use the same number of random draws", () => {
  const current = vacancy("F"), legacy = vacancy("F");
  legacy.run("delete nomination.cands[0].age0; delete nomination.cands[0].qj");
  for (const g of [current, legacy]) g.run("ctSeat(nomination, nomination.cands[0])");
  const age = legacy.run("jAge(benchOf(level)[0])");
  assert.ok(age >= 48 && age <= 61);
  assert.equal(current.run("rnd()"), legacy.run("rnd()"));
});
