"use strict";
// The people on the Office card: what they remember most, how they deal, what they share with the player and what they hold against the player's bill (docs/research/npc-character.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const start = () => { const run = runtime(ROOT, FLAGS); run(`render=()=>{};startFresh();newGame({st:"PA",pt:"D",sd:14,nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;G.inbox=[];globalThis.cards=()=>officePeopleH().split('class="office-person"').slice(1).map(x=>x.replace(/<[^>]*>/g," ").replace(/\\s+/g," "))`); return run };

test("the Office card tells the story that weighs most, not the newest courtesy", () => {
  const r = J(start(), `(()=>{const m=who(G.ld.SH.lead);m.mem=[];remember(m,"help",8,"your vote passed their act",0);G.n.q++;remember(m,"slight",-2,"you missed their hearing",0);remember(m,"ally",2,"you called to stay in touch",0);const up=cards().find(x=>x.includes(m.nm));
    remember(m,"slight",-30,"you called them a coward on the floor",0);const down=cards().find(x=>x.includes(m.nm));m.mem=m.mem.filter(e=>/stay in touch/.test(e.t));m.rel=2;const only=cards().find(x=>x.includes(m.nm));return{up,down,only}})()`);
  assert.match(r.up, /your vote passed their act/); assert.doesNotMatch(r.up, /stay in touch|hearing/); assert.match(r.down, /coward/); assert.match(r.only, /stay in touch/, "a courtesy is still better than nothing");
});
