"use strict";
// Court news: the player always hears about challenges to their own laws; quiet cases about others' laws stay in the case file and the Courts tab, not the news.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const {runtime} = require("./desktop-runtime");
const ROOT = path.join(__dirname, "..", "desktop-preview");

const go = (own, sd) => {
  const run = runtime(ROOT); run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st: "OH", pt: "D", sd, nm: "News", start: "office", age: 35 }) + ");G.intro=0;MN.on=0");
  // open cases until one has a weak claim (quiet), same titles for both runs
  return JSON.parse(run(`(()=>{const out=[];for(let i=0;i<40&&out.length<6;i++){const t="Probe Act "+i,c=ctOpen({src:'law',lv:'S',t,P:[{t:'sp',d:1}],refs:[],own:${own},sp:${own?0:777777},par:'${"R"}'}); if(c.sal<.4)out.push(t)}
    const news=G.news.slice(0,60).map(n=>n.h);let nh=G.news[0];for(let q=0;q<10;q++){tick(1);for(let i=0;i<G.news.length&&G.news[i]!==nh;i++)news.push(G.news[i].h);nh=G.news[0]}
    const per=out.map(t=>({t,n:news.filter(h=>h.includes(t)).length,story:(G.sto.find(s=>s.cid!==undefined&&G.ct.cs.find(c=>c.sid===s.id&&c.t===t))||{lines:[]}).lines.length}));return JSON.stringify(per)})()`));
};
test("a weak case against the player's own law is announced; the same weak case against someone else's law is not", () => {
  const mine = go(1, 11), theirs = go(0, 11);
  assert.ok(mine.length >= 2 && theirs.length >= 2, "enough weak cases found: " + mine.length + "/" + theirs.length);
  assert.ok(mine.every(x => x.n >= 1), "every challenge to the player's law makes the news: " + JSON.stringify(mine));
  assert.ok(theirs.every(x => x.story >= 1), "the case file still records the case: " + JSON.stringify(theirs));
  assert.ok(theirs.reduce((a, x) => a + x.n, 0) < mine.reduce((a, x) => a + x.n, 0) / 2, "quiet cases make far fewer headlines");
});
