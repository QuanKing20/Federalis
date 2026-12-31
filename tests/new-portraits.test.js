"use strict";
// The new angular portraits (docs/research/new-portraits.md): the regular game does not change until everybody is redrawn; the test version shows the finished people,
// at the right age, with true labels, without touching who owns which face.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path"), crypto = require("node:crypto");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), flags = require("../tools/casting/flags.js"), { build, batches } = require("../tools/new-portraits/build.js");
const files = path.join(__dirname, "../art/new-portraits/files"), people = batches(), ids = Object.keys(people);
const out = fs.mkdtempSync(path.join(os.tmpdir(), "new-portraits-")); test.after(() => fs.rmSync(out, { recursive: true, force: true }));
build(out);
const start = (root, pid = "cast302") => { const run = runtime(root, flags); run(`render=()=>{};startFresh();MN.on=1;ngPid('${pid}');NG.nm='Marcus Reyes Jr.';NG.age=44`); return run; };
const career = root => { const run = runtime(root, flags); run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:21,start:"office",age:44,se:"comp",nm:"Marcus Reyes",app:{...NGD().app,pid:"cast302"}});MN.on=0'); return run; };

test("the regular game keeps its posters and paintings", () => {
  const run = start(ROOT);
  assert.equal(run("naOn()"), false);
  assert.match(run("pfThumb(pfKnown('cast302'),44,640)"), /assets\/posters\/cast302b\.svg#/);
  assert.ok(!fs.existsSync(path.join(ROOT, "assets/portraits-new")));
  assert.ok(!Object.keys(require("../desktop-preview/tools/runtime-profile/inventory.json")).some(f => f.includes("portraits-new")));
});

test("every finished person has seven full-size pictures, in the age order the game uses, and a place first on the wall", () => {
  assert.ok(ids.length >= 67);
  const run = start(out), inv = JSON.parse(fs.readFileSync(path.join(out, "tools/runtime-profile/inventory.json"), "utf8"));
  assert.equal(fs.readdirSync(files).length, ids.reduce((n, i) => n + people[i].ages.length, 0));
  for (const id of ids.filter(i => !/^bench/.test(i))) {
    const shown = JSON.parse(run(`JSON.stringify([22,30,40,50,60,70,80].map(a=>/src="([^"]+)"/.exec(pfThumb(pfKnown('${id}'),a,640))[1]))`));
    assert.deepEqual(shown, [...people[id].ages].map(l => `assets/portraits-new/${id}${l}.webp`), id);
    for (const f of shown) {
      const b = fs.readFileSync(path.join(out, f)), at = b.indexOf("VP8 ") + 14;
      assert.deepEqual([b.readUInt16LE(at) & 0x3fff, b.readUInt16LE(at + 2) & 0x3fff], [768, 960], f);
      assert.equal(inv[f], crypto.createHash("sha256").update(b).digest("hex"), f);
    }
    assert.equal(run(`PF_OUT.has('${id}')`), false, id + " is retired");
  }
  const first = JSON.parse(run("JSON.stringify(cwLooks().map(m=>m[0].i))")), n = [...first, null].findIndex(i => !people[i]);
  assert.equal(n, first.length);
  assert.equal(ids.length, 256);
  assert.ok(n >= 10); assert.ok(first.slice(n).every(i => !people[i]), "a finished face stands behind an unfinished one");
  assert.equal(run("new Set(cwLooks().flat().map(e=>e.i)).size"), 256);
});

test("the words and the filters say what the new drawing shows", () => {
  const run = start(out), say = (i, a) => run(`cwDesc(pfKnown('${i}'),${a})`);
  assert.equal(say("cast169", 40), "Medium-length dark hair, glasses");
  assert.equal(say("cast080", 40), "Short dark hair"); // the painting has a beard, the drawing does not
  assert.equal(say("cast028", 80), "Curly white hair, facial hair");
  assert.equal(say("c102_18", 80), "White hair in braids or locs, glasses");
  const listed = f => JSON.parse(run(`JSON.stringify(pfList({...PFF_DEF(),${f}}).map(e=>e.i))`));
  const beards = listed("fh:1"), specs = listed("gl:1");
  for (const id of ids) { assert.equal(beards.includes(id), people[id].f !== null && people[id].f <= 44, id); assert.equal(specs.includes(id), !!people[id].g, id); }
});

test("the labels of three earlier drawings match them", () => {
  const all = require("../art/new-portraits/standin-labels.json");
  assert.equal(all.pilot3003.g, 0); assert.equal(all.studio2061.h, "Cdk"); assert.equal(all.studio2039.f, null);
});

test("Politics shows three signs in three colors, never one face three times, and the name plate takes the party color", () => {
  for (const [root, set] of [[out, ""], [ROOT, "ST.pst='paint';"]]) {
    const run = start(root); run(set + "MN.step=2");
    const h = run("pzPolitics()");
    assert.equal((h.match(/class="pz-yard"/g) || []).length, 3); assert.ok(!/pz-pface"><img/.test(h));
    assert.equal((h.match(/>Reyes<\/text>/g) || []).length, 3, "the family name without Jr.");
    assert.match(run("prPersonH(2)"), /class="pr-plate" data-pp="U"/);
    run("NG.paOk=1;NG.pa='R'"); assert.match(run("prPersonH(2)"), /class="pr-plate" data-pp="R"/);
    run("NG.nm='A <b>'"); assert.match(run("pzSign()"), /&lt;b&gt;<\/text>/);
  }
  const run = start(ROOT); run("MN.step=2"); assert.equal((run("pzPolitics()").match(/pz-pface"><img/g) || []).length, 3, "posters keep the face in three colors");
});

test("the same career has the same people in both versions", () => {
  const a = career(ROOT), b = career(out), S = "JSON.stringify([G.pf,G.cast,G.me.app.pid,R])";
  assert.equal(b(S), a(S));
  a("nq(1)"); b("nq(1)"); assert.equal(b(S), a(S));
});

test("older careers open in the test version with everybody's own face", () => {
  const dir = path.join(__dirname, "fixtures/casting"), zlib = require("node:zlib");
  for (const n of ["oh-40q", "tx-80q"]) {
    const run = runtime(out, flags), want = JSON.parse(fs.readFileSync(path.join(dir, n + ".faces.json"), "utf8")).faces;
    run("render=()=>{}"); assert.equal(run("!!loadText(__qaData)", zlib.gunzipSync(fs.readFileSync(path.join(dir, n + ".save.gz"))).toString()), true);
    const got = JSON.parse(run("JSON.stringify(Object.fromEntries(__qaData.map(i=>[i,(pfPick(who(+i))||{}).i])))", Object.keys(want)));
    assert.deepEqual(got, want); assert.ok(Object.values(want).some(i => people[i]), n + " shows a finished portrait");
  }
});

test("a new picture that does not load falls back to the same person's painting", () => {
  const run = start(out);
  assert.equal(run('(()=>{const a={src:"assets/portraits-new/cast302b.webp",width:"640"},i={parentNode:1,dataset:{},style:{setProperty(){}},getAttribute:k=>a[k],set src(v){a.src=v}};pfRecover(i);return a.src})()'), "assets/portraits/cast302b.webp");
});

test("the test version says so in its READ-ME, and a zip that cannot start on a PC without Node is refused", () => {
  const { missingRuntime } = require("../tools/qa/check-zip.js"), rm = r => fs.readFileSync(path.join(r, "READ-ME.txt"), "utf8");
  assert.ok(rm(out).startsWith("THIS IS A TEST VERSION")); assert.ok(rm(out).includes(`${ids.length} of 256 people are finished`)); assert.ok(rm(out).endsWith(rm(ROOT)));
  assert.doesNotMatch(rm(ROOT), /TEST VERSION/);
  assert.equal(missingRuntime(out).length, 1);
  fs.mkdirSync(path.join(out, "runtime")); fs.writeFileSync(path.join(out, "runtime/node.exe"), Buffer.alloc(2e6)); assert.deepEqual(missingRuntime(out), []);
});

test("batches 04 through 07 keep distinct approvals and reviewed age order", () => {
  const seen = new Set();
  for (const [n, count] of [[4,59],[5,41],[6,40],[7,37]]) {
    const batch = require("../art/new-portraits/batch-0" + n + ".json").people;
    assert.equal(Object.keys(batch).length, count);
    for (const [id, entry] of Object.entries(batch)) {
      assert.ok(!seen.has(id), id);
      seen.add(id);
      assert.equal([...entry.ages].sort().join(""), "abcdefg", id);
    }
  }
  assert.equal(seen.size, 177);
  const latest = require("../art/new-portraits/batch-07.json").people;
  assert.equal(latest.studio0002, undefined);
  assert.equal(latest.cast299.ages, "fabgced");
  assert.equal(latest.studio2019.ages, "abdcfeg");
  assert.equal(latest.pilot3016.f, 30);
});

test("batch 08 uses the reviewed age order, corrections and judge pictures", () => {
  const batch = require("../art/new-portraits/batch-08.json");
  assert.equal(Object.keys(batch.people).length, 17);
  assert.equal(people.studio0002.ages, "deabfcg");
  assert.equal(people.unique05.ages, "fgabcde");
  const run = start(out);
  assert.equal(run("naFacial(pfKnown('studio0002'),22)"), false);
  assert.equal(run("naFacial(pfKnown('studio0002'),30)"), true);
  assert.equal(run("naHas('bench0014')"), true);
  assert.equal(run("naDone.has('bench0014')"), false);
  for (const [folder,count] of [["revisions",19],["judges",60]]) {
    const dir = path.join(files, "..", folder);
    assert.equal(fs.readdirSync(dir).length, count);
    for (const file of fs.readdirSync(dir)) {
      assert.deepEqual(fs.readFileSync(path.join(out, "assets/portraits-new", file)), fs.readFileSync(path.join(dir, file)));
    }
  }
  assert.equal(fs.readdirSync(path.join(files, "..", "standins")).length, 56);
});

test("all 15 active judges have their four final ages in the test game only", () => {
  const judges = batches("judges"), run = start(out), regular = start(ROOT);
  assert.equal(new Set(judges).size, 15);
  assert.equal(judges.length, 15);
  for (const id of judges) {
    assert.equal(run(`naHas('${id}')`), true);
    assert.equal(regular(`naHas('${id}')`), false);
    assert.equal(run(`[50,60,70,80].map(a=>pfBand(a,{i:'${id}',bench:true})).join('')`), "defg");
    for (const age of "defg") assert.ok(fs.existsSync(path.join(out, "assets/portraits-new", id + age + ".webp")));
  }
});

test("the test package serves exactly the 1,852 approved portraits through batch 10", () => {
  const run = start(out), dir = path.join(out, "assets/portraits-new");
  assert.equal(run("NA.stand.length"), 0);
  const names = fs.readdirSync(dir).filter(f => f.endsWith(".webp")).sort();
  assert.equal(names.length, 256 * 7 + 15 * 4);
  // Sorted filename and SHA-256 of each latest master after quality 90, method 6 WebP encoding.
  const digest = crypto.createHash("sha256");
  for (const name of names) {
    const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, name))).digest("hex");
    digest.update(name + " " + hash + "\n");
  }
  assert.equal(digest.digest("hex"), "3fc43a10e6deb3e381bcb974a55a83b27ef410b2f992bdbabe9929e89332c7eb");
  for (const id of batches("judges")) {
    for (const [i, age] of [50,60,70,80].entries()) {
      assert.ok(run(`pfThumb(courtPortraits.get('${id}'),${age},640)`).includes(`assets/portraits-new/${id}${"defg"[i]}.webp`));
    }
  }
});

test("the portrait wall filters match the approved glasses, hair, skin and facial hair", () => {
  const run = start(out);
  const listed = (id, filter) => run(`pfList({...PFF_DEF(),${filter}}).some(e=>e.i==='${id}')`);
  for (const id of ["studio2003","studio2042"]) assert.ok(listed(id,"gl:1"));
  assert.ok(listed("pilot3009","h:'R'"));
  assert.ok(listed("studio0001","h:'C'"));
  assert.ok(listed("studio2017","sk:'d'"));
  run("NG.age=22");
  for (const id of ["c102_32","cast272","civic4201","c102_08"]) assert.ok(listed(id,"fh:1"), id);
  for (const id of ["cast220","cast242"]) {
    run("NG.age=22");
    assert.ok(!listed(id,"fh:1"));
    run("NG.age=30");
    assert.ok(listed(id,"fh:1"));
  }
});
