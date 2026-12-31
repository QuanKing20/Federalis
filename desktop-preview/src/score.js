"use strict";
// Eight original scores. Music follows the interface and never touches
// campaign state or its random stream. The transport runs on the audio clock.
(function (root) {
  if (!root || !root.document?.addEventListener) return;
  const doc = root.document;
  const AudioEngine = root.AudioContext || root.webkitAudioContext;
  let engine, master, room, waves, pulse, at, step = 0, scene = "Menu";
  let active = false, away = false, failed = false, unlocked = false;

  // Bass, three inner voices, two melody tones. Two eight-bar phrases in D.
  const harmony = [
    [38,57,62,66,69,76], [37,57,61,64,73,69], [35,54,59,62,66,73], [31,55,59,62,71,69],
    [40,55,59,64,67,74], [38,54,57,62,69,66], [31,55,59,62,71,74], [33,52,57,61,69,64],
    [35,54,59,62,74,78], [33,52,57,61,76,73], [31,55,59,62,71,67], [38,54,57,62,69,74],
    [40,55,59,64,76,71], [31,55,59,62,74,69], [33,52,57,61,73,76], [38,54,57,62,74,69]
  ];
  // Each eight-note pattern picks voices from the chord. A rest leaves the strings exposed.
  const patterns = {
    Menu:[4,0,2,3,0,5,3,0], Office:[1,0,2,0,4,0,3,0], Stories:[0,0,4,0,0,5,0,0],
    People:[3,0,1,2,0,4,0,0], Elections:[1,2,3,0,4,3,2,5], Legislature:[1,0,2,3,1,0,4,0],
    Draft:[2,0,3,0,1,2,0,0], Laws:[1,0,0,3,0,4,0,0], Executive:[1,2,0,3,4,0,5,0],
    Courts:[0,1,0,0,4,0,2,0], Justice:[2,0,0,1,0,3,0,0], State:[4,0,3,2,0,1,0,0],
    Economy:[1,3,0,2,1,0,3,0], Energy:[1,0,2,3,1,4,0,3], News:[3,0,1,2,3,0,4,2],
    History:[4,0,0,0,5,0,3,0]
  };
  // Each line holds one bar: bass, two inner parts, then the melody.
  // Canvass alternates a clipped 3+3+2 pattern and longer replies over a moving bass.
  const canvass = [
    [33,52,60,69,72,76],[36,55,64,79,76,72],[38,57,65,74,69,77],[40,59,68,76,71,68],
    [33,52,60,72,76,81],[31,55,59,79,74,71],[29,53,60,69,72,77],[40,56,59,76,71,68],
    [38,53,57,74,77,81],[35,53,62,77,74,71],[36,55,64,79,76,72],[33,57,64,76,72,69],
    [29,53,60,77,72,69],[38,57,65,69,74,77],[40,56,59,80,76,71],[33,52,60,72,69,64]
  ];
  // In Automatic, the player’s own election year adds a second picked line.
  // Only public campaign phase drives it. Give the event response the foreground.
  let campaignStage=0;
  function playCanvass(bar, beat, shape) {
    const c = canvass[bar % 16], accent = [0,3,6].includes(beat);
    if (campaignStage && !response) {
      const final=campaignStage===2;
      if (beat===2 || beat===7 || (final && beat===5)) {
        const note=beat===2 ? c[2] : beat===5 ? c[1]+12 : c[3]-12;
        voice("guitar",note,at+.016,.54,final ? .067 : .046,.34);
      }
      if (final && beat===0) voice("felt",c[0]+12,at,1.28,.074,-.32);
    }
    if (accent) {
      voice("bass",c[0] + (beat===3 ? 12 : 0),at,.88,.137*shape,0);
      voice("pluck",c[beat===6 ? 2 : 1],at+.012,.76,.093,-.39);
    }
    const line = bar%2 ? [3,0,0,4,0,5,0,0] : [3,0,4,0,0,0,5,0];
    if (line[beat]) voice("reed",c[line[beat]],at,beat===6 ? .66 : .96,.081*shape,.21);
    if (beat===1 || beat===4 || (beat===7 && bar%4===3))
      voice("pluck",c[2],at+.02,.63,.062,.43);
    if (beat===0 && bar%4>=2) voice("bow",c[1]+12,at,2.8,.033,-.18,-4);
  }

  // A rocking six-eight for the quieter walks between districts.
  const river = [
    [31,50,59,74,71,69],[35,55,62,67,69,71],[36,52,60,76,74,71],[38,54,57,69,66,62],
    [40,55,59,71,74,76],[36,52,60,79,76,72],[33,52,60,69,71,72],[38,54,62,74,69,66],
    [35,54,62,78,74,71],[40,55,59,76,71,67],[33,52,60,72,76,81],[38,54,57,78,74,69],
    [36,55,64,76,72,71],[31,50,59,74,71,67],[38,54,62,69,74,66],[31,55,59,67,71,74]
  ];
  function playRiver(bar,beat,shape) {
    const c=river[bar % 16];
    if (beat===0) {
      voice("bass",c[0],at,2.7,.117,0);
      voice("bow",c[2],at+.04,2.97,.057,.28,3);
      voice("flute",c[3],at,1.6,.104*shape,-.19);
    }
    if (beat===3) voice("flute",c[4],at,.98,.08*shape,-.19);
    if (beat===5 && bar%2===0) voice("flute",c[5],at,.74,.058,-.19);
    const arp = [1,2,1,2,1,2][beat];
    if (beat!==5 || bar%4===3) voice("harp",c[arp]+(beat===2||beat===3 ? 12 : 0),at,1.62,beat%3===0 ? .096 : .056,.32);
  }

  // After Hours: a three-beat nocturne with a widely spaced left hand.
  const hours = [
    [36,55,63,70,74,75],[32,51,60,67,70,72],[41,56,63,72,75,77],[31,53,59,74,71,67],
    [36,55,63,79,75,74],[34,53,62,77,74,70],[32,55,60,72,70,67],[31,53,59,71,74,77],
    [39,58,67,79,82,77],[38,56,65,77,80,75],[36,55,63,75,79,74],[34,53,62,74,77,70],
    [32,55,60,72,75,79],[41,56,63,80,77,72],[31,53,59,74,71,67],[36,55,63,72,67,63]
  ];
  function playHours(bar,beat,shape) {
    const c=hours[bar % 16];
    if (beat===0) {
      voice("felt",c[0],at,3.2,.172,0);
      voice("bow",c[1],at,3.6,.043,-.29,-3);
    }
    if (beat===2 || beat===4) {
      voice("felt",c[1],at,1.9,.063,-.27);
      voice("felt",c[2],at+.028,1.78,.059,-.14);
    }
    const line = bar%2 ? [3,0,4,0,5,0] : [0,3,0,4,0,5];
    if (line[beat] && !(beat===4 && bar%4===3))
      voice("glass",c[line[beat]],at+.042,2.64,.122*shape,.27);
  }
  // Oath of Office. F major. The horn's rising fourth returns above a
  // descending bass. Lower strings answer the call on alternate bars.
  const oath = [
    [41,53,57,60,65,69],[40,55,60,67,64,62],[38,53,57,65,69,72],[34,53,62,70,69,65],
    [31,50,58,62,67,70],[33,52,60,69,67,64],[34,53,62,65,62,58],[36,55,64,60,62,64],
    [38,53,57,69,74,72],[36,53,57,69,65,60],[34,53,62,65,70,74],[33,53,60,72,69,65],
    [31,50,58,67,70,74],[34,53,62,70,69,65],[36,55,64,67,64,60],[41,53,57,65,60,65]
  ];
  function playOath(bar,beat,shape) {
    const c=oath[bar%16];
    if (!beat) {
      voice("bass",c[0],at,4,.143,0);
      voice("bow",c[1],at,4.2,.052,-.34,-4);
      voice("bow",c[2],at+.035,4.1,.051,.29,3);
      voice("horn",c[3],at+.026,1.93,.116*shape,-.09);
    }
    if (beat===3 || beat===4) {
      const lead=beat===3 ? 4 : 5;
      voice("horn",c[lead],at,beat===3 ? .83 : 2.32,.105*shape,-.09);
      if (bar%4===2) voice("horn",c[lead]-12,at+.03,1.45,.038,.22);
    }
    if (bar%2 && beat>=6) voice("felt",c[beat-5],at,1.35,.084,.3);
  }
  // Late Edition. E minor, five beats divided 3+2. A typewriter-like
  // mallet figure gives way to a longer woodwind line in the second half.
  const edition = [
    [40,55,59,66,67,71],[36,52,55,64,67,72],[33,55,60,69,72,76],[35,54,63,71,75,78],
    [40,55,59,76,71,67],[38,54,57,74,69,66],[36,52,55,72,67,64],[35,54,63,71,66,63],
    [31,55,59,74,71,67],[38,54,57,69,74,78],[40,55,59,76,71,67],[36,55,64,72,76,79],
    [33,52,60,76,72,69],[38,54,57,74,69,66],[35,54,63,71,75,78],[40,55,59,76,71,64]
  ];
  function playEdition(bar,beat,shape) {
    const c=edition[bar%16];
    if (!beat || beat===6) voice("bass",c[0]+(beat ? 12 : 0),at,1.16,.133,0);
    const riff=[1,2,0,1,2,0,1,2,0,2][beat];
    if (riff) voice("mallet",c[riff],at,.71,beat%3 ? .071 : .104,beat%2 ? .28 : -.28);
    const lead=[0,0,3,0,0,4,0,0,5,0][beat];
    if (lead) voice(bar%16<8 ? "pluck" : "reed",c[lead],at,1.19,.089*shape,.11);
  }
  // Front Porch. A thumb-picked alternating bass and gently delayed
  // upstrokes trade two-bar phrases with a reed in B flat.
  const porch = [
    [34,53,62,65,70,72],[38,53,57,69,65,62],[39,55,58,67,70,75],[41,57,60,72,69,65],
    [31,50,58,67,70,74],[36,55,63,75,72,67],[41,57,60,69,72,77],[34,53,62,74,70,65],
    [39,55,58,70,75,79],[38,53,57,77,74,69],[36,55,63,75,72,67],[41,57,60,69,72,65],
    [34,53,62,70,74,77],[39,55,58,75,70,67],[41,57,60,65,69,72],[34,53,62,70,65,62]
  ];
  function playPorch(bar,beat,shape) {
    const c=porch[bar%16], pick=at+(beat%2 ? .049 : 0);
    if (beat%4===0) voice("guitar",c[0]+(beat ? 7 : 0),at,2,.176,0);
    if (beat%4===2) {
      voice("guitar",c[1],at,1.29,.079,-.31);
      voice("guitar",c[2],at+.026,1.43,.077,-.16);
    }
    if (beat===1 || beat===5 || beat===7) voice("guitar",c[beat===5 ? 1 : 2]+12,pick,1.08,.063,-.23);
    const lead=(bar%2 ? [3,0,0,4,0,5,0,0] : [0,3,0,4,5,0,0,0])[beat];
    if (lead) voice("reed",c[lead],pick,1.82,.104*shape,.23);
  }
  // In Chambers. A slow ground bass in C sharp minor, six quarter
  // notes to the bar. The viola enters a beat after the low strings.
  const chambers = [
    [37,56,61,64,68,73],[35,54,59,66,71,69],[33,52,61,69,68,64],[32,56,60,63,68,72],
    [37,52,56,73,76,75],[35,54,59,71,66,63],[33,52,61,64,69,73],[32,51,60,72,68,63],
    [37,56,64,68,73,76],[35,54,63,75,71,66],[33,52,61,69,73,76],[32,56,60,75,72,68],
    [37,52,61,76,73,68],[35,54,59,71,75,78],[33,52,61,76,73,69],[32,51,60,72,68,63]
  ];
  function playChambers(bar,beat,shape) {
    const c=chambers[bar%16];
    if (beat%6===0) {
      voice("bow",c[0]+(beat ? 12 : 0),at,3.05,.126,0);
      voice("felt",c[beat ? 2 : 1],at,2.35,.126,-.21);
    }
    if (beat===2 || beat===8) voice("bow",c[beat===2 ? 2 : 1],at,3.13,.066,.32,4);
    if (beat===0 || beat===5 || beat===9)
      voice("flute",c[beat===0 ? 3 : beat===5 ? 4 : 5],at+.048,2.6,.11*shape,-.29);
    if (beat===11 && bar%4===3) voice("harp",c[1]+12,at,2.12,.062,.18);
  }
  // One clock for the live count. Mid-bar changes add or remove instruments
  // on the next pulse without restarting the harmony.
  let mix="";
  const countPiece={bpm:96,beats:8,play(bar,beat,shape){
    const finish=mix==="final", tense=mix==="close"||mix==="turn";
    const root=(finish?[50,55,57,50]:[50,46,48,45])[bar%4];
    const third=finish?4:3;
    if (!beat) {
      voice("bass",root-12,at,2.44,.11*shape,0);
      voice("bow",root+7,at,2.65,.068*shape,.31,3);
    }
    if (beat%4===0) voice("felt",root+(beat?7:12),at,.98,.118*shape,-.21);
    if (mix==="opening") return;
    if (finish) {
      if(beat%2===0)voice("horn",root+[12,16,19,16][beat/2],at,.96,.084*shape,-.14);
      if(beat%2)voice("harp",root+19,at,.88,.07,.23);
      return;
    }
    if (beat%2===1) voice("pluck",root+[12,7,12,third][(beat-1)/2],at,.53,.082,.17);
    if (mix==="late"||tense) {
      if (beat%2===0)voice("reed",root+[12,14,15,19][beat/2],at,.78,.064,-.3);
      voice("mallet",root+(beat%2?7:0),at,.23,.056,.26);
    }
    if (tense)voice("felt",root+(beat%2?13:12),at+.156,.22,.061,-.26);
    if (mix==="turn" && beat%4===0)voice("horn",root+19,at,.83,.072,.12);
  }};

  const pieces = {
    record: {bpm:76, beats:8, play:playRecord},
    canvass: {bpm:102, beats:8, play:playCanvass},
    river: {bpm:82, beats:6, play:playRiver},
    hours: {bpm:64, beats:6, play:playHours},
    oath: {bpm:72, beats:8, play:playOath},
    edition: {bpm:120, beats:10, play:playEdition},
    porch: {bpm:90, beats:8, play:playPorch},
    chambers: {bpm:84, beats:12, play:playChambers}
  };
  const automatic = {
    Menu:"record",Office:"record",Legislature:"record",Laws:"record",
    Elections:"canvass",News:"edition",Executive:"oath",Economy:"edition",
    People:"porch",State:"river",Energy:"river",Stories:"porch",
    Draft:"hours",History:"hours",Courts:"chambers",Justice:"chambers"
  };
  // Repeated renders within a piece leave its transport untouched. A change
  // releases the old voices together while the next ensemble fades up.
  let current, bus;
  // Listen to existing records only. Never replay the log when a game loads,
  // music is enabled, or a manual selection returns to Automatic.
  let ledger, cueBus, cueUntil = 0;
  function observeEvents(automaticMode) {
    if (typeof G==="undefined" || !G || scene==="Menu" || !automaticMode) {
      ledger = null;
      return;
    }
    const prev=ledger, night=G.en, vote=G.me?.vr?.at(-1);
    // Snapshot the fields changed in place by exImpeachTick, exImpAct and
    // exNatReview. Reading the old object again would erase the transition.
    const imp=G.ex?.imp, emergency=G.ex?.em?.F;
    const expiry=emergency?.done && G.off===2 && G.inbox?.some(it=>
      it.st==="open" && it.sub==="emx" && it.l==="F" && it.emQ===emergency.q0);
    const race=G.camp, sig=G.me?.gr?.sig||0;
    // The court amends cases in place. Snapshot closed IDs so a redraw, load
    // or pruning an older case cannot play a second verdict.
    const decided=G.ct?.cs?.filter(c=>c.st==="closed" && c.sp===0 && c.src==="law");
    // A budget is mutated in place. Snapshot its stage as well as its identity.
    const budget=G.ex?.bud;
    ledger={budget, budgetStage:budget?.st, decided:decided?.map(c=>c.id), quarter:G.n?.q, race, practiced:race?.cs?.[0]?.prep||0, debated:!!race?.debated, filed:!!race?.fl, phase:race?.ph, out:race?.out,
      missed:G.me?.nr?.missed ? G.me.nr.q : null, sig, run:G.run, game:G, off:G.off, emergency, expiry, end:emergency?.q1,
      ended:!!emergency?.done, reviews:emergency?.rvn, order:G.ex?.oid,
      articles:imp?.q, stage:imp?.st, defended:!!imp?.d,
      desk:G.me?.xr?.at(-1), next:G.al?.eid??1, vote, night, seen:!!night?.seen};
    if (!prev || prev.game!==G) {
      // Setup clears the event ledger before the next career is observed.
      if (prev) stopAnswer();
      lastInk=-Infinity;
      return;
    }
    // The election has its own music. No hint about the result before
    // dismissal, even if the simulation already logged the change of office.
    if (night && !night.none && !night.seen) return;
    if (night?.seen && prev.night===night && !prev.seen && !night.none) {
      if (!night.mine || night.myShare==null) return "returns";
      return night.w===G.me.nm ? "won" : "lost";
    }
    // The game records rejected articles as done without a trial date.
    // A trial result outranks concurrent legislative or executive business.
    if (imp && imp.q!=null) {
      if (imp.st==="done" && (prev.stage!=="done" || prev.articles!==imp.q)) {
        if (imp.tq==null) return "declined";
        if (G.off===-1) return "removed";
        if (G.off===(imp.l==="F"?2:1)) return "acquitted";
      }
      if (imp.st==="trial") {
        if (prev.stage!=="trial" || prev.articles!==imp.q) return "articles";
        if (imp.d && !prev.defended) return "defense";
      }
    }
    if (G.off===2 && prev.off===2) {
      if (emergency?.nat && emergency===prev.emergency) {
        // Reaching the anniversary only prompts the player. Wait until
        // they decline renewal, or Congress actually terminates the order.
        if (emergency.done && !expiry && (!prev.ended || prev.expiry)) return "lapse";
        if (!emergency.done && emergency.q1>prev.end) return "renew";
        if (!emergency.done && emergency.rvn>prev.reviews) return "review";
      }
      if (G.ex?.oid>prev.order && G.ex.ord?.some(o=>
        o.id>=prev.order && o.by===0 && o.l==="F" && o.kind==="order")) return "decree";
    }
    // The executive record rolls over after 160 entries. Use the entry
    // identity so a second bill in the same quarter still gets an answer.
    if (ledger.desk && ledger.desk!==prev.desk && (G.off===1||G.off===2)) {
      if (ledger.desk.k==="v") return "sustained";
      if (ledger.desk.k==="w") return "override";
    }
    const events=G.al?.ev||[];
    let choice=vote && vote!==prev.vote && vote[2]<3 ? "division" : null;
    const rank={division:1,court:2,law:3,crisis:4,office:5,signature:6};
    for (let i=events.length-1;i>=0 && events[i].i>=prev.next;i--) {
      const e=events[i], player=e.ids?.includes(0);
      // Story closures are also filed as "crisis", even for routine casework.
      const kind=e.k==="crisis" && (!e.st || e.w>=3) ? "crisis" :
        e.k==="exec" && player && ledger.emergency && ledger.emergency!==prev.emergency ? "crisis" :
        e.k==="exec" && player && prev.off!==G.off && (G.off===1||G.off===2) ? "office" :
        e.k==="law" ? (player ? "signature" : "law") :
        e.k==="court" ? "court" : null;
      if (kind && (!choice || rank[kind]>rank[choice])) choice=kind;
    }
    // Campaign milestones take priority over unrelated votes and news.
    // Snapshot the old phase since nominations change the contest in place.
    if (rank[choice]>=rank.crisis) return choice;
    if (race && race===prev.race && !race.out && !race.dead) {
      if (!prev.debated && race.debated && (race.nom?.D===G.me || race.nom?.R===G.me) &&
          race.nom.D && race.nom.R) {
        const edge=race.cs?.[0]?.deb;
        if (Number.isFinite(edge)) return Math.abs(edge)<.025?"draw":edge>0?"command":"setback";
      }
      if (!race.debated && ledger.practiced>prev.practiced) return "rehearse";
    }
    if (ledger.missed!=null && ledger.missed!==prev.missed) return "deadline";
    if (race && race===prev.race && prev.phase==="prim" && !prev.out) {
      if (race.out==="primary") return "concede";
      if (race.ph==="gen" && race.nom?.[G.me.p]===G.me) return "nominate";
    }
    if (ledger.filed && (!prev.filed || prev.race!==race) && !race.out && !race.dead) {
      return prev.filed && !prev.out && prev.race.k!==race.k ? "switchRace" : "file";
    }
    if (prev.filed && !prev.out && prev.run!=="none" && G.run==="none" && !race &&
        prev.race.yr!=null && G.n?.q===prev.quarter) return "withdraw";
    if (sig>prev.sig && typeof grSigNeed==="function") {
      const target=grSigNeed();
      if (prev.sig<target && sig>=target) return "petition";
      // The first canvass and the midpoint are quieter than qualifying.
      if (!choice && target>0) {
        if (prev.sig*2<target && sig*2>=target) return "halfway";
        if (!prev.sig) return "canvassStart";
      }
    }
    if (budget && budget===prev.budget && prev.budgetStage!==budget.st &&
        prev.off===G.off && ((G.off===1&&budget.l==="S")||(G.off===2&&budget.l==="F"))) {
      if(budget.st==="talks") return "bargain";
      if(budget.st==="done" && budget.out==="passed") return "funded";
      if(budget.st==="done" && budget.out==="stalled") return "stalled";
    }
    if (decided?.length && (!choice || choice==="court" || choice==="division")) {
      const ruling=decided.findLast(c=>!prev.decided?.includes(c.id) &&
        (c.res==="upheld" || c.res==="partial" || c.res==="struck"));
      if (ruling) return ruling.res;
    }
    return choice;
  }
  // Short orchestral answers. Each entry gives an instrument, a pulse in
  // seconds and semitone offsets from the current piece's home note.
  const answers={
    canvassStart:["felt",.28,[0,2,7,9],[0,1,2.5,4],-5],
    halfway:["pluck",.24,[0,2,7,9,12,14],[0,1,2.5,4,5,7],-5],
    sustained:["mallet",.29,[0,7,6,2,0,-5,0],[0,1,1.5,3,4,6,7],-5],
    override:["horn",.24,[0,7,6,2,5,10,8,3],[0,1,1.5,3,4,5,6,8],-9],
    ink:["felt",.21,[0,7,12],[0,2,4],-5],
    reviseText:["reed",.21,[7,2,0],[0,2,4],-5],
    ballot:["pluck",.21,[0,7,0],[0,1,3],-5],
    roster:["mallet",.21,[0,7,12,16,14],[0,1,2,4,5],-5],
    parley:["reed",.29,[-5,0,3,2,7,5],[0,1,2,4,5,7],-5],
    revise:["pluck",.19,[0,2,7,5,9,7,2],[0,1,3,4,6,7,9],-10],
    accord:["horn",.26,[0,4,7,9,12,16,19],[0,1,2,3,5,6,8],-5],
    impasse:["felt",.32,[7,6,2,3,-2],[0,1,2,4,6],-6],
    backed:["horn",.24,[0,4,7,12,14,19],[0,1,2,3,5,6],-5],
    refused:["felt",.32,[9,7,3,2,0],[0,1,2,4,6],-9],
    benefit:["harp",.19,[0,7,12,16,19,16,24],[0,1,2,3,4,5,7],-5],
    spot:["mallet",.22,[7,9,12,7,14,16],[0,1,2,4,5,7],-5],
    contrast:["pluck",.2,[0,3,7,6,7,10,12,7],[0,1,2,3,4,5,6,8],-9],
    rebound:["reed",.29,[12,11,7,6,3,-2],[0,1,2,4,5,7],-6],
    rehearse:["pluck",.21,[0,4,7,4,9,12],[0,1,2,3,4,6],-5],
    command:["horn",.26,[7,12,16,19,21,19,24],[0,1,2,3,5,6,8],-5],
    setback:["felt",.33,[12,8,7,5,3,2,0],[0,1,2,4,5,6,7],-9],
    draw:["reed",.29,[7,9,7,5,7],[0,1,3,4,6],-5],
    petition:["pluck",.22,[0,4,7,9,7,12],[0,1,1.5,3,4,6],-5],
    file:["reed",.26,[7,9,12,16,14,12,19],[0,1,2,3.5,4,5,7],-5],
    switchRace:["harp",.21,[12,9,4,2,7,11,14,19],[0,1,2,3,4,5,6,8],-10],
    nominate:["horn",.28,[0,7,7,12,16,19,21,19],[0,1,1.5,3,4,5,6,7],-5],
    concede:["felt",.36,[12,10,7,5,3,2],[0,1,2,4,5,6],-9],
    deadline:["mallet",.24,[7,7,6,6,2,-1,0],[0,1,2,3,5,6,8],-6],
    withdraw:["reed",.37,[9,7,4,2,0],[0,1,3,4,6],-8],
    won:["horn",.31,[0,7,12,16,19,12]],
    lost:["felt",.42,[12,10,7,3,0]],
    returns:["reed",.29,[7,2,7,9,7]],
    division:["mallet",.22,[0,7,0,7,12]],
    bargain:["mallet",.24,[0,7,2,9,5,7],[0,1,2,3,5,6],-6],
    funded:["horn",.29,[0,7,2,9,12,16],[0,1,2,3,4,6],-6],
    stalled:["felt",.39,[0,7,2,0,-5],[0,1,2,4,6],-5],
    upheld:["harp",.27,[0,7,12,14,16,19],[0,1,2,3,4,6],-5],
    partial:["glass",.32,[7,12,9,5,7],[0,1,2.5,4,6],-5],
    struck:["felt",.35,[7,6,2,0,-5],[0,1,2,4,6],-7],
    court:["glass",.44,[7,12,5,7]],
    law:["harp",.26,[0,4,7,12,16]],
    signature:["horn",.28,[0,4,7,9,12,16,12]],
    crisis:["pluck",.23,[-12,-5,-12,-4,-12,-5,-6,-5]],
    office:["horn",.35,[7,12,14,16,12]],
    // A repeated low call links the articles, defense and both endings.
    // The fourth field gives the rhythm in pulses, the fifth the string pedal.
    articles:["mallet",.26,[-12,-12,-5,-6,-12,-6],[0,1,3,4,6,8],-6],
    declined:["felt",.32,[7,5,2,0,7],[0,1,2,4,5],-5],
    defense:["reed",.29,[-12,-12,0,2,5,2,7],[0,1,2.5,3,4,5,7],-5],
    acquitted:["horn",.28,[-12,-12,0,4,7,12,14,12],[0,1,3,4,5,6,7,9],-5],
    removed:["felt",.35,[-12,-12,3,2,-2,-5,-12],[0,1,3,4,5,6,8],-9],
    decree:["pluck",.25,[0,7,12,7,9,16,12],[0,.5,1,3,4,5,7],-5],
    review:["mallet",.25,[7,0,7,2,7,0,5],[0,1,2,4,5,6,8],-10],
    renew:["reed",.29,[0,5,7,0,5,9,7],[0,1,2,3.5,4.5,5.5,7],-5],
    lapse:["harp",.31,[12,7,4,2,0,7,12],[0,1,2,3,5,6,7],-5]
  };
  const tonics={record:62,canvass:57,river:55,hours:60,oath:65,edition:64,porch:58,chambers:61};
  // After the short cue, re-orchestrate four bars of the current theme.
  // Follow pitches from the live arrangement so every scene keeps its harmony.
  let response=null;
  const colors={
    bargain:["pluck",0,.054], funded:["harp",12,.066], stalled:["reed",-12,.046],
    upheld:["harp",12,.065], partial:["glass",12,.049], struck:["felt",0,.071],
    canvassStart:["felt",12,.048], halfway:["pluck",12,.053],
    sustained:["mallet",0,.06], override:["horn",0,.058],
    ink:["felt",12,.03],reviseText:["reed",0,.025],ballot:["pluck",0,.036],
    roster:["harp",12,.064], parley:["felt",0,.061], revise:["mallet",12,.057],
    accord:["horn",12,.067], impasse:["reed",0,.052],
    backed:["horn",12,.06], refused:["felt",0,.06], benefit:["harp",12,.065],
    spot:["mallet",12,.061], contrast:["pluck",0,.057], rebound:["reed",0,.05],
    rehearse:["pluck",12,.056], command:["horn",12,.06], setback:["felt",0,.058], draw:["reed",0,.053],
    won:["horn",12,.066], office:["horn",12,.057], signature:["harp",24,.085],
    lost:["felt",0,.082], court:["glass",12,.055], crisis:["pluck",0,.084],
    returns:["reed",12,.05], law:["harp",12,.073], division:["mallet",12,.063],
    articles:["mallet",0,.067], declined:["felt",12,.056], defense:["reed",12,.058],
    petition:["pluck",12,.06], file:["reed",12,.055], switchRace:["harp",12,.067],
    nominate:["horn",12,.055], concede:["felt",0,.06], deadline:["mallet",0,.06],
    withdraw:["reed",0,.048],
    acquitted:["horn",12,.061], removed:["felt",0,.068], decree:["pluck",12,.063],
    review:["mallet",0,.065], renew:["reed",12,.05], lapse:["harp",12,.066]
  };
  function stopAnswer() {
    response=null;
    if (!cueBus) return;
    const now=engine.currentTime;
    cueBus.gain.setTargetAtTime(0,now,.023);
    cueBus=null;
    cueUntil=0;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setTargetAtTime(1,now,.12);
  }
  root.campaignAnswer = function(kind){
    // Choice previews simulate these same actions on a temporary career.
    if(typeof CXDRY!=="undefined" && CXDRY || typeof G==="undefined" || ledger?.game!==G)return;
    if(active && !away && !doc.hidden && !mix && scene!=="Menu" && ST.music===1 &&
       ST.musicVolume!==0 && !Object.hasOwn(pieces,ST.soundtrack) && Object.hasOwn(answers,kind))answer(kind);
  };
  function answer(kind) {
    const now=engine.currentTime;
    if(kind==="ink"||kind==="reviseText"){
      if(now-lastInk<8||now<cueUntil)return;
      lastInk=now;
    }
    if (now<cueUntil && !answers[kind][3] && !["won","lost","returns","office","signature"].includes(kind)) return;
    stopAnswer();
    const [instrument,pace,notes,beats,pedal]=answers[kind];
    const desk=current===legislaturePiece;
    const light=["ink","reviseText","ballot","parley","roster","revise","division","benefit","spot","rehearse"].includes(kind);
    const unit=15/current.bpm;
    const spacing=desk?unit:Math.max(.5,Math.round(pace/unit*2)/2)*unit;
    const roots=[62,57,59,55,64,62,55,57,59,57,55,62,64,55,57,62];
    const base=desk?roots[Math.floor(step/current.beats)%16]:tonics[automatic[scene]];
    const start=at>=now+.04&&at<now+.65?at:now+.12, end=start+spacing*(beats?beats.at(-1):notes.length-1);
    cueUntil=end+1.15;
    response={kind,begin:cueUntil,left:4*current.beats};
    cueBus=engine.createGain();
    cueBus.gain.value=light?.42:.78;
    cueBus.connect(master);
    cueBus.connect(room);
    const level=bus.gain.value;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(level,now);
    bus.gain.linearRampToValueAtTime(light?.67:.22,start);
    bus.gain.setValueAtTime(light?.67:.22,end+.36);
    bus.gain.linearRampToValueAtTime(1,cueUntil);
    voice("bass",base-24,start,2.3,.111,0,0,cueBus);
    voice("bow",base+(pedal??(kind==="crisis"?-6:-5)),start,2.9,.061,.29,4,cueBus);
    notes.forEach((offset,i)=>{
      const last=i===notes.length-1;
      const time=start+(beats?beats[i]:i)*spacing;
      if (beats && i===2) voice("bow",base+offset-12,time,2.3,.048,.34,-3,cueBus);
      const pitch=desk&&[59,64].includes(base)&&[4,16].includes(offset)?offset-1:offset;
      voice(instrument,base+pitch,time,last?1.41:spacing*1.85,
        last ? .164 : .134,-.16,0,cueBus);
      if (last) voice("felt",base,time+.025,1.72,.092,.27,0,cueBus);
    });
  }
  // One acoustic ensemble across the legislative desks. Change the parts
  // at the next bar, keeping time and harmony through edits and phone calls.
  let texture="", nextTexture="", lastInk=-Infinity;
  function deskTexture(){
    if(scene==="Draft")return typeof DR!=="undefined"&&DR&&typeof dfReady==="function"&&dfReady()?"review":"writing";
    if(scene==="Legislature")return G.cv?"meeting":"floor";
    if(scene==="Office" && doc.querySelector(".dk-staged .sess-vote"))return "ballot";
    return "";
  }
  const legislaturePiece={bpm:72,beats:8,play(bar,beat,shape){
    if(!beat||!texture)texture=nextTexture;
    const h=harmony[bar%16], quiet=texture==="writing"||texture==="meeting";
    const pulse=texture==="ballot", half=bar%8===7;
    if(beat===0){
      voice("bass",h[0],at,2.8,quiet?.058:.084,0);
      voice("bow",h[2],at+.03,3.65,.037*shape,-.28,-3);
      if(!quiet)voice("bow",h[1],at+.04,3.6,.031*shape,.31,3);
    }
    if(half)return;
    const notes={
      writing:[1,0,0,0,3,0,0,0], review:[1,0,3,0,4,0,2,0],
      floor:[2,0,0,1,3,0,4,0], meeting:[0,0,1,0,0,3,0,0],
      ballot:[1,0,2,0,1,3,2,0]
    };
    const i=notes[texture]?.[beat];
    if(i)voice(pulse?"pluck":"felt",h[i],at+.018,1.6,(quiet?.048:.063)*shape,.2);
    if(pulse&&beat===4)voice("bass",h[0]+12,at,.64,.043,0);
    if(beat===4&&bar%4===2&&!pulse)
      voice(texture==="floor"?"horn":"reed",h[4]-12,at,2.15,.037*shape,-.23);
  }};
  function arrange() {
    const key = Object.hasOwn(pieces, ST.soundtrack) ? ST.soundtrack : automatic[scene];
    nextTexture=!mix&&!Object.hasOwn(pieces,ST.soundtrack)?deskTexture():"";
    const piece=mix?countPiece:nextTexture?legislaturePiece:pieces[key];
    if (current===piece) return;
    stopAnswer();
    const now=engine.currentTime;
    if (bus) {
      const level=bus.gain.value;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(level,now);
      bus.gain.linearRampToValueAtTime(0,now+.42);
    }
    bus=engine.createGain();
    bus.gain.setValueAtTime(0,now);
    bus.gain.linearRampToValueAtTime(1,now+.36);
    bus.connect(master);
    bus.connect(room);
    current=piece;
    at=now+.045;
    step=0;
  }
  function build() {
    engine = new AudioEngine();
    master = engine.createGain();
    master.gain.value = 0;
    master.connect(engine.destination);
    // A short, decorrelated stereo reflection tail with no downloaded samples.
    room = engine.createConvolver();
    const wet = engine.createGain(), length = Math.floor(1.45 * engine.sampleRate);
    const impulse = engine.createBuffer(2, length, engine.sampleRate);
    let noise = 741;
    for (let side = 0; side < 2; side++) {
      const channel = impulse.getChannelData(side);
      for (let i = 0; i < length; i++) {
        noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
        channel[i] = (noise / 2147483648 - 1) * (1 - i / length) ** 3;
      }
    }
    room.buffer = impulse;
    wet.gain.value = 0.21;
    room.connect(wet).connect(master);
    const wave = partials => engine.createPeriodicWave(new Float32Array(partials.length), Float32Array.from(partials));
    waves = {
      felt: wave([0,1,.39,.17,.06,.024,.018]),
      bow: wave([0,1,.26,.13,.075,.042,.015,.009]),
      bass: wave([0,1,.38,.08,.025]),
      pluck: wave([0,1,.44,.24,.16,.07,.04,.029]),
      reed: wave([0,1,.04,.32,.018,.082,.008,.021]),
      flute: wave([0,1,.112,.03,.004]),
      harp: wave([0,1,.26,.05,.16,.016,.01]),
      guitar: wave([0,1,.32,.28,.06,.014,.084,.02,.011]),
      mallet: wave([0,1,.022,.018,.46,.007,.008,.003,.009,.071]),
      horn: wave([0,1,.69,.44,.29,.18,.12,.062,.023]),
      glass: wave([0,1,.094,.045,.21,.006,.014,.021])
    };
  }
  function voice(kind, note, when, seconds, level, pan, detune = 0, output = bus) {
    if (output===bus && response && when>=response.begin && response.anchor==null)
      response.anchor=note;
    const osc = engine.createOscillator(), env = engine.createGain(), stereo = engine.createStereoPanner();
    osc.setPeriodicWave(waves[kind]);
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    osc.detune.value = detune;
    stereo.pan.value = pan;
    const attack = kind === "bow" ? .47 : ["felt","pluck","harp","glass","guitar","mallet"].includes(kind) ? .009 : .09;
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(level, when + attack);
    if (kind === "bow") env.gain.linearRampToValueAtTime(level * .75, when + seconds - 1.1);
    env.gain.exponentialRampToValueAtTime(.0001, when + seconds);
    env.gain.linearRampToValueAtTime(0, when + seconds + .025);
    osc.connect(env).connect(stereo);
    stereo.connect(output);
    osc.start(when);
    osc.stop(when + seconds + .03);
  }
  function schedule() {
    if (!active) return;
    const now = engine.currentTime;
    if (at < now) at = now + .02; // Do not replay missed beats after a slow render.
    while (at < now + .24) {
      const beat=step%current.beats, bar=Math.floor(step/current.beats);
      const part=response && at>=response.begin ? response : null;
      if (part && !beat) part.anchor=null;
      const shape=.82+.14*Math.sin(step*Math.PI/(4*current.beats));
      current.play(bar,beat,part && part.kind==="lost" ? shape*.66 : shape);
      if (part) {
        const [instrument,interval,level]=colors[part.kind];
        const half=current.beats/2, urgent=part.kind==="crisis" || part.kind==="articles";
        // A low repeated pulse for emergencies, a single downbeat for defeat.
        if (part.anchor!=null && (!beat || (urgent ? beat%2===0 :
            part.kind!=="lost" && part.kind!=="removed" && beat===half))) {
          const fade=Math.min(1,part.left/(current.beats*1.5));
          voice(instrument,Math.min(84,part.anchor+interval),at+.028,
            urgent ? .56 : 1.65,level*fade,beat ? .24 : -.24);
        }
        if (--part.left<=0) response=null;
      }
      at += 30/current.bpm;
      step = (step + 1) % (48*current.beats);
    }
  }
  function playRecord(bar,beat,intensity) {
    const chord = harmony[bar % harmony.length];
    const quiet = ["Stories","History","Courts","Justice"].includes(scene);
    const brisk = ["News","Elections","Energy","Executive"].includes(scene);
    if (beat === 0) {
      voice("bass", chord[0], at, 3.35, quiet ? .078 : .115, 0);
      for (let i = 1; i <= 3; i++)
        voice("bow",chord[i],at+i*.026,4.1,.049*intensity,(i-2)*.42,i*3-6);
      if ((bar % 4 === 2 || brisk) && !quiet)
        voice("bow",chord[4],at+.08,3.35,.024,.27,4);
    }
    if (brisk && beat === 4) voice("bass",chord[0]+12,at,1.38,.061,-.12);
    const index = patterns[scene][beat];
    if (index) {
      const pitch = index >= 4 && bar % 3 === 1 ? chord[9-index] : chord[index];
      voice("felt",pitch,at+(beat%2)*.017,2.2,(index >= 4 ? .129 : .082)*intensity,-.23);
      if (index >= 4 && (beat === 0 || brisk)) voice("felt",pitch-12,at+.018,1.6,.036,.24);
    }
  }
  function pause() {
    if (!active) return;
    active = false;
    stopAnswer();
    clearInterval(pulse);
    master.gain.cancelScheduledValues(engine.currentTime);
    master.gain.value = 0;
    engine.suspend().catch(() => {});
  }
  function unavailable() {
    failed = true;
    pause();
    const status = doc.getElementById("score-status");
    if (status) status.textContent = "Music unavailable in this browser.";
  }
  root.syncScore = function syncScore() {
    if (typeof ST === "undefined" || !ST || ST.music !== 1) { ledger=null; return pause(); }
    if (!AudioEngine || failed) return unavailable();
    const volume = Number.isFinite(ST.musicVolume) ? Math.min(100,Math.max(0,ST.musicVolume)) : 35;
    const menu = typeof MN === "undefined" || MN.on || typeof G === "undefined" || !G;
    scene = !menu && typeof tab !== "undefined" && Object.hasOwn(patterns, tab) ? tab : "Menu";
    const enabled=unlocked && volume && !away && !doc.hidden;
    const auto=!Object.hasOwn(pieces,ST.soundtrack);
    const race=auto && scene==="Elections" && G.camp;
    campaignStage=race && !race.out && !race.dead && typeof Y0==="function" &&
      race.yr===Y0() && typeof inRace==="function" && inRace(race) ? (race.ph==="prim"?1:2) : 0;
    const cue=observeEvents(enabled && auto);
    const overlay=doc.querySelector(".night");
    mix=auto && !menu && overlay && !root.nightThemePlaying?.() ?
      overlay.querySelector?.(".rd-count")?.dataset.mix || "" : "";
    if (!enabled || (overlay && !mix) ||
        (!overlay && scene === "Legislature" && ST.amb === 1)) return pause();
    try {
      if (!engine) build();
      if (!auto || menu) stopAnswer();
      arrange();
      if (cue && !mix) answer(cue);
      if (!active) {
        active = true;
        engine.resume().catch(unavailable);
        schedule();
        pulse = setInterval(schedule, 100);
      }
      master.gain.setTargetAtTime((volume/100) ** 1.25,engine.currentTime,.06);
    } catch (_) { unavailable(); }
  };
  root.toggleScore = function toggleScore(button) {
    unlocked = true;
    stSet("music", ST.music ? 0 : 1, true);
    button.setAttribute("aria-checked", String(!!ST.music));
    button.classList.toggle("on", !!ST.music);
    root.syncScore();
  };
  function unlock() {
    unlocked = true;
    root.syncScore();
    doc.removeEventListener("click",unlock,true);
    doc.removeEventListener("keydown",unlock,true);
  }
  doc.addEventListener("click",unlock,true);
  doc.addEventListener("keydown",unlock,true);
  doc.addEventListener("visibilitychange",root.syncScore);
  root.addEventListener("pagehide",() => { away = true; pause(); });
  root.addEventListener("pageshow",() => { away = false; root.syncScore(); });
})(typeof window === "undefined" ? null : window);
