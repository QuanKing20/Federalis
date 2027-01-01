"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {newGame} = require("./harness");

function career(){
  const g = newGame("OH", "D", 7);
  g.run('G.me.nm="In progress";MN.on=1;MN.v="load"');
  return g;
}
function occupy(g,k){
  const old=JSON.parse(g.run("saveText()"));
  old.G.me.nm="Archive "+k;
  g.store["rps"+k]=JSON.stringify(old);
}
function slowWrites(g){
  const work=[];
  g.ctx.delayWrite=(k,text,meta,cb)=>work.push(ok=>{
    if(ok)g.store["rps"+k]=text;
    cb(ok,"ls",ok?null:new Error("quota"));
  });
  g.run("sgPut=delayWrite");
  return (ok=true)=>{assert.ok(work.length,"a write is pending");work.shift()(ok)};
}

test("all three archives survive save-before-load even when Slot 3 is the target",()=>{
  const g=career();
  for(const k of ["1","2","3"])occupy(g,k);
  g.run("mnLoad('3')");
  const html=g.run("askH()");
  assert.doesNotMatch(html,/onclick="askSave\(/);
  assert.match(html,/Export/);
  g.run("askSave('3')");
  assert.equal(g.run("G.me.nm"),"In progress");
  for(const k of ["1","2","3"])assert.equal(JSON.parse(g.store["rps"+k]).G.me.nm,"Archive "+k);
  g.run("proceed()");
  assert.equal(g.run("G.me.nm"),"Archive 3");
});

test("a displayed free slot is rechecked without switching to a different one",()=>{
  const g=career();
  occupy(g,"2");
  g.run("mnLoad('2')");
  assert.match(g.run("askH()"),/Save this career to Slot 1/);
  occupy(g,"1");
  g.run("askSave('1')");
  assert.equal(JSON.parse(g.store.rps1).G.me.nm,"Archive 1");
  assert.equal(g.store.rps3,undefined);
  assert.equal(g.run("G.me.nm"),"In progress");
  assert.match(g.els.app.innerHTML,/no longer|unavailable/i);
  g.run("askSave('3')");
  assert.equal(JSON.parse(g.store.rps3).G.me.nm,"In progress");
  assert.equal(g.run("G.me.nm"),"Archive 2");
});

test("unreadable, unlisted and queued slots are occupied",()=>{
  const g=career(),finish=slowWrites(g);
  g.store.rps1="{";
  g.store.rpw2="db";
  g.run("sv('A',1);sv('3',1);mnLoad('2')");
  assert.doesNotMatch(g.run("askH()"),/onclick="askSave\(/);
  finish();finish();
  assert.equal(JSON.parse(g.store.rps3).G.me.nm,"In progress");
});

test("an immediate load waits for the latest queued save to the same slot",()=>{
  const g=career(),finish=slowWrites(g);
  occupy(g,"1");
  g.run("sv('A',1);sv('1',1);G.me.nm='Newest';sv('1',1);G.me.nm='Working';ld('1')");
  assert.equal(g.run("G.me.nm"),"Working");
  finish();
  assert.equal(g.run("G.me.nm"),"Working");
  finish();
  assert.equal(g.run("G.me.nm"),"Newest");
});

test("a failed write never satisfies a waiting load from a stale archive",()=>{
  const g=career(),finish=slowWrites(g);
  occupy(g,"1");
  g.run("sv('1',1);mnLoad('1');proceed()");
  finish(false);
  assert.equal(g.run("G.me.nm"),"In progress");
  assert.ok(g.run("SG.err"));
  assert.match(g.els.app.innerHTML,/Export/i);
});

test("leaving or reopening a prompt invalidates a delayed save-and-continue",()=>{
  const g=career(),finish=slowWrites(g);
  occupy(g,"1");
  g.run("mnLoad('1');askSave('2');askCancel();mnLoad('1')");
  finish();
  assert.equal(g.run("G.me.nm"),"In progress");
  assert.equal(g.run("MN.v"),"ask");
  assert.equal(JSON.parse(g.store.rps2).G.me.nm,"In progress");
  g.run("askSave('3');mnClose()");
  finish();
  assert.equal(g.run("G.me.nm"),"In progress");
});

test("save and quit preserves a career resumed or changed during a slow write",()=>{
  const g=career(),finish=slowWrites(g);
  g.run("mnGo('main');mnExit();mnClose()");
  finish();
  assert.equal(g.run("G&&G.me.nm"),"In progress");
  g.run("mnGo('main');mnExit();G.me.nm='Changed'");
  finish();
  assert.equal(g.run("G&&G.me.nm"),"Changed");
  g.run("mnExit()");
  finish();
  assert.equal(g.run("G"),null);
  assert.equal(JSON.parse(g.store.rpsA).G.me.nm,"Changed");
});

test("cancelled and out-of-order reads cannot replace a newer selection",()=>{
  const g=career(),reads=[];
  occupy(g,"1");occupy(g,"2");
  g.ctx.defer=(k,cb)=>reads.push(()=>cb(g.store["rps"+k]));
  g.run("sgGet=defer;mnLoad('1');proceed();askCancel()");
  reads.shift()();
  assert.equal(g.run("G.me.nm"),"In progress");
  g.run("mnLoad('1');proceed();mnLoad('2');proceed()");
  reads.pop()();reads.pop()();
  assert.equal(g.run("G.me.nm"),"Archive 2");
});

test("a rejected import preserves the menu, draft, selection and random stream",()=>{
  const g=career();
  g.run("globalThis.oldGame=G;globalThis.oldR=R;TXT='Keep this draft';TTL='Title';DFID=11;CHV='USS';MN.v='ask';MN.ask='imp'");
  const bad=JSON.parse(g.run("saveText()"));
  delete bad.G.USH;
  g.ctx.badText=JSON.stringify(bad);
  assert.equal(g.run("loadText(badText)"),false);
  assert.ok(g.run("G===oldGame&&R===oldR&&TXT==='Keep this draft'&&TTL==='Title'&&DFID===11&&CHV==='USS'"));
  assert.ok(g.run("MN.on&&MN.v==='ask'"));
  g.run("MN.txt=badText;MN.fname='test.json';impDo()");
  assert.equal(g.run("MN.v"),"load");
  assert.match(g.els.app.innerHTML,/damaged|could not|invalid/i);
  assert.equal(g.run("G.me.nm"),"In progress");
});

test("manual overwrite requires a fresh confirmation for the same archive",()=>{
  const g=career();
  occupy(g,"1");occupy(g,"2");
  g.run("mnSave('1')");
  assert.equal(g.run("MN.v"),"overwrite");
  assert.match(g.els.app.innerHTML,/Archive 1/);
  const copy=JSON.parse(g.store.rps1);copy.G.me.nm="Another tab";
  g.store.rps1=JSON.stringify(copy);
  g.run("mnSave('1',true)");
  assert.equal(JSON.parse(g.store.rps1).G.me.nm,"Another tab");
  assert.match(g.els.app.innerHTML,/Another tab/);
  g.run("mnSave('1',true)");
  assert.equal(JSON.parse(g.store.rps1).G.me.nm,"In progress");
  assert.equal(JSON.parse(g.store.rps2).G.me.nm,"Archive 2");
  assert.match(g.run("menuH()"),/mnLoad\(/);
});

test("a uniqueness conflict never falls back to overwriting the slot locally",()=>{
  const g=career(),tx={objectStore(){return {add(){return {}}}}};
  g.ctx.tx=tx;
  occupy(g,"2");
  g.run("SG.db={transaction(){return tx}};mnLoad('2');askSave('1')");
  tx.onerror({target:{error:{name:"ConstraintError"}}});
  tx.onabort();
  assert.ok(g.run("SG.err&&!SG.busy"));
  assert.equal(g.store.rps1,undefined);
  assert.equal(g.run("G.me.nm"),"In progress");
  assert.match(g.els.app.innerHTML,/no longer available/);
  assert.equal(g.run("slotMeta('1').unlisted"),1);
});

test("a late file read cannot replace a different career or reopen a closed prompt",()=>{
  const g=career();
  let reader;
  g.ctx.FileReader=class{constructor(){reader=this}readAsText(){}};
  g.run("impPick({files:[{name:'a.json'}]});mnClose()");
  reader.result=g.run("saveText()");reader.onload();
  assert.equal(g.run("MN.on"),0);
  g.run("mnGo('load');impPick({files:[{name:'b.json'}]})");
  reader.onerror();
  assert.match(g.els.app.innerHTML,/could not be read/);
  assert.equal(g.run("G.me.nm"),"In progress");
});

test("zero RNG state round trips, and invalid modern envelopes cannot replace live play",()=>{
  const g=career();
  g.run("R=0;globalThis.zero=saveText();R=123");
  assert.equal(g.run("loadText(zero)"),true);
  assert.equal(g.run("R"),0);
  g.run("globalThis.game=G");
  for(const invalid of [{app:"other"},{v:-1},{v:2.5},{R:null},{R:"17"}]){
    g.ctx.bad=invalid;
    assert.equal(g.run("loadText(JSON.stringify({...JSON.parse(zero),...bad}))"),false);
    assert.ok(g.run("G===game&&R===0"));
  }
});

test("a saved row with a missing pointer is recoverable in the load menu",()=>{
  const g=career();g.ctx.areas={};
  g.run("SG.db={transaction(){return{objectStore(){return{getAllKeys(){return areas}}}}}};sgDiscover()");
  g.ctx.areas.result=["1","bad-key","2"];
  g.ctx.areas.onsuccess();
  assert.equal(g.run("slotMeta('1').unlisted"),1);
  assert.equal(g.run("askSlotEmpty('1')"),false);
  assert.equal(g.run("sgHas('bad-key')"),false);
  assert.match(g.els.app.innerHTML,/description unavailable/);
  assert.equal(g.run("G.me.nm"),"In progress");
});

test("a queued manual overwrite refuses an archive changed before the write starts",()=>{
  const g=career();
  occupy(g,"1");
  g.run("const actualPut=sgPut;sgPut=(k,...args)=>{if(k==='A')globalThis.finish=()=>actualPut(k,...args);else actualPut(k,...args)}");
  g.run("sv('A',1);mnSave('1');mnSave('1',true)");
  assert.ok(g.run("sgPending('1')"));
  const other=JSON.parse(g.store.rps1);
  other.G.me.nm="Other tab";
  g.store.rps1=JSON.stringify(other);
  g.run("finish()");
  assert.ok(g.run("SG.err&&!SG.busy"));
  assert.equal(JSON.parse(g.store.rps1).G.me.nm,"Other tab");
});

test("two database confirmations cannot both replace the same original snapshot",()=>{
  const g=career(),writes=[];
  const reads=[],transactions=[];
  g.ctx.mock={transaction(){
    const tx={objectStore(){return {
      get(){const req={};reads.push(req);return req},
      put(text){writes.push(text)}
    }}};
    transactions.push(tx);
    return tx;
  }};
  g.store.rpw1="db";
  g.run("SG.db=mock;mnSave('1')");
  const seen=reads.shift();
  seen.result="original";seen.onsuccess();
  g.run("mnSave('1',true)");
  const actual=reads.shift();
  actual.result="newer career";actual.onsuccess();
  transactions.at(-1).oncomplete();
  assert.ok(g.run("SG.err&&!SG.busy"));
  assert.equal(writes.length,0);
  assert.equal(g.store.rps1,undefined);
});

test("an older autosave cannot clear a later failure and no save failure is hidden by navigation",()=>{
  const g=career(),finish=slowWrites(g);
  g.run("sv('A',1);const beforeMeta=metaOf;metaOf=()=>{throw Error('quota')};mnSave('1');metaOf=beforeMeta");
  assert.equal(g.run("SG.err.k"),"1");
  finish();
  assert.equal(g.run("SG.err.k"),"1");
  g.run("mnSave('2');mnAsk('replace');NG.nm='Next career';proceed()");
  finish(false);
  assert.equal(g.run("G.me.nm"),"Next career");
  assert.match(g.run("sgAlert()"),/Export previous career/);
  assert.equal(JSON.parse(g.run("SG.backups[0].text")).G.me.nm,"In progress");
});

test("blocked database access cannot prevent a local autosave or leave the queue stuck",()=>{
  const g=career();
  g.run("Object.defineProperty(globalThis,'indexedDB',{get(){throw Error('denied')}});sgDiscover();sv('A',1)");
  assert.ok(g.run("!SG.busy"));
  assert.equal(JSON.parse(g.store.rpsA).G.me.nm,"In progress");
});

test("the older unwrapped game and RNG snapshot preserves retired people",()=>{
  const g=career();
  g.run("G.pool[99999]={id:99999,nm:'Retired'};globalThis.plain=JSON.stringify({G,R})");
  assert.ok(g.run("loadText(plain)"));
  assert.equal(g.run("G.pool[99999].nm"),"Retired");
});

test("the chamber check respects a unicameral legislature at every starting role",()=>{
  const g=career();
  for(const start of ["office","citizen","organizer"]){
    g.ctx.options={st:"NE",pt:"D",sd:42,ix:-40,nm:"Nebraska",se:"comp",start};
    g.run("newGame(options);globalThis.saved=saveText()");
    assert.equal(g.run("G.sen.length"),0);
    assert.ok(g.run("loadText(saved)&&saveText()===saved"),start);
  }
  const h=career();
  assert.equal(h.run("loadText(JSON.stringify({app:'federalis',v:SAVE_VER,G:{...G,sen:[]},R}))"),false);
});

test("current saves cannot recreate missing institutions over an existing career",()=>{
  const g=career();
  g.run("render=()=>{};tick(1);globalThis.current=G;globalThis.original=saveText()");
  for(const field of ["inst","of","pool","hq","ct","ex","sx","act","cm","ld","ap","floor"]){
    g.ctx.field=field;
    assert.equal(g.run("(()=>{const obj=JSON.parse(original);delete obj.G[field];return loadText(JSON.stringify(obj))})()"),false,field);
    assert.ok(g.run("G===current&&saveText()===original"),field);
  }
});

test("a failed download retains the snapshot, and a player must confirm it before closing",()=>{
  const g=career();
  g.run("SG.backups.push({seq:1,name:'Earlier',why:'Quota',text:saveText()});exportBackup(1);dismissBackup(1)");
  assert.match(g.run("sgAlert()"),/Export failed/);
  assert.equal(g.run("SG.backups.length"),1);
  assert.doesNotMatch(g.run("byeH()"),/You can close this tab/);
  let clicked=0;
  g.ctx.document.createElement=()=>({click(){clicked++}});
  g.ctx.Blob=Blob;
  g.ctx.URL={createObjectURL(){return "blob:save"},revokeObjectURL(){}};
  g.ctx.setTimeout=fn=>fn();
  g.run("exportBackup(1)");
  assert.equal(clicked,1);
  assert.match(g.run("sgAlert()"),/I have a copy/);
  assert.equal(g.run("SG.backups.length"),1);
  g.run("dismissBackup(1)");
  assert.match(g.run("byeH()"),/You can close this tab/);
  assert.equal(g.run("SG.backups.length"),0);
});

test("save failures remain in the open drawer and do not follow a new game",()=>{
  const g=career();
  g.run("MN.on=0;MNU=1;ST.toast=0;sgFail('1',Error('quota'));SG.last={k:'2',n:10,ms:3}");
  assert.match(g.run("menuH()"),/storage is full/);
  let reader;
  g.ctx.FileReader=class{constructor(){reader=this}readAsText(){}};
  g.run("impPick({files:[{name:'late.json'}]});closeDw()");
  reader.result=g.run("saveText()");reader.onload();
  assert.equal(g.run("MN.on"),0);
  g.run("newGame({st:'TX',pt:'D',sd:3,ix:-45,nm:'Next'})");
  assert.equal(g.run("sgAlert()+sgNote()"),"");
});
