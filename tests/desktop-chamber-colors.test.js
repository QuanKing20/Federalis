"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");
test("chamber keys sample actual seat shades from the center out to each wing", () => {
  const run = runtime(ROOT);
  for (const party of ["D", "R"]) {
    const key = run("chamberPartyKey(__qaData)", party);
    const colors = [0, 0.5, 1].map((n) =>
      run("chamberPartyInk(__qaData.party,__qaData.n)", {
        party,
        n: party === "D" ? -n : n,
      }),
    );
    assert.ok(key.includes(colors[0]) && key.includes(colors[2]));
    const [center, mid, wing] = colors.map((c) => run("cssRgb(__qaData)", c));
    assert.ok(
      mid[party === "D" ? 2 : 0] > mid[1] &&
        mid[1] > mid[party === "D" ? 0 : 2],
    );
    const light = (c) => run("relLum(__qaData)", c);
    assert.ok(light(center) > light(mid) && light(mid) > light(wing));
  }
});
test("Present matches roll-call gold and remains distinct from an undecided seat", () => {
  const run = runtime(ROOT);
  run(
    'window.__CIR_REFINE__=false;render=()=>{}; startFresh(); newGame({st:"OH",pt:"D",sd:42,nm:"T",start:"office",age:40}); MN.on=0; G.intro=0; const colorBill=G.bills.find(b=>b.ch==="SH"); colorBill.st="calendar"; HM="b"+colorBill.id',
  );
  for (const [choice, ink] of [
    [2, "#d9bb81"],
    [1, "#86bba0"],
    [0, "#d68b82"],
  ]) {
    run('G.act["v"+colorBill.id]=__qaData', choice);
    const save = run("saveText()"),
      html = run('LGX.render("B")');
    assert.match(html, /lgx-sw present"><\/i>Present/);
    const seat = html.match(
      /<g class="seat[^"]*\bme\b[^"]*"[^>]*>[\s\S]*?<\/g>/,
    )[0];
    assert.equal(seat.match(/class="seat-tile"[^>]*fill="([^"]+)"/)[1], ink);
    assert.notEqual(ink, "#8c9aa7");
    assert.equal(run("saveText()"), save);
  }
});
