"use strict";
// Read as a player, 2026-12-31: "Draft a narrower replacement bill" opened the desk with word for word the provision the court had just struck down, and a U.S. Senator was offered it for a state law.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const { run } = newGame("OH", "D", 5); run("tick(1);G.mm=[]");
const law = (text, fed = 0) => run(`(()=>{const r=parse(${JSON.stringify(text)},G.S[G.home],!!${fed});globalThis.zzLaw={id:9000,title:"Test Act",fed:${fed},q:1,st:"enacted",items:[{st:"void",p:r.P[0]}]};G.S[G.home].laws=[zzLaw];globalThis.zzStory=STY.crt.mk(zzLaw);G.cap=4;return STY.crt.ask(zzStory).opts[0].l})()`);
const draft = () => { run("TXT='';STY.crt.act(zzStory,'fix')"); return run("TXT"); };
test("the replacement does half as much, and the drafting desk can read it", () => {
  for (const [text, want] of [["Cap rent increases at 3% a year", /at 6% a year/], ["Raise the minimum wage by $2", /by \$1\.00$/], ["Raise income tax by 1 point", /by 0\.5 points/], ["Spend $150 million a year on infrastructure for 2 years", /\$75 million a year/], ["Charge power generators $20 per ton of carbon dioxide", /\$10\.0 per ton/], ["Lengthen sentences for violent crime by 20%", /by 10%/], ["Build 9,000 homes at $150,000 each over 3 years", /4,500 homes at \$150,000/]]) {
    assert.equal(law(text), "Draft a replacement that does half as much", text); const t = draft(); assert.match(t, want);
    assert.equal(run("parse(TXT,G.S[G.home],false).bad.length"), 0, t); assert.ok(run("parse(TXT,G.S[G.home],false).P.length") >= 1, t);
  }
});
test("a ban has no half: the button says it is the same provision", () => { assert.equal(law("Close every coal plant by 2035"), "Draft the provision again"); assert.match(draft(), /^Close every coal plant by 2035/); });
test("a state law is replaced in the state legislature and a federal one in Congress", () => {
  for (const [off, fed, open] of [[0, 0, true], [1, 0, true], [5, 0, false], [2, 0, false], [0, 1, false], [5, 1, true], [2, 1, true]]) { law("Raise income tax by 1 point", fed); run(`G.off=${off}`); assert.equal(run("!STY.crt.ask(zzStory).opts[0].lock"), open, `office ${off}, federal ${fed}`); run("G.off=0"); }
});
test("a letter about rent talks like a person", () => assert.doesNotMatch(require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/office.js"), "utf8"), /statewide housing cost ratio/));
