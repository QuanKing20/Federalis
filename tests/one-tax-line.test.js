// An amendment that pays for a bill by raising a tax the bill already raises makes one increase, never two lines for the same tax.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const g = newGame("OH", "D", 7);

test("paying for a bill that already raises the tax makes that one increase larger", () => {
  const r = JSON.parse(g.run(`(()=>{const go=P=>{const b={id:-9,lvl:"S",ch:"SH",ec:"hlt",p:P,ver:{},sp:{id:-1,p:"D"}},a=amendOpts(b,P).find(x=>x.id=="ofinc");return a&&{l:a.l,d:a.d,w:fbWords(b,P,a),Q:a.fn(P),bill:stat(G.S.OH,a.fn(P))-stat(G.S.OH,P)}};
    const cost={t:"sp",k:"hlt",d:160,o:1},one=go([cost]),two=go([cost,{t:"tax",k:"inc",d:.25,o:1}]),late=go([cost,{t:"tax",k:"inc",d:.25,o:1,len:8}]);return JSON.stringify({one,two,late})})()`));
  assert.equal(r.one.Q.filter(p => p.t === "tax").length, 1); assert.match(r.one.l, /^Pay for it with a /);
  const T = r.two.Q.filter(p => p.t === "tax"); assert.equal(T.length, 1, JSON.stringify(r.two)); assert.ok(T[0].d > .25 && T[0].o === 1);
  assert.ok(r.two.bill < 0, "the larger tax brings in more money");
  assert.match(r.two.l, /^Pay for it by raising the income tax [\d.]+ points instead of 0\.25$/); assert.match(r.two.w, /^it were paid for: the income tax increase in the bill goes from 0\.25 to /);
  assert.equal(r.late.Q.filter(p => p.t === "tax").length, 2, "a temporary increase stays its own line");
});

test("no bill in ten years of play lists the same tax twice", () => {
  const n = JSON.parse(g.run(`(()=>{const ids=new Set(),bad=[];for(let q=0;q<40;q++){tick();for(const b of G.bills){ids.add(b.id);for(const P of Object.values(b.ver||{})){const T=P.filter(p=>p.t=="tax"&&p.d>0&&p.len==null&&p.until==null).map(p=>p.k+(p.dl||0));if(new Set(T).size<T.length)bad.push([b.t,P])}}}return JSON.stringify({n:ids.size,bad})})()`));
  assert.ok(n.n > 100, n.n + " bills read"); assert.deepEqual(n.bad, []);
});
