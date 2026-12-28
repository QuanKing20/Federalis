"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {runPool}=require("../tools/qa/pool");

// Use the real pool, IPC, career, sweep and collector. Replace only the
// six fixed worlds, counting them outside each short-lived process.
function experiment(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"republic-ledger-"));
  const pre=path.join(dir,"fixture.cjs"),calls=path.join(dir,"calls");
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  fs.writeFileSync(calls,"");
  return {
    calls:()=>fs.readFileSync(calls,"utf8").length,
    async run(jobs,mode){
      fs.writeFileSync(pre,`
        const harness=require(${JSON.stringify(require.resolve("./harness"))});
        harness.newGame=state=>{
          require("node:fs").appendFileSync(${JSON.stringify(calls)},"x");
          const mode=${JSON.stringify(mode)};
          if(mode==="crash")throw new Error("fixture crash");
          return {run:s=>{
            if(s.includes("grpJudge"))return JSON.stringify(mode==="incomplete"&&state==="PA"?null:[{},{},{}]);
            if(s.includes("lgStory")){
              if(mode==="missing")return "null";
              const pass=mode==="pass"||mode==="incomplete";
              return JSON.stringify({k:pass?"flat":"good",l:pass?"No visible effect":"Working",g:[],b:[],m:0,dv:0});
            }
          }};
        };
      `);
      return runPool(jobs,{jobs:1,execArgv:["--require",pre]});
    }
  };
}
function career(sd,extra={}){
  return {type:"play",spec:{st:"OH",pt:"D",sd,quarters:1,strategy:"idle",only:["law.ledger-null"],...extra}};
}

test("each pool computes the fixed experiment afresh, preserving passing and failing evidence for every career",async t=>{
  const x=experiment(t),jobs=[career(31,{skip:["law.ledger-null"]}),career(32),career(33)];
  for(const mode of ["pass","fail"]){
    const before=x.calls(),out=await x.run(jobs,mode);
    assert.equal(x.calls()-before,6,"exactly six fixed worlds per serial run");
    for(const [i,r] of out.entries()){
      assert.equal(r.ok,true,r.error);
      assert.deepEqual(r.job,jobs[i]);
      assert.equal(r.res.label,"idle/OH/D/"+(31+i));
      const hits=r.res.findings.filter(f=>f.check==="law.ledger-null");
      if(i&&mode==="fail"){
        assert.equal(hits.length,1);
        assert.match(hits[0].actual,/Working 6/);
      }else assert.deepEqual(hits,[]);
    }
    assert.notDeepEqual(out[1].res.metrics,out[2].res.metrics);
  }
});
test("a skipped or interrupted experiment cannot seed a passing result",async t=>{
  const x=experiment(t);
  await x.run([career(41,{skip:["law.ledger-null"]})],"pass");
  assert.equal(x.calls(),0);
  const out=await x.run([career(42),career(43)],"crash");
  for(const r of out){
    assert.equal(r.ok,true,r.error);
    assert.ok(r.res.findings.some(f=>f.check==="law.ledger-null"&&f.sev==="high"&&/fixture crash/.test(f.actual)));
  }
  assert.ok(x.calls()>=2);
});

test("an incomplete fixed experiment reports missing verdicts in every career",async t=>{
  const x=experiment(t),out=await x.run([career(51),career(52)],"missing");
  assert.equal(x.calls(),6);
  for(const r of out){
    assert.equal(r.ok,true,r.error);
    assert.ok(r.res.findings.some(f=>f.check==="law.ledger-null"&&/0 of 6 fixed worlds/.test(f.actual)));
  }
});

test("extra group samples in five worlds cannot mask a missing sixth one",async t=>{
  const x=experiment(t),out=await x.run([career(61),career(62)],"incomplete");
  assert.equal(x.calls(),6);
  for(const r of out){
    assert.equal(r.ok,true,r.error);
    const hits=r.res.findings.filter(f=>f.check==="law.ledger-null");
    assert.equal(hits.length,1);
    assert.match(hits[0].actual,/incomplete six-quarter group checks for PA/);
  }
});
