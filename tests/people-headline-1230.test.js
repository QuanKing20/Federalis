"use strict";
// The headline on People tells one dealing as a full sentence (stgMem, stage.js): the right person did it, and nothing is left hanging.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js"), SRC = path.join(ROOT, "src");
const start = (o = {}) => { const g = runtime(ROOT, FLAGS); g(`render=()=>{};startFresh();newGame(${JSON.stringify({ st: "PA", pt: "D", sd: 14, nm: "Dana Whitfield", start: "office", age: 40, se: "safe", ...o })});G.intro=0;MN.on=0;G.inbox=[]`); return g; };
const J = (g, s) => JSON.parse(g(`JSON.stringify(${s})`)), say = (g, t) => J(g, `stgMem({id:1,nm:"Thea Brooks",p:"D"},{t:${JSON.stringify(t)}})`);

test("who acted is told right, and an act nobody can be credited with is not told", () => {
  const g = start(), he = J(g, `heT({id:1,nm:"Thea Brooks",p:"D"},"their")`), him = J(g, `heT({id:1,nm:"Thea Brooks",p:"D"},"them")`);
  const cases = {
    "backed them in the leadership fight": "You backed Thea in the leadership fight", "backed their opponent in the leadership fight": "You backed Thea’s opponent in the leadership fight", "stood by them during the ethics probe": "You stood by Thea during the ethics probe",
    "called about the chair vote": "You called about the chair vote", "called for their resignation before they were cleared": /^You called for Thea’s resignation before s?he was cleared$/,
    "you gave them your word a second time": "You gave Thea your word a second time", "you broke your word: vote for Clean Water Act": "You broke your word to Thea: vote for Clean Water Act",
    "you never answered their request (Thea Brooks wants your endorsement)": "You never answered Thea’s request", "your office got their case moving": "Your office got Thea’s case moving",
    "voted for your Clean Water Act": "Thea voted for your Clean Water Act", "broke their promise on your Clean Water Act": `Thea broke ${he} promise on your Clean Water Act`, "repaid a favor with a commitment on your Clean Water Act": "Thea repaid a favor with a commitment on your Clean Water Act",
    "they spent their endorsement on you and you lost": `Thea spent ${he} endorsement on you and you lost`, "Robin Xiong told them you are no friend of their cause": `Robin Xiong told Thea you are no friend of ${he} cause`, "Robin Xiong warned them about you": "Robin Xiong warned Thea about you", "you said nothing while they were attacked for backing you": "You said nothing while Thea was attacked for backing you", "your farewell speech": "Thea was in the room for your farewell speech", "Robin Xiong vouched for you": "Robin Xiong vouched for you with Thea",
    "the record could not show what their Public Housing Renewal Act did": "", "the twelve-quarter reading of their Clean Air Act went both ways": "", "became chair of a State House committee": "", "the White House asked them to change their bill: a cut": "", "the meeting went badly": "", "kept the plants available": "", "something about your bill": "", "": "" };
  for (const [t, want] of Object.entries(cases)) want instanceof RegExp ? assert.match(say(g, t), want) : assert.equal(say(g, t), want, t);
  assert.ok(him);
});

// Every memory the game can store, read from its source: the fourth thing handed to remember().
function stored() {
  const out = new Set(); for (const f of fs.readdirSync(SRC).filter(f => f.endsWith(".js"))) { const s = fs.readFileSync(path.join(SRC, f), "utf8");
    for (const m of s.matchAll(/\bremember\(/g)) { let i = m.index + m[0].length, d = 0, q = "", nest = 0, arg = 0, cur = ""; const args = [];
      for (; i < s.length && i < m.index + 900; i++) { const c = s[i]; if (q) { cur += c; if (c === "\\") cur += s[++i]; else if (q === "`" && c === "$" && s[i + 1] === "{") { nest++; cur += s[++i]; } else if (q === "`" && nest && c === "}") nest--; else if (c === q && !nest) q = ""; continue; }
        if (/["'`]/.test(c)) q = c; else if (/[([{]/.test(c)) d++; else if (/[)\]}]/.test(c)) { if (!d) break; d--; } else if (c === "," && !d) { args.push(cur); cur = ""; continue; } cur += c; }
      args.push(cur); for (const lit of (args[3] || "").matchAll(/"([^"]{6,})"|'([^']{6,})'|`([^`]{6,})`/g)) { const t = (lit[1] || lit[2] || lit[3]); if (!/\$\{[^}]*[`"?]/.test(t) && / /.test(t)) out.add(t.replace(/^\$\{\w+\.nm\}/, "Robin Xiong").replace(/\$\{\w+\.nm\}/g, "Robin Xiong").replace(/“?\$\{\w+\.t\}”?/g, "“Clean Water Act”").replace(/\$\{[^}]*\}/g, "Ohio")); } } }
  return [...out]; }

