"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {load}=require("./harness");
const {desktop}=require("./support/desktop");

for (const [name,boot] of [["classic",load],["desktop",desktop]]){
  function setup(){
    const {run}=boot();
    run(`
      render=()=>{};
      newGame({st:"OH",pt:"D",sd:29,se:"comp",nm:"Crew player",ix:-40,start:"organizer",pri:["edu"]});
      G.cap=2;oo().org=14;
      const teamQA=crewS(),leadQA=crewMk("fri","press"),secondQA=crewMk("ris","door");
      leadQA.loy=.75;secondQA.loy=.75;teamQA.ld=[leadQA,secondQA];
      const storyQA=(kd,d={})=>sxMake("crw",G.home,{},{kd,i:leadQA.m.id,...d},"Crew choice");
      const snapshotQA=()=>JSON.stringify([G.me.crew,G.cap,G.sx,R]);
    `);
    return run;
  }

  test(name+" a failed or stale manager request spends nothing and remains answerable",()=>{
    const run=setup();
    run('const askQA=storyQA("ask");G.cap=0');
    const start=run("snapshotQA()");
    assert.equal(run('crewAct(askQA,"mgr")'),false);
    assert.equal(run('crewAct(askQA,"unexpected")'),false);
    assert.equal(run("snapshotQA()"),start);
    run("G.cap=2;teamQA.cm=secondQA.m.id");
    assert.equal(run('crewAct(askQA,"mgr")'),false);
    assert.equal(run("teamQA.cm"),run("secondQA.m.id"));
    assert.ok(!run("leadQA.asked"));
    run("teamQA.cm=0");
    assert.ok(run('crewAct(askQA,"mgr")'));
    assert.equal(run("teamQA.cm"),run("leadQA.m.id"));
    assert.equal(run("G.cap"),1);
    const end=run("snapshotQA()");
    assert.equal(run('crewAct(askQA,"run")'),false);
    run("crewAuto(askQA)");
    assert.equal(run("snapshotQA()"),end);
  });

  test(name+" a departed leader cannot lose a different person from the roster",()=>{
    const run=setup();
    run(`const feudQA=storyQA("feud",{j:secondQA.m.id}),fatigueQA=storyQA("burn");
      teamQA.cm=secondQA.m.id;crewLose(leadQA,"moved away")`);
    const start=run("snapshotQA()");
    assert.equal(run('crewAct(feudQA,"med")'),false);
    assert.equal(run('crewAct(fatigueQA,"thank")'),false);
    assert.equal(run('crewLose(leadQA,"duplicate")'),false);
    run("crewAuto(feudQA);crewAuto(fatigueQA)");
    assert.equal(run("snapshotQA()"),start);
    assert.equal(run("teamQA.ld.length===1&&teamQA.ld[0]===secondQA&&teamQA.cm===secondQA.m.id"),true);
  });

  test(name+" retired rivals have a twelve-quarter break, and old stories cannot target successors",()=>{
    const run=setup();
    run(`G.n.q=4;const priorQA=crewRival(),offerQA=storyQA("poach",{rid:priorQA.m.id}),oldQA=storyQA("forum");
      priorQA.str=9`);
    assert.ok(run("crewAsk(oldQA)"));
    run("priorQA.gone=G.n.q;G.n.q+=11");
    assert.equal(run("crewRival()"),null);
    assert.equal(run("crewRivalReady(teamQA,G.n.q)"),false);
    run("G.n.q++");
    assert.equal(run("crewRivalReady(teamQA,G.n.q)"),true);
    run("const nextQA=crewRival();nextQA.str=6");
    assert.notEqual(run("nextQA.m.id"),run("priorQA.m.id"));
    const start=run("snapshotQA()");
    assert.equal(run("crewAsk(oldQA)"),null);
    assert.equal(run('crewAct(offerQA,"go")'),false);
    run("crewAuto(oldQA);crewAuto(offerQA)");
    assert.equal(run("snapshotQA()"),start);
    assert.equal(run("loadText(saveText())"),true);
    assert.equal(run("crewAsk(G.sx.st.find(x=>x.id===oldQA.id))"),null);
    assert.equal(run("crewAsk(G.sx.st.find(x=>x.id===offerQA.id))"),null);
    assert.ok(run('crewAsk(storyQA("forum"))'));
  });

  test(name+" a duplicate filing leaves the existing candidate and their finances alone",()=>{
    const run=setup();
    run(`const candidateQA=crewRival();candidateQA.str=11;candidateQA.m.p=G.me.p;
      const contestQA={ph:"prim",k:"seat",ch:"SH",yr:2028,hop:{[G.me.p]:[{...candidateQA.m}]},log:[]}`);
    const start=run("snapshotQA()");
    assert.equal(run("crewRivalEnter(contestQA)"),null);
    assert.equal(run("snapshotQA()"),start);
    assert.equal(run("contestQA.hop[G.me.p].length"),1);
    assert.equal(run("contestQA.log.length"),0);
  });

  test(name+" volunteers need an active organizer role and current leaders",()=>{
    const run=setup();
    run(`const meetingQA=storyQA("fight",{pk:"edu"});
      const expiredQA=crewMk("ris","fund");
      expiredQA.m.out={how:"died"};teamQA.cd={q:G.n.q,l:[expiredQA]};
      const recruitQA="rc"+expiredQA.m.id;
      leadQA.m.out={how:"died"};secondQA.rest=1`);
    const before=run("snapshotQA()");
    assert.equal(run("crewOutOpts().some(o=>o.id===recruitQA)"),false);
    assert.equal(run("crewOutAct({},recruitQA)"),false);
    assert.equal(run('crewAct(meetingQA,"send")'),false);
    assert.equal(run("snapshotQA()"),before);
    run("G.off=0;secondQA.rest=0");
    assert.equal(run('crewAct(meetingQA,"me")'),false);
    assert.equal(run('crewOutAct({},"crew")'),false);
    assert.equal(run("G.cap"),2);
    run("G.off=-1;crewQuarter()");
    assert.equal(run("teamQA.ld.length===1&&teamQA.ld[0]===secondQA"),true);
  });

  test(name+" a resting manager cannot amplify the rest of the team in either roster order",()=>{
    const results=[];
    for(const scenario of ["none","first","last","working"]){
      const run=setup();
      run(`teamQA.cm=${scenario==="none"?"0":"leadQA.m.id"};
        leadQA.rest=${scenario==="working"?0:1};
        if(${scenario==="last"})teamQA.ld.reverse();
        let outputQA=0;
        crewYield=(l,f)=>{if(l===secondQA)outputQA=f;return "Work"};
        crewQuarter()`);
      results.push(run("outputQA"));
    }
    assert.ok(results[0]>0);
    assert.equal(results[1],results[0]);
    assert.equal(results[2],results[0]);
    assert.ok(Math.abs(results[3]/results[0]-1.15)<1e-9);
  });
}

