"use strict";
// Ported from main (f74b94f3) for the shipped desktop game: a decision counts once, and an old button or saved offer cannot act for someone else.
const test=require("node:test"),assert=require("node:assert/strict");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
const desktop=()=>{const run=runtime(ROOT);run(`render=()=>{};startFresh()`);return {run}};

for(const [mode,boot] of [["desktop",desktop]]){
  function team(){
    const {run}=boot();
    run(`
      render=()=>{};
      newGame({st:"OH",pt:"D",sd:29,se:"comp",nm:"Team",ix:-40,start:"organizer",pri:["edu"]});
      G.cap=4;G.cash=42;oo().org=18;
      const leaders=crewS();
      leaders.ld=[crewMk("ris","fund"),crewMk("fri","door")];
      for(const l of leaders.ld){l.loy=.7;l.sk=.7;l.fat=0;l.rest=0}
      leaders.riv=null;crewRival().str=8;
      const crewPrompt=kd=>{
        const d={kd,i:crewS().ld[0].m.id,rid:crewS().riv.m.id,pk:"edu"};
        const s=sxMake("crw",G.home,{},d,crewWhy(d));
        d.tt=crewTitle(s);s.t=d.tt;sxLog(s,s.why);sxAsk(s,0);return s;
      };
      const openPrompt=s=>G.inbox.find(it=>it.sid===s.id&&it.st==="open");
      const projectPrompt=stage=>{const s=STY.prj.mk("edu");s.stg=stage;sxAsk(s,0);return s};
      const story=id=>G.sx.st.find(s=>s.id===id),receipt=id=>G.inbox.find(it=>it.id===id);
    `);
    return run;
  }

  for(const [kind,option] of [["ask","mgr"],["poach","go"]]){
    test(mode+" the final "+kind+" decision counts once and does not expire during its own handler",()=>{
      const run=team();
      run(`const choice=crewPrompt("${kind}"),note=openPrompt(choice),sid=choice.id,receiptId=note.id;`);
      assert.equal(run("new Set(note.opts.map(o=>o.id)).size===note.opts.length"),true);
      assert.match(run("sxCaseH(choice,true)"),/Volunteer team/);
      if(option==="go"){
        run('inboxAct(note.id,"sxfile")');
        assert.equal(run("note.st"),"open");
        assert.equal(run("choice.act.length"),0);
        assert.equal(run("SXV"),run("sid"));
      }
      assert.equal(run("loadText(saveText())"),true);
      run(`inboxAct(receiptId,"${option}");inboxAct(receiptId,"${option}");`);
      assert.equal(run("receipt(receiptId).st"),"done");
      assert.doesNotMatch(run("receipt(receiptId).res"),/Overtaken by events/);
      assert.equal(run("G.sx.hist.find(x=>x.id===sid).you"),1);
      assert.equal(run("story(sid).act.length"),1);
      assert.equal(run("sxTimeline(story(sid)).filter(e=>e.t.includes(receipt(receiptId).res)).length"),1);
      assert.equal(run("G.cap"),option==="mgr"?3:4);
    });
  }

  for(const [stage,action,program] of [[1,"fund","fund"],[2,"rally","door"]]){
    test(mode+" stale "+action+" buttons and saved offers cannot spend the player's time",()=>{
      const run=team();
      run(`const s=projectPrompt(${stage}),it=openPrompt(s),sid=s.id,rid=it.id;
        const previous=crewOf("${program}"),actor=previous.m.id;previous.rest=1;`);
      assert.match(run("sxCaseH(s,true)"),/Community project/);
      assert.equal(run("loadText(saveText())"),true);
      run(`const restored=story(sid),current=receipt(rid),oldLabel=current.opts.find(o=>o.id==="${action}").l;
        const html=itemH(current);
        sxDo(sid,"${action}",restored.stg,restored.due,restored.askId,actor);
        inboxAct(rid,"${action}");`);
      assert.ok(run("!html.includes(oldLabel)&&html.includes('1 slot')"));
      assert.equal(run("G.cap"),4);
      assert.equal(run("current.st"),"open");assert.equal(run("restored.act.length"),0);
      assert.match(run(`current.opts.find(o=>o.id==="${action}").l`),/1 slot/);
      run(`inboxAct(rid,"${action}");inboxAct(rid,"${action}")`);
      assert.equal(run("G.cap"),3);assert.equal(run("restored.act.length"),1);
      assert.equal(run("current.st"),"done");
    });
  }

  test(mode+" a new office transfers a project without an unattended penalty",()=>{
    const run=team();
    run(`const s=projectPrompt(1),it=openPrompt(s),original=s.d.q;
      G.off=0;syncSeat();G.n.q=it.due;expireInbox()`);
    assert.equal(run("s.d.q"),run("original"));assert.equal(run("s.d.done"),0);
    assert.match(run("it.res"),/volunteers/);
  });

  test(mode+" an unknown response cannot decline a mentorship or write a negative memory",()=>{
    const run=team();
    run(`G.off=0;syncSeat();
      const junior=members("SH").find(x=>!x.P&&!x.out&&x.p===G.me.p);
      const it=post("ask",{sub:"mentee",mid:junior.id,t:"Guidance",opts:[{id:"yes",l:"Accept"},{id:"no",l:"Decline"}]});
      const previous=JSON.stringify(junior);inboxAct(it.id,"stale");`);
    assert.equal(run("JSON.stringify(junior)===previous"),true);
    assert.equal(run("it.st"),"open");assert.equal(run("G.cap"),4);
    run('inboxAct(it.id,"no")');assert.equal(run("it.st"),"done");
    assert.equal(run("JSON.stringify(junior)===previous"),false);
  });

  test(mode+" a mentorship request to someone who changed party costs no time and leaves no memory",()=>{
    const run=team();
    run(`G.off=0;syncSeat();const c=mtCands()[0].m,id=c.id;c.p=c.p==="D"?"R":"D";const before=JSON.stringify(c);mtAsk(id)`);
    assert.equal(run("G.cap"),4);assert.equal(run("JSON.stringify(c)===before"),true);
    assert.match(run("msg"),/no longer available/);
  });
}
