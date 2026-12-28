"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {desktop} = require("./support/desktop");

function chair(){
  const {run}=desktop();
  run(`
    const pendingBill=G.bills.find(b=>b.ch==="SH"&&b.st==="committee");
    const contact=G.leg.find(m=>!m.P);contact.rel=0;
    const notice=post("chair",{bill:pendingBill.id,mid:contact.id,ch:"SH",t:"Waiting",
      opts:[{id:"talk",l:"Meet the chair"},{id:"ok",l:"Noted"}]});
  `);
  return run;
}

test("Noted dismisses the committee warning without spending a slot",()=>{
  const run=chair();
  const cap=run("G.cap");
  run('inboxAct(notice.id,"ok")');
  assert.equal(run("notice.st"),"done");
  assert.equal(run("notice.end"),run("G.n.q"));
  assert.equal(run("G.cap"),cap);
  assert.ok(!run("openI().includes(notice)"));
});

test("a chair meeting can be retried with a free slot, then cannot be charged twice",()=>{
  const run=chair();
  run('G.cap=0;inboxAct(notice.id,"talk")');
  assert.equal(run("notice.st"),"open");
  assert.match(run("msg"),/schedule is full/i);
  run('G.cap=2;inboxAct(notice.id,"talk");inboxAct(notice.id,"talk")');
  assert.equal(run("notice.st"),"done");
  assert.equal(run("G.cap"),1);
  assert.equal(run("G.cv.mid"),run("contact.id"));
});

test("a meeting about a dead bill cannot consume time or redirect to a dead action",()=>{
  const run=chair();
  run('G.cap=2;pendingBill.st="dead";inboxAct(notice.id,"talk")');
  assert.equal(run("G.cap"),2);
  assert.equal(run("notice.st"),"done");
  assert.ok(!run("G.cv"));
  assert.match(run("notice.res"),/no longer/);
});

function mentorship(){
  const {run}=desktop();
  run(`
    const juniorQA=G.leg.find(m=>!m.P&&m.p===G.me.p);
    const inviteQA=()=>post("ask",{sub:"mentee",mid:juniorQA.id,t:"Mentorship",
      opts:[{id:"yes",l:"Accept"},{id:"no",l:"Decline"}]});
    const letterQA=inviteQA();
    G.cap=2;
  `);
  return run;
}

for(const [name,change] of [
  ["different chamber","G.off=3"],
  ["out of office","G.off=-1"],
  ["deceased","juniorQA.out={how:'died',q:0}"]
]){
  test("a stale mentorship invitation has no cost on acceptance or expiry ("+name+")",()=>{
    const run=mentorship();
    run("const expiringQA=inviteQA();expiringQA.due=G.n.q");
    run(change);
    const before=run("JSON.stringify(juniorQA)");
    run('inboxAct(letterQA.id,"yes")');
    assert.equal(run("G.cap"),2);
    assert.equal(run("letterQA.st"),"done");
    run("expireInbox()");
    assert.equal(run("expiringQA.st"),"expired");
    assert.equal(run("JSON.stringify(juniorQA)"),before);
    assert.ok(!run("G.me.al?.pr?.includes(juniorQA.id)"));
  });
}

test("a live mentee cannot take two slots for one relationship",()=>{
  const run=mentorship();
  run('inboxAct(letterQA.id,"yes");inboxAct(inviteQA().id,"yes")');
  assert.equal(run("G.cap"),1);
  assert.equal(run("wrS().pr.filter(id=>id===juniorQA.id).length"),1);
});

test("an unqualified comeback candidate can collect signatures and retry before the deadline",()=>{
  const {run}=desktop({st:"CA",start:"citizen"});
  run(`
    G.me.held=1;G.cash=0;G.me.fld={};G.me.gr.sig=0;
    const comebackQA=post("run",{t:"Return",yr:NEXTY(),dl:3});
    inboxAct(comebackQA.id,"yes");
  `);
  assert.equal(run("comebackQA.st"),"open");
  assert.match(run("msg"),/signatures/);
  assert.ok(!run("G.camp"));
  run('G.me.gr.sig=balOf(G.home,"seat").sig;inboxAct(comebackQA.id,"yes")');
  assert.equal(run("comebackQA.st"),"done");
  assert.equal(run("G.camp.fl"),1);
  assert.equal(run("G.camp.how"),"petition");
});

