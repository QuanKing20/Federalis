"use strict";
// Who may run for President and for governor, in the game that ships (desktop-preview). tests/govlimits.test.js checks the classic copy in src/, so a mistake in the shipped rules went unnoticed.
// Sources opened 2027-01-01 (docs/research/candidacy.md, "Verification round 3"):
//  President: Twenty-Second Amendment, https://www.archives.gov/founding-docs/amendments-11-27
//  Nebraska: Art. IV-1, https://nebraskalegislature.gov/laws/articles.php?article=IV-1
//  Montana: Art. IV, sec. 8, https://archive.legmt.gov/bills/mca/title_0000/article_0040/part_0010/section_0080/0000-0040-0010-0080.html
//  Wyoming: W.S. 22-5-103, https://wyoleg.gov/statutes/compress/title22.pdf
// tools/qa/planted-faults.js breaks each of these rules in memory and checks that this file fails.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const J = (g, x) => JSON.parse(g.run(`JSON.stringify(${x})`));

test("a former President who won twice may not run a third time; one who won once may", () => {
  const g = newGame("OH", "D", 8); g.run("G.off=-1;G.me.hi=3");
  assert.match(g.run('G.me.pt=2;eligP("pres")'), /Twenty-Second Amendment/);
  assert.equal(g.run('G.me.pt=1;eligP("pres")'), "");
  assert.equal(g.run('G.me.pt=2;legal("pres").ok?1:0'), 0, "the filing desk refuses too");
  assert.deepEqual(J(g, `(()=>{const m=G.USS.find(x=>!x.P&&ageOf(x)>=40&&ageOf(x)<65&&eligible(x,"pres"));const r=[];for(const n of[0,1,2]){m.pt=n;r.push(eligible(m,"pres"))}return r})()`), [true, true, false], "the same for everybody else");
});
test("a sitting President in a second term may not run again; one in a first term may", () => {
  const g = newGame("OH", "D", 8);
  assert.match(g.run('G.off=2;G.me.pt=0;G.me.tm=2;eligP("pres")'), /two terms as President/);
  assert.equal(g.run('G.me.pt=1;G.me.tm=1;eligP("pres")'), "");
});
test("a sitting governor stops at the state's own limit", () => {
  const at = (st, tm) => newGame(st, "D", 8).run(`G.off=1;G.me.gn=${tm};G.me.tm=${tm};eligP("gov")`);
  assert.equal(at("OH", 1), ""); assert.match(at("OH", 2), /two consecutive terms/); assert.match(at("VA", 1), /Virginia/); assert.equal(at("IL", 5), "");
});
test("two terms in a lifetime means for good, however long ago", () => {
  const g = newGame("CA", "D", 8); assert.match(g.run('G.off=-1;G.me.gn=2;eligP("gov")'), /two terms in a lifetime/); assert.equal(g.run('G.me.gn=1;eligP("gov")'), "");
});
// Leave after two terms in a row, then ask at every quarter of every later race: which election years are open, from the first day of filing to the vote?
const races = (st, tm = 2) => J(newGame(st, "D", 8), `(()=>{G.off=-1;G.me.gn=${tm};let y=2028;while(!govUpC(G.home,y))y++;const left=y,m=G.USS.find(x=>!x.P&&ageOf(x)>=35&&ageOf(x)<60&&eligible(x,"gov"));
  G.me.gz={q:(left-2027)*4+3,tm:${tm},st:G.home};m.gz={...G.me.gz};const yrs=m.yrs,o=[];
  for(let e=left;e<=left+12;e++)if(govUpC(G.home,e))for(let k=e===left?3:0;k<4;k++){G.n.q=(e-2027)*4+k;o.push([e-left,eligP("gov")?0:1,eligible(m,"gov")?1:0,(eligP("gov").match(/again in (\\d{4})/)||[0,0])[1]-left])}
  return o})()`);
const open = (r, i) => [4, 8, 12].map(n => { const q = r.filter(x => x[0] === n).map(x => x[i]); assert.equal(q.length, 4); assert.equal(new Set(q).size, 1, `the answer does not change inside a race year: ${n} years on, ${q}`); return q[0]; });
test("Indiana, Oregon, Kentucky, Tennessee and Nebraska: out for one term, then free to file from the first day", () => {
  for (const st of ["IN", "OR", "KY", "TN", "NE"]) { const r = races(st); assert.deepEqual(open(r, 1), [1, 1, 1], st); assert.deepEqual(open(r, 2), [1, 1, 1], st + ", everybody else"); assert.equal(r[0][1], 0, st + ": not a third term in a row"); }
  assert.equal(newGame("NE", "D", 8).run('G.off=-1;G.me.gn=2;G.n.q=17;G.me.gz={q:15,tm:2,st:"NE"};eligP("gov")'), "", "nor are they told to wait in the years between, when the next race is already open to them");
});
test("Montana and Wyoming: out for two terms, and told the year", () => {
  for (const st of ["MT", "WY"]) { const r = races(st); assert.deepEqual(open(r, 1), [0, 1, 1], st); assert.deepEqual(open(r, 2), [0, 1, 1], st + ", everybody else"); assert.equal(r.find(x => x[0] === 4)[3], 8, st + ": the year it gives is the year it opens"); }
});
test("a governor who leaves after one term has no wait", () => { assert.deepEqual(open(races("MT", 1), 1), [1, 1, 1]); });
test("resigning in any quarter of the second term does not shorten the wait (Wyoming: \"but for resignation, would have served\")", () => {
  for (const [st, races] of [["WY", 2], ["MT", 2], ["NE", 1]]) {
    const r = J(newGame(st, "D", 8), `(()=>{G.off=-1;G.me.gn=2;let w=2030;while(!govUpC(G.home,w))w++;const o=[];
      for(let q=(w+1-2027)*4;q<=(w+4-2027)*4+3;q++){G.me.gz={q,tm:2,st:G.home};o.push([8,12,16].map(n=>{G.n.q=(w+n-2027)*4;return eligP("gov")?0:1}).join(""))}return o})()`);
    assert.equal(r.length, 16); assert.deepEqual([...new Set(r)], [races === 2 ? "011" : "111"], st);
  }
});
