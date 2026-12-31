"use strict";
// Campaign-poster portraits (docs/research/portrait-posters.md): a poster for every painting, colors that say the same as the party badge, a way back to the paintings,
// and people kept out of new careers without touching any career that already shows them.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const wiz = () => { const run = runtime(ROOT, "?pid75=1&ch102=1&ch57cat=1"); run("render=()=>{};startFresh();MN.on=1"); return run; };
const J = (run, code) => JSON.parse(run("JSON.stringify(" + code + ")"));
const career = pid => { const run = wiz(); run(`ngPid('${pid || "pilot3001"}');NG.nm='Dana Reyes';NG.pa='D';wzBegin()`); return run; };

test("every painting has a poster, and every poster holds the three color sets of the game", () => {
  const P = fs.readdirSync(path.join(ROOT, "assets/portraits")).filter(f => /[a-g]\.webp$/.test(f)).map(f => f.slice(0, -5)).sort();
  const S = fs.readdirSync(path.join(ROOT, "assets/posters")).map(f => f.replace(/\.svg$/, "")).sort();
  assert.ok(P.length >= 1883); assert.deepEqual(S, P);
  const run = wiz(), pal = J(run, "PP_PAL"), head = fs.readFileSync(path.join(ROOT, "assets/posters", S[0] + ".svg"), "utf8").split("<image")[0];
  for (const [k, c] of Object.entries(pal)) {
    const f = new RegExp(`<filter id="${k.toLowerCase()}".*?</filter>`).exec(head)[0], T = [...f.matchAll(/tableValues="([^"]+)"/g)].map(m => m[1].split(" ").map(Number));
    c.slice(0, 4).forEach((hex, i) => [1, 3, 5].forEach((o, ch) => assert.ok(Math.abs(parseInt(hex.slice(o, o + 2), 16) / 255 - T[ch][i]) < .002, k + " tone " + i)));
    assert.ok(head.includes(c[4]), k + " background");
    const x = new RegExp(`<filter id="${k.toLowerCase()}x".*?</filter>`).exec(head)[0], X = [...x.matchAll(/tableValues="([^"]+)"/g)].map(m => m[1].split(" ").map(Number));
    for (let ch = 0; ch < 3; ch++) for (let i = 0; i < 4; i++) assert.equal(X[ch][i * 8], T[ch][i], k + ": the large version has the same tones");
    assert.ok(head.includes(`#${k}X:target`) && head.includes(`<g id="${k}X"/>`));
  }
  for (const f of S) assert.equal(fs.readFileSync(path.join(ROOT, "assets/posters", f + ".svg"), "utf8").split("<image")[0], head, f + " has its own colors");
});