test("comeback invitations follow the actual state filing window",()=>{
  const {run}=desktop({st:"TX"});
  run(`
    G.off=-1;syncSeat();G.n.q=3;
    const deadlineQA=post("run",{t:"Return",yr:NEXTY(),dl:3});
    staleInbox();
  `);
  assert.equal(run("filingOpen()"),true);
  assert.equal(run("deadlineQA.st"),"open");
  run("G.n.q=4;staleInbox()");
  assert.equal(run("filingOpen()"),false);
  assert.equal(run("deadlineQA.st"),"expired");
});

test("signature issues count enacted text, including amendments and old saves",()=>{
  const {run}=desktop();
  run(`G.done=[
    {sp:{id:0},st:"law",p:[{t:"housing"}],fin:[{t:"mw"}]},
    {sp:{id:0},st:"law",p:[{t:"rentcap"}],fin:[]},
    {sp:{id:0},st:"law",p:[{t:"divert"}]},
    {sp:{id:7},st:"law",p:[{t:"mw"}]},
    {sp:{id:0},st:"dead",p:[{t:"mw"}]}
  ]`);
  assert.equal(run('sigLaws("hou")'),0);
  assert.equal(run('sigLaws("job")'),1);
  assert.equal(run('sigLaws("cri")'),1);
});

test("an unrelated program cannot fulfill a welfare pledge",()=>{
  const {run}=desktop();
  run(`
    const obligation={k:"pledge",q:0,due:4,cid:G.con[0].id,iss:"wel",t:"Work on welfare",st:"open",by:"me"};
    G.dl=[obligation];G.done=[];
    G.bills=[{sp:{id:0},p:[{t:"program",area:"edu"}],hist:[{ev:"markup",q:"Q1 2027"}]}];
    pledgesDue();
  `);
  assert.equal(run("obligation.st"),"open");
  run('G.bills[0].p[0].area="wel";pledgesDue()');
  assert.equal(run("obligation.st"),"kept");
});


for(const cached of [false,true]){
  test((cached?"returning to":"declaring")+" a prepared campaign files once and preserves the receipt",()=>{
    const {run}=desktop({st:"TX",start:"citizen"});
    run('G.cash=1;G.run="seat";ensureCamp();const preparedQA=G.camp');
    assert.equal(run("preparedQA.fl"),0);
    if(cached) assert.equal(run('setRun("none")'),"");
    assert.equal(run('setRun("seat")'),"");
    assert.equal(run("G.camp===preparedQA"),true);
    assert.equal(run("G.camp.fl"),1);
    assert.equal(run("G.camp.how"),"fee");
    assert.equal(run("G.cash"),.25);
    assert.equal(run('setRun("none")'),"");
    assert.equal(run('setRun("seat")'),"");
    run("G.n.q=4");
    assert.equal(run("filingOpen()"),false);
    assert.equal(run('setRun("seat")'),"");
    assert.equal(run("G.cash"),.25);
    assert.equal(run("G.camp.fee"),.75);
  });
}

test("an unfiled automatic campaign cannot enter late",()=>{
  const {run}=desktop({st:"TX",start:"citizen"});
  run('G.cash=1;G.run="seat";ensureCamp();G.n.q=4');
  assert.match(run('setRun("seat")'),/deadline/);
  assert.equal(run("G.camp.fl"),0);
  assert.equal(run("G.cash"),1);
});

test("sitting out after missing the filing cutoff preserves the missed-election record",()=>{
  const {run}=desktop({st:"TX"});
  run('G.n.q=4;G.me.nr={yr:2028,q:4,missed:1};setRun("none")');
  assert.ok(run("missedFiling(2028)"));
  assert.match(run('setRun("seat")'),/deadline/);
  assert.ok(run("missedFiling(2028)"));
  assert.equal(run("G.run"),"none");
});