test("every memory in the game gives a true, whole sentence or none", () => {
  const g = start(), all = stored(); assert.ok(all.length > 230, "memories read from the source: " + all.length); let told = 0;
  // what a colleague can have done, word for word; every other sentence has the player or a named third person as its subject
  const THEY = /^Thea (agreed to (co-sponsor|sponsor|mentor) you|worked with you|stood with you|gave you a|joined you|backed you when|endorsed your|voted (for|against|Present on) your|took over your|accepted your|rebuffed your|broke (her|his) promise on your|repaid|heard that you|worked out a compromise on your|met you off|ran your column|struck a vote trade with you|carried your bill|spent (her|his) endorsement on you|used your record|repaid you|was in the room for your farewell speech)/;
  const wrong = []; for (const t of all) { const s = say(g, t); if (!s) continue; told++;
    if (/\b(their|them)\b/.test(s) && !/^You (ran against|put them|asked them|attacked)/.test(s) && !/Thea/.test(s)) wrong.push([t, s]);
    if (/^Thea\b/.test(s) && !/^Thea’s/.test(s) && !THEY.test(s)) wrong.push([t, s]);
    if (!/^(You|Your|Thea|Robin Xiong)\b/.test(s)) wrong.push([t, s]);
    if (/^you/i.test(t) && t !== "your farewell speech" && /^Thea/.test(s) || /^You\b/.test(s) && /^they\b/.test(t)) wrong.push([t, s]);
    if (/^You (you|your|the|a)\b|undefined|\s$|[:,]$|Thea (were|are|have|oppose|do) |^Your( \S+){1,2}$/.test(s)) wrong.push([t, s]); }
  assert.deepEqual(wrong, []); assert.ok(told > 180, "told: " + told);
});

test("in played careers every headline on People is one of those sentences or a stated view", () => {
  let n = 0; for (const o of [{ st: "OH", pt: "R", sd: 3 }, { st: "PA", pt: "D", sd: 14 }]) { const g = start(o); g("advance=typeof advance=='undefined'?null:advance;for(let i=0;i<14;i++){try{G.mm=[];for(const it of G.inbox.filter(i=>i.st=='open'&&i.opts&&i.opts.length))inboxAct(it.id,it.opts[(it.id+i)%it.opts.length].id);tick(1)}catch(e){}}G.mm=[];if(G.en)G.en=null");
    const L = J(g, `[..."SH SS".split(" ")].flatMap(c=>members(c)).filter(m=>!m.P&&(m.mem||[]).length).map(m=>[m.nm,stgLast(m),m.mem.filter(e=>e.t).map(e=>[e.t,stgMem(m,e)])])`);
    for (const [nm, last, mem] of L) for (const [t, s] of [["", last], ...mem]) if (s) { n++; const f = nm.split(" ")[0]; assert.ok(s.startsWith("You") || s.startsWith(f + " ") || / (told|warned|asked|vouched) /.test(s), t + " => " + s); if (s.startsWith(f + " ")) assert.ok(!/^(you|your(?! farewell speech)|backed them|stood by them|called |the )/.test(t), t + " => " + s); assert.ok(!/^\S+ (the|you|your) /.test(s) || s.startsWith("You"), s); } }
  assert.ok(n > 60, "headlines read: " + n);
});
