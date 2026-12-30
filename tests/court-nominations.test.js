"use strict";
// docs/research/court-nominations.md: 6 of 9 first choices sent to a Senate of the other party since 1969 were confirmed.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
test("facing a hostile Senate, a computer-run President's first choice is confirmed about two times in three", () => {
  let ok = 0, n = 0, own = 0;
  for (const sd of [3, 4, 5, 6]) { const g = newGame("OH", "D", sd);
    const r = JSON.parse(g.run(`JSON.stringify((()=>{const base=saveText(),o=[];for(let q=0;q<30;q++){loadText(base);G.n.q=5+q;const c=chief("F");const other=c.p=="D"?"R":"D";c.ideo=c.p=="D"?-.6:.6;let k=0;for(const m of G.USS){m.p=k++<56?other:c.p;m.ideo=(m.p=="D"?-1:1)*.55;m.fac=undefined}organize("USS");
      const C=G.ct,i=0,id=C.sc.F[i];C.sc.F[i]=null;const v={lv:"F",i,q:G.n.q,f:0};C.vac.push(v);ctNom("F",v);const w=C.sc.F[i];o.push([w!=null&&w!==id?1:0,w!=null&&who(w)&&who(w).p===c.p?1:0])}loadText(base);return o})())`));
    for (const [a, b] of r) { n++; ok += a; own += b; } }
  assert.ok(ok / n > .55 && ok / n < .85, `confirmed ${ok} of ${n}`); assert.ok(own > 0, "some keep the President's own party: " + own);
});
