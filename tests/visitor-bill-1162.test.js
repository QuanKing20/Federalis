"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();

for (const layout of ["A", "B"]) {
  test("Visiting a second chamber shows the sponsored bill without granting floor powers, layout " + layout, () => {
    const {run} = load();
    run('newGame({st:"OH",pt:"D",sd:338,start:"legislator"}); MN.on=0; CHV="SH"; chvSync(["SH","SS","USH","USS"],"SH"); CHV="SS"');
    const read = () => run('LGX.render(__qaData)', layout);
    assert.doesNotMatch(read(), /data-sponsored=/);
    run('const sent=G.bills.find(b=>b.ch==="SS"); sent.org="SH"; sent.sp={id:0,p:"D"}; sent.req=false; sent.t="Credit <Ohio>"; G.foc=sent.id');
    const before = run("saveText()");
    const html = read();
    const card = html.match(/<article [^>]*data-sponsored="\d+"[^>]*>[\s\S]*?<\/article>/g) || [];
    assert.equal(card.length, 1);
    assert.match(card[0], /Credit &lt;Ohio&gt;/);
    assert.match(card[0], /History/);
    assert.doesNotMatch(card[0], /<button|onclick=|<select|<input/);
    assert.equal(run("saveText()"), before);
    run("sent.req=true");
    assert.doesNotMatch(read(), /data-sponsored=/);
    run('sent.req=false; CHV="SH"; sent.ch="SH"; sent.cm=null; G.foc=0');
    assert.match(read(), /Draft (a bill|another)/);
    assert.doesNotMatch(read(), /data-sponsored=/);
  });
}
