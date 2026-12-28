"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {newGame} = require("./harness");
const {desktop} = require("./support/desktop");

for (const [runtime,load] of [["classic",()=>newGame("OH","D",57)],["desktop",()=>desktop()]]) {
  function fixture(){
    const {run}=load();
    run(`
      render=()=>{};
      const adviser=members("SH").find(m=>m.id>0&&m.p===G.me.p);
      const junior=members("SH").find(m=>m.id>0&&m!==adviser&&m.p===G.me.p);
      const bond={id:adviser.id,n:1,mq:-9,q:G.n.q,in:[]};
      wrS().mt=bond;G.cap=3;
      const invite=()=>post("ask",{sub:"mentee",mid:junior.id,t:"Mentorship",
        opts:[{id:"yes",l:"Accept"},{id:"no",l:"Decline"}]});
    `);
    return run;
  }

  for(const off of [-1,1,2])test(runtime+" private advice outside the legislature, office "+off,()=>{
    const run=fixture();
    run("G.off="+off+";syncSeat()");
    const before=run("saveText()");
    assert.match(run("wrCard()"),/without arranging a chamber introduction/);
    assert.equal(run("saveText()"),before,"looking at the card does not change the career");
    run("mtMeet(adviser.id);mtMeet(adviser.id)");
    assert.equal(run("bond.n"),2);
    assert.equal(run("G.cap"),2);
    assert.equal(run("bond.in.length"),0);
    assert.equal(run("adviser.mem.filter(e=>e.k==='mentor').length"),1);
    assert.match(run("wrCard()"),/Met this quarter/);
    assert.equal(run("loadText(saveText())"),true);
    run("mtMeet()");
    assert.equal(run("G.cap"),2);
    run("G.n.q++;mtMeet()");
    assert.equal(run("G.me.al.mt.n"),3);
    assert.equal(run("G.cap"),1);
    assert.equal(run("G.me.al.mt.in.length"),0);
  });

  test(runtime+" introductions resume in the player's new chamber and exclude stale names",()=>{
    const run=fixture();
    run(`
      G.off=3;syncSeat();
      const newCh=pch(),candidateQA=members(newCh).find(m=>!m.P&&m.p===G.me.p);
      G.ld[newCh].lead=junior.id;
      G.ld[newCh].min=candidateQA.id;
      candidateQA.yrs=11;candidateQA.rel=0;candidateQA.mem=[];
      delete bond.in;mtMeet();
    `);
    assert.equal(run("bond.in.length"),1);
    assert.equal(run("members(newCh).some(m=>m.id===bond.in[0])"),true);
    assert.notEqual(run("bond.in[0]"),run("junior.id"));
    run("G.n.q++;bond.n=3;delete G.cm[newCh];mtMeet()");
    assert.equal(run("bond.n"),4);
    assert.equal(run("bond.in.length"),1);
    assert.equal(run("G.cap"),1);
  });

  test(runtime+" missing, deceased and replaced mentors cannot spend a slot",()=>{
    const run=fixture();
    run("mtMeet(junior.id)");
    assert.equal(run("G.cap"),3);
    run("adviser.out={how:'died'}");
    assert.doesNotMatch(run("wrCard()"),/onclick="mtMeet/);
    run("mtMeet()");
    assert.equal(run("G.me.al.mt"),null);
    run("G.me.al.mt={...bond,id:999999};G.off=-1;wrTick()");
    assert.equal(run("G.me.al.mt"),null);
    assert.equal(run("G.cap"),3);
    assert.equal(run("bond.n"),1);
    assert.equal(run("adviser.mem.filter(x=>x.k==='mentor').length"),0);
  });

  test(runtime+" a retired adviser can talk privately but cannot make introductions",()=>{
    const run=fixture();
    run("adviser.out={how:'retired'};mtMeet()");
    assert.equal(run("bond.n"),2);
    assert.equal(run("bond.in.length"),0);
    assert.equal(run("G.cap"),2);
    run("G.me.al.mt=null;mtAsk(adviser.id)");
    assert.equal(run("G.cap"),2);
  });

  test(runtime+" stale mentor requests and abandoned or duplicate invitations have no penalty",()=>{
    const run=fixture();
    run(`
      const expiredQA=invite(),lateQA=invite();
      expiredQA.due=G.n.q;
      G.off=2;G.me.al.mt=null;
      const untouchedQA=JSON.stringify(junior);
      mtAsk(adviser.id);inboxAct(lateQA.id,"yes");expireInbox();
    `);
    assert.equal(run("G.cap"),3);
    assert.equal(run("expiredQA.st"),"expired");
    assert.equal(run("JSON.stringify(junior)===untouchedQA"),true);
    assert.equal(run("G.me.al.mt"),null);
    run("G.off=0;inboxAct(invite().id,'yes');inboxAct(invite().id,'yes')");
    assert.equal(run("G.cap"),2);
    assert.equal(run("G.me.al.pr.filter(id=>id===junior.id).length"),1);
  });
}
