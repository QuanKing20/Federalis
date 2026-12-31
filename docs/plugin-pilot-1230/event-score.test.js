"use strict";
const path=require("node:path"),test=require("node:test"),assert=require("node:assert/strict");
const {chromium}=require("playwright");

test("Automatic interprets political records once, after results, without changing a save",{timeout:90000},async t=>{
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.evaluate(()=>{
    // Minimal records in the same format as alog, recVote and mkNight.
    window.ST={music:1,musicVolume:40,soundtrack:"auto"};
    window.MN={on:0};window.tab="Office";
    window.G={home:"OH",me:{nm:"Alex Field",vr:[]},al:{ev:[],eid:1}};
    window.notes=[];
    const start=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(time){
      notes.push(Math.round(69+12*Math.log2(this.frequency.value/440)));
      return start.call(this,time);
    };
  });
  await page.addScriptTag({path:path.resolve(__dirname,"../../desktop-preview/src/score.js")});
  await page.keyboard.press("Shift");
  const results=await page.evaluate(()=>{
    const capture=()=>{
      notes.length=0;
      const save=JSON.stringify(G);
      syncScore();
      if(JSON.stringify(G)!==save)throw Error("music changed the career");
      return notes.slice();
    };
    const reset=()=>{ST.music=0;syncScore();ST.music=1;syncScore()};
    const log=(k,data={})=>G.al.ev.push({i:G.al.eid++,k,...data});
    const result={};
    for(const key of ["law","signature","court","division","office","crisis"]){
      reset();
      if(key==="division")G.me.vr.push([2,6,1,"Budget",1]);
      else if(key==="signature")log("law",{ids:[0]});
      else if(key==="office"){G.off=2;log("exec",{ids:[0]})}
      else log(key,{w:2});
      result[key]=capture();
      if(capture().length)throw Error("repeated cue "+key);
    }
    for(const key of ["won","lost","returns"]){
      reset();
      const night=document.createElement("div");night.className="night";document.body.append(night);
      G.en={mine:key!=="returns",myShare:51,w:key==="won"?G.me.nm:"Rival",seen:0};
      log("exec",{ids:[0]});
      if(capture().length)throw Error("election spoiler");
      night.remove();G.en.seen=1;
      result[key]=capture();
      if(capture().length)throw Error("repeated election");
    }
    reset();
    log("exec",{ids:[0]});result.routineExec=capture();
    G.ex={em:{F:{q0:1}}};log("exec",{ids:[0]});result.emergency=capture();
    reset();log("crisis",{st:"OH",w:1});result.routine=capture();
    ST.soundtrack="record";log("court");result.manual=capture();
    ST.soundtrack="auto";result.returnToAuto=capture();
    ST.musicVolume=0;log("law");result.muted=capture();
    ST.musicVolume=40;result.unmute=capture();
    G=JSON.parse(JSON.stringify(G));result.reload=capture();
    log("law",{ids:[0]});log("court");result.batched=capture();
    ST.music=0;syncScore();
    return result;
  });
  assert.deepEqual(results.law,[38,57,62,66,69,74,78,62]);
  assert.deepEqual(results.signature,[38,57,62,66,69,71,74,78,74,62]);
  assert.deepEqual(results.court,[38,57,69,74,67,69,62]);
  assert.deepEqual(results.division,[38,57,62,69,62,69,74,62]);
  assert.deepEqual(results.crisis,[38,56,50,57,50,58,50,57,56,57,62]);
  assert.deepEqual(results.routineExec,[]);
  assert.deepEqual(results.emergency,results.crisis);
  assert.deepEqual(results.office,[38,57,69,74,76,78,74,62]);
  // Background notes may be due when the election desk relinquishes audio.
  assert.deepEqual(results.won.slice(0,9),[38,57,62,69,74,78,81,74,62]);
  assert.deepEqual(results.lost.slice(0,8),[38,57,74,72,69,65,62,62]);
  assert.deepEqual(results.returns.slice(0,8),[38,57,69,64,69,71,69,62]);
  for(const key of ["routine","manual","returnToAuto","muted","reload"])
    assert.deepEqual(results[key],[],key);
  // Resume can schedule one ordinary beat, but must not replay a muted law.
  assert.notDeepEqual(results.unmute.slice(0,results.law.length),results.law);
  assert.deepEqual(results.batched,results.signature);
  assert.deepEqual(errors,[]);
});
