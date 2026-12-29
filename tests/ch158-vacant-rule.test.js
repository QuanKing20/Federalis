"use strict";
const { test } = require("node:test"),
  assert = require("node:assert/strict");
const { load } = require("./harness"),
  { previewLoader } = require("../tools/qa/play/preview-load");
for (const [name, loader] of [
  ["root", load],
  ["desktop", previewLoader()],
]) {
  for (const vacant of [true, false])
    for (const choice of ["soft", "go", "fin"]) {
      test(
        name +
          ": " +
          (vacant
            ? "stale agency rule closes without effect"
            : "current agency rule finalizes once") +
          " (" +
          choice +
          ")",
        () => {
          const g = loader();
          g.run(
            'newGame({st:"GA",pt:"R",sd:41,nm:"Rule QA",start:"office",age:45});render=function(){};G.off=1;syncSeat();G.cap=9;G.inbox=[]',
          );
          const r = JSON.parse(
            g.run(
              `JSON.stringify((()=>{const a=agOf("S","inf"),head=headOf(a); if(!head)throw Error("fixture needs department head");briefItem("S","rule",a);const it=G.inbox.find(i=>i.sub==="rule");it.rule=RULES.inf[1];if(${vacant})a.head=null;const before=G.ex.ord.length;inboxAct(it.id,"${choice}");const first=G.ex.ord.length;inboxAct(it.id,"${choice}");return {status:it.st,res:it.res,orders:first-before,duplicate:G.ex.ord.length-first}})())`,
            ),
          );
          assert.equal(r.status, "done");
          assert.match(
            r.res,
            vacant
              ? /official named in this matter has left office/
              : /Rule finalized/,
          );
          assert.equal(r.orders, vacant ? 0 : 1);
          assert.equal(r.duplicate, 0);
        },
      );
    }
  test(name + ": invalid stale rule does not issue an order", () => {
    const g = loader();
    g.run(
      'newGame({st:"GA",pt:"R",sd:41,nm:"Rule QA",start:"office",age:45});render=function(){};G.off=1;syncSeat();G.cap=9;G.inbox=[]',
    );
    const r = JSON.parse(
      g.run(
        'JSON.stringify((()=>{const it={id:999,k:"exec",sub:"rule",ag:"inf",st:"open",rule:["bad",.5,[]]};const n=G.ex.ord.length;exAct(it,"go",0);return {st:it.st,res:it.res,orders:G.ex.ord.length-n}})())',
      ),
    );
    assert.equal(r.st, "done");
    assert.match(r.res, /No rule was issued/);
    assert.equal(r.orders, 0);
  });
}

for (const [name, loader] of [
  ["root", load],
  ["desktop", previewLoader()],
]) {
  for (const [kind, edit, message] of [
    ["replacement head", "it.mid=-1", /left office/],
    [
      "missing department",
      "it.ag='missing'",
      /department is no longer available/,
    ],
    ["missing rule", "delete it.rule", /No rule was issued/],
  ]) {
    test(
      name +
        ": reject " +
        kind +
        " before changing any executive orders or groups",
      () => {
        const g = loader();
        g.run(
          'newGame({st:"GA",pt:"R",sd:41,nm:"Rule QA",start:"office",age:45});render=function(){};G.off=1;syncSeat();G.cap=9;G.inbox=[]',
        );
        const result = JSON.parse(
          g.run(`JSON.stringify((()=>{
      const a=agOf("S","inf");
      briefItem("S","rule",a);
      const it=G.inbox.find(i=>i.sub==="rule");
      it.rule=RULES.inf[1];
      ${edit};
      const state=()=>JSON.stringify([G.grp,G.ex,G.cap,R]);
      const before=state();
      inboxAct(it.id,"fin");
      return {unchanged:state()===before,status:it.st,message:it.res};
    })())`),
        );
        assert.equal(result.status, "done");
        assert.match(result.message, message);
        assert.ok(result.unchanged);
      },
    );
  }
}