test("opening a campaign and filing are distinct on every election card",()=>{
  const {run}=desktop({st:"TX",start:"citizen"});
  run('G.cash=1;G.run="seat";ensureCamp()');
  assert.match(run("filedH(NEXTY())"),/have not filed/);
  assert.doesNotMatch(run("filedH(NEXTY())"),/On the ballot|Re-election/);
  run('CD.open=1;CD.sel="seat"');
  assert.match(run("cdView()"),/have not filed/);
  assert.match(run('elFilingH("A",NEXTY())'),/have not filed/);
  assert.doesNotMatch(run('elFilingH("A",NEXTY())'),/Your filed campaign|declared candidate/);
  assert.doesNotMatch(run("cdView()"),/Your filed campaign|declared candidate/);
  run('cdFile("seat")');
  assert.match(run("filedH(NEXTY())"),/You filed/);
  assert.equal(run("G.cash"),.25);
});

test("an ended primary cannot be reopened through a saved campaign",()=>{
  const {run}=desktop({st:"TX",start:"citizen"});
  run('G.cash=1;G.run="seat";ensureCamp();G.camp.out="primary";setRun("none")');
  assert.match(run('setRun("seat")'),/over/);
  assert.equal(run("G.run"),"none");
  assert.equal(run("G.cash"),1);
  assert.ok(!run("G.camp"));
});

test("an unavailable chair leaves the meeting invitation open without a phantom appointment",()=>{
  const run=chair();
  run('G.cap=1;contact.rv=1;contact.rel=-65;inboxAct(notice.id,"talk")');
  assert.equal(run("notice.st"),"open");
  assert.equal(run("G.cap"),1);
  assert.match(run("msg"),/refuses/);
  assert.ok(!run("G.cv"));
});

test("a staggered North Dakota return invitation matches the actual district and filing",()=>{
  const {run}=desktop({st:"ND",start:"citizen"});
  run(`
    G.me.held=1;G.n.q=8;G.cash=100;G.me.gr.sig=9999;
    const randomBefore=rnd;
    try{rnd=()=>.9;genOut()}finally{rnd=randomBefore}
    const invitation=G.inbox.find(i=>i.k==="run");
  `);
  assert.equal(run('calNext("seat",G.me)'),2032);
  assert.equal(run("seatNextYr()"),2030);
  assert.equal(run("invitation.yr"),2030);
  assert.match(run("invitation.body"),/2030/);
  run('inboxAct(invitation.id,"yes")');
  assert.equal(run("G.camp.yr"),run("invitation.yr"));
  assert.equal(run("G.camp.fl"),1);
});

test("old letters naming a different year cannot enter or withdraw the current race",()=>{
  const {run}=desktop({st:"ND",start:"citizen"});
  run(`
    G.me.held=1;G.n.q=8;G.me.gr.sig=9999;G.cash=10;
    const oldOffer=()=>post("run",{yr:2032,t:"Old offer"});
    const mismatch=oldOffer();
    inboxAct(mismatch.id,"yes");
  `);
  assert.match(run("mismatch.res"),/different election/);
  assert.ok(!run("G.camp"));
  run('setRun("seat");const current=G.camp;inboxAct(oldOffer().id,"no");const stale=oldOffer();staleInbox()');
  assert.ok(run('G.camp&&G.camp===current&&G.run==="seat"'));
  assert.equal(run("stale.st"),"expired");
});

test("the petition deadline, primary date, filing cost and nomination lock agree across election views",()=>{
  const {run}=desktop({st:"TX",start:"citizen"});
  assert.ok(run("grPetitionH().includes(filTxt(G.home,2028))"));
  run("G.n.q=3");
  assert.match(run("elFilingStatusLine(2028)"),/last quarter/i);
  run('G.cash=1;setRun("seat");CD.open=0;const receipt=elFilingH("A",2028)');
  assert.ok(run("receipt.includes(priTxt(G.home,2028))"));
  assert.match(run("receipt"),/Campaign paid \$750/);
  run('G.camp.nom[G.me.p]=G.me;G.camp.ph="gen";CD.ask="none"');
  for(const markup of ['elFilingH("A",2028)','cdView()']){
    assert.match(run(markup),/cannot withdraw/);
    assert.doesNotMatch(run(markup),/Withdraw from the race|Confirm sitting out/);
  }
  run("CD.open=1");
  for(const markup of ['elFilingH("A",2028)','cdView()']){
    assert.doesNotMatch(run(markup),/Withdraw from the race|Confirm sitting out/);
  }
  assert.match(run('setRun("none")'),/nomination/);
  assert.equal(run("G.run"),"seat");
});