test("the color says what the party badge says, and follows a change of party", () => {
  const run = career(), pal = m => run(`ppPal(${m})`);
  assert.equal(run("CHALL.flatMap(members).filter(m=>!m.P).every(m=>ppPal(m)===m.p)"), true, "every legislator, also with an earlier job on file");
  assert.equal(run("ppPal(G.S[G.home].gm||{p:'R',job:'lawyer'})!=='N'"), true);
  run("var m=members('SH').find(x=>!x.P&&x.p==='D'&&pfFile(x))"); assert.match(run("pfImg(m,60,'')"), /assets\/(judges\/)?posters\/\w+\.svg#D"/, "a floor leader may wear a face from the judges' set (castBench), in the same colors");
  run("m.p='R'"); assert.match(run("pfImg(m,60,'')"), /\.svg#R"/); run("m.ind=1"); assert.match(run("pfImg(m,60,'')"), /\.svg#N"/);
  for (const [who, m] of [["a judge", "{p:'R',jlv:'F',id:9}"], ["a constituent", "{p:'D',cn:1,id:9}"], ["the head of a company", "{p:'D',ent:1,id:9}"], ["an independent", "{p:'D',aff:'I',id:9}"], ["nobody", "null"]]) assert.equal(pal(m), "N", who);
  assert.equal(run("G.ct.sc.F.length+G.ct.sc.S.length>10&&G.ct.sc.F.concat(G.ct.sc.S).every(id=>who(id)&&ppPal(who(id))==='N')"), true, "the justices of the real career");
  assert.equal(pal("G.me"), "D"); run("G.me.aff='I'"); assert.equal(pal("G.me"), "N");
});

test("your own staff has no party color, and drawing a face creates nothing", () => {
  const run = career(); run("var m=members('SH').find(x=>!x.P&&x.p==='D');delete G.me.crew;var before=JSON.stringify(G);pfImg(m,60,'')");
  assert.equal(run("JSON.stringify(G)===before"), true);
  run("G.me.crew={ld:[{m}],cd:null}"); assert.equal(run("ppPal(m)"), "N"); run("G.me.crew={ld:[],cd:{l:[{m}]}}"); assert.equal(run("ppPal(m)"), "N"); run("G.me.crew={ld:[],cd:null}"); assert.equal(run("ppPal(m)"), "D");
});

test("a new character has no party color until a party is chosen", () => {
  const run = wiz(); run("ngPid('pilot3009');NG.pa='R';NG.prm=null;MN.step=0"); assert.equal(run("ppNew()"), "U", "gray until the party step: plum would say independent"); assert.match(run("ngPort(200)"), /data-pp="U" src="assets\/posters\/pilot3009\w\.svg#N"/);
  run("MN.step=2"); assert.equal(run("ppNew()"), "U", "still gray on the party page until one is pressed"); run("NG.nm='Dana Reyes'"); assert.equal(run("wzAllowed(5)"), 2); run("ngParty('R')"); assert.equal(run("ppNew()"), "R"); assert.match(run("cwStage()"), /pilot3009\w\.svg#R/); run("NG.pa='I'"); assert.equal(run("ppNew()"), "N");
});

test("Settings switches to the paintings and back, and everybody keeps the same face", () => {
  const run = career(), faces = "JSON.stringify(CHALL.flatMap(members).map(m=>pfImg(m,60,'')).filter(Boolean).map(h=>/(?:posters|portraits)\\/(\\w+)\\./.exec(h)[1]))", a = run(faces);
  assert.ok(JSON.parse(a).length > 10); run("ST.pst='paint'"); assert.equal(run(faces), a);
  assert.match(run("pfImg(G.me,60,'')"), /src="assets\/portraits\/pilot3001\w\.webp"/); assert.doesNotMatch(run("pfImg(G.me,60,'')"), /data-pp/);
  run("ST.pst='poster'"); assert.match(run("pfImg(G.me,60,'')"), /assets\/posters\/pilot3001\w\.svg#D/);
});

test("a poster that fails to load is replaced by the same person at the nearest age, in the same color", () => {
  const run = career(); run("var im={parentNode:1,dataset:{},s:'assets/posters/pilot3001c.svg#R',getAttribute(){return this.s},set src(v){this.s=v},removeAttribute(){}};pfRecover(im)");
  assert.match(run("im.s"), /^assets\/posters\/pilot3001[bd]\.svg#R$/);
});

test("thirteen people are not offered and not given to anyone in a new career", () => {
  const run = wiz(); assert.equal(run("PF_OUT.size"), 13); assert.equal(run("[...PF_OUT].every(i=>pfIdx().has(i))"), true, "they stay in the library for careers that have them");
  assert.equal(run("pfList(PFF_DEF()).some(e=>PF_OUT.has(e.i))||cwLooks().flat().some(e=>PF_OUT.has(e.i))"), false);
  const g = career(); assert.equal(g("G.cast.out"), 1);
  g("for(let i=0;i<24;i++)nq()"); assert.equal(g("Object.values(G.cast.f).filter(f=>PF_OUT.has(f)).length"), 0); assert.ok(g("Object.keys(G.cast.f).length") > 40);
});

test("a career from before keeps every face, also one of the thirteen, and Play again keeps the player's", () => {
  const run = career(); run("delete G.cast.out;var id=+Object.keys(G.cast.f).find(i=>!castPlayerFace||G.cast.f[i]);G.cast.f[id]='studio0015';castHold();var was=JSON.stringify(G.cast.f)");
  run("nq()"); assert.equal(run("G.cast.f[id]"), "studio0015"); assert.equal(run("G.cast.out"), undefined);
  const w = wiz(); w("NG.keep='studio0018';ngPid('studio0018')"); assert.match(w("cwStage()"), /studio0018\w\.svg/);
  assert.equal(w("cwLooks().flat().filter(e=>PF_OUT.has(e.i)).map(e=>e.i).join()"), "studio0018");
});

test("no combination of filters leads to an empty wall", () => {
  const run = wiz(), bad = J(run, `(()=>{const bad=[],D=PFF_DEF();for(const g of [-1,0,2])for(const h of ["",...cwHairs().map(x=>x[0])])for(const sk of ["","l","m","d"])for(const gl of [0,1])for(const fh of [0,1]){
    const f={...D,g,h,sk,gl,fh};if(pfList(f).length)continue;
    for(const k of Object.keys(f))if(f[k]!==D[k]){NG.pff={...f,[k]:D[k]};if(pfList().length&&!cwNone(k,f[k]))bad.push(JSON.stringify(f)+" by pressing "+k)}}return bad})()`);
  assert.deepEqual(bad, []); run("NG.pff={g:0,sk:'d',gl:0,fh:0,h:''}"); assert.equal(run("cwNone('g',2)"), false, "a filter with people in it stays open");
  run("NG.pff=PFF_DEF();NG.pff.g=0"); assert.match(run("pfFilterH()"), /disabled[^>]*data-k="cw-fh1"/, "no beards among the women: the button is off");
});

test("the large portrait uses the sharp version, and the chosen face can be seen in all three colors before a party is chosen", () => {
  const run = wiz(); run("ngPid('pilot3009');MN.step=0;NG.pa='D';NG.prm=null");
  const big = () => /class="cw-big">.*?src="([^"]+)"/.exec(run("cwStage()"))[1], trio = [...run("cwStage()").matchAll(/data-k="pp-c(\w)"/g)].map(m => m[1]);
  assert.match(big(), /#NX$/); assert.deepEqual(trio, ["D", "R", "N"]);
  const before = run("JSON.stringify(NG)"); run("ppLook('R')"); assert.match(big(), /#RX$/); assert.equal(run("JSON.stringify(NG)"), before, "looking is not choosing");
  run("ppLook('N')"); assert.match(big(), /#NX$/); run("ST.pst='paint'"); assert.doesNotMatch(run("cwStage()"), /pp-trio/); run("ST.pst='poster'");
});

test("a new party is printed over the old color once; the name plate has the party's color", () => {
  const run = wiz(); run("ngPid('pilot3009');NG.pa='D';MN.step=1"); assert.doesNotMatch(run("prPersonH()"), /pp-was/); assert.match(run("prPersonH()"), /pr-plate" data-pp="U"/);
  run("MN.step=2"); assert.doesNotMatch(run("prPersonH()"), /pp-was/); run("ngParty('D')"); const h = run("prPersonH()"); assert.match(h, /pp-was/); assert.match(h.split("pp-was")[1], /svg#NX/); assert.match(h, /pr-plate" data-pp="D"/);
  assert.match(run("prPersonH()"), /pp-was/, "drawn again in the middle, it goes on"); run("PPI.at-=1000"); assert.doesNotMatch(run("prPersonH()"), /pp-was/);
  run("ngPid('pilot3001')"); assert.doesNotMatch(run("prPersonH()"), /pp-was/, "another face is not a change of party");
});

test("everything beside the wall is about the face being pointed at, and pointing chooses nothing", () => {
  const run = wiz(); run("ngPid('pilot3009');MN.step=0"); const before = run("JSON.stringify(NG)"), h = run("cwStage(pfIdx().get('pilot3001'))");
  const shown = [...h.split("<h3")[0].matchAll(/posters\/(\w+)[a-g]\.svg/g)].map(m => m[1]);
  assert.equal(shown.length, 8, "large and seven ages"); assert.deepEqual([...new Set(shown)], ["pilot3001"]);
  assert.ok(h.includes(run("esc(cwDesc(pfIdx().get('pilot3001')))"))); assert.equal(run("JSON.stringify(NG)"), before);
});

test("the thirteen come off the reserve, so ordinary colleagues in a new career are painted as often as before", () => {
  // The wizard and newGame both seed from Date.now when no seed is entered.
  // Sample it once per pair so the control has the same members and offices.
  const n = "members('SH').filter(m=>!m.P&&G.cast.f[m.id]).length";
  for (const time of [Date.now(), 5, 338]) {
    function start(retire) {
      const run = wiz();
      run(`Date.now=()=>${time};startFresh();MN.on=1;${retire ? "" : "PF_OUT.clear();"}ngPid('pilot3009');NG.nm='Dana Reyes';NG.pa='D';wzBegin()`);
      return run;
    }
    const run = start(true), old = start(false);
    assert.equal(run("castReserve()"), 202); assert.equal(run("castKeep()"), 8);
    const roster = "members('SH').map(m=>[m.id,m.nm,m.p])";
    assert.deepEqual(J(run, roster), J(old, roster), "compare the same chamber");
    assert.equal(run(n), old(n), "the same number as with every painting in use, clock " + time);
    run("delete G.cast.out"); assert.equal(run("castReserve()"), 215); assert.equal(run("castKeep()"), 6, "a career from before keeps its limit");
  }
});

test("the election-night panel grows with its contents, and its top can always be reached", () => {
  const css = fs.readFileSync(path.join(ROOT, "src/ui4.css"), "utf8");
  assert.match(css, /html body \.night\.nv-a>\.nbox\{max-height:none\}/); assert.match(css, /html body \.night\.nv-a\{align-content:safe center\}/);
});
test("the three men who differ mostly in hair color have dark, middle and light hair on their posters, at every age before gray", { timeout: 60000 }, async t => {
  let pw; try { pw = require("playwright"); } catch { t.skip("Playwright is not installed"); return; }
  const b = await pw.chromium.launch(); t.after(() => b.close()); const p = await b.newPage();
  const tone = (n, box = [150, 20, 220, 70]) => p.evaluate(async ([src, box]) => { // average tone (0 dark to 255 light) of the person in a box, by default the band above the forehead
    const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = 480; c.height = 600; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
    const d = x.getImageData(...box).data; let s = 0, k = 0; for (let j = 0; j < d.length; j += 4) if (d[j + 3] > 250) { s += d[j]; k++; } return s / k;
  }, [/data:image\/webp;base64,[^"]+/.exec(fs.readFileSync(path.join(ROOT, "assets/posters", n + ".svg"), "utf8"))[0], box]);
  for (const a of "abcde") {
    const [dark, red, blond] = [await tone("pilot3008" + a), await tone("pilot3012" + a), await tone("pilot3018" + a)];
    assert.ok(red > dark + 55 && blond > red + 45, `age ${a}: ${[dark, red, blond].map(Math.round)}`);
  }
  const temple = [130, 150, 35, 80], d = await tone("pilot3008d", temple), e = await tone("pilot3008e", temple);
  assert.ok(e > d + 40, `gray temples come at the fifth age, as in the painting: ${Math.round(d)}, ${Math.round(e)}`);
});