test("classic projects charge personal time if a resting, deceased or exhausted volunteer cannot help",()=>{
  const {run}=load();
  run(`render=()=>{};newGame({st:"TX",pt:"R",sd:72,nm:"Citizen",ix:35,start:"citizen",pri:["edu"],se:"comp"});
    const fundraiserQA=(st,action,pr,why)=>{
      const s=STY.prj.mk("edu"),l=crewMk("fri",pr);
      s.stg=st;crewS().ld=[l];G.cap=0;
      if(why==="rest")l.rest=1;
      if(why==="dead")l.m.out={how:"died"};
      if(why==="exhausted")l.fat=8;
      const label=STY.prj.ask(s).opts.find(o=>o.id===action).l;
      const result=STY.prj.act(s,action);
      if(result===false){G.cap=1;STY.prj.act(s,action)}
      return {label,result,cap:G.cap,done:s.d.done};
    }`);
  for(const why of ["rest","dead","exhausted","live"]){
    for(const args of ['1,"fund","fund"','2,"rally","door"']){
      const x=run('fundraiserQA('+args+',"'+why+'")');
      assert.equal(x.result===false,why!=="live",why);
      assert.equal(x.label.includes("1 slot"),why!=="live",why);
      assert.equal(x.cap,0,why);
      assert.equal(x.done,1,why);
    }
  }
});
