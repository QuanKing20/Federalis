"use strict";
// Run from repository root with node tools/qa/play/michigan-balance.cjs 401 448.
// Only the ordinary start, player actions, time advance and save/load touch game state.
// Outputs one JSON record per seed. Counts are for one campaign strategy, not player odds.
const { newGame } = require("../../../tests/desktop-hourly-harness");
const first = Number(process.argv[2] || 401), last = Number(process.argv[3] || first);
const preference = process.argv[4] || "retain";
if (!Number.isSafeInteger(first) || first < 1 || !Number.isSafeInteger(last) || last < first ||
    !["retain", "inc", "none"].includes(preference)) throw Error("Expected first last [retain|inc|none]");

// This function executes inside the same VM as the playable desktop scripts.
function play(seed, plan) {
  const seen = new Set(), closed = new Set();
  const record = {seed, plan, party:G.me.p, district:G.me.dst.nm, quarters:0, governor:0,
    eligible:0, townHalls:0, reloads:0, cases:[], choices:[], outcomes:[], settlements:[]};
  const snapshot = () => JSON.stringify([G.me.dst,G.off,G.camp?.bl,G.camp?.iss,G.n.q,R,sxRes("MI"),
    G.sx.st.filter(t=>seen.has(t.id)).map(t=>t.d)]);
  function observe() {
    for (const t of G.sx.st) {
      if (t.sc!=="MI" || !(t.k==="sec" || (t.k==="clo" && t.d.i===1))) continue;
      if (!seen.has(t.id)) {
        record.cases.push({kind:t.k,id:t.id,q:G.n.q,office:G.off,need:t.d.need,
          jobs:t.d.jobs,reserve:sxRes("MI"),gap:t.d.contractGap});
        seen.add(t.id);
      }
      if (t.d.res && !record.settlements.some(x=>x.id===t.id)) {
        const paid = t.d.settlement;
        if (paid && Math.abs(paid.paid + paid.refund - t.d.escrow)>1e-6) throw Error("Settlement drift");
        record.settlements.push({id:t.id,...t.d.res,...paid});
      }
      if (!t.open || !t.pend || t.stg!==0 || t.d.aid || t.d.inc || t.d.escrow) continue;
      const ask = sxAskOf(t);
      const choices = t.k==="sec" ? ["share","recruitShare"] : plan==="none" ? [] : [plan];
      const choice = choices.find(k=>ask?.opts.some(o=>o.id===k && !o.lock));
      if (!choice) continue;
      const before = sxRes("MI");
      if (!sxDo(t.id,choice)) throw Error("Displayed choice rejected "+choice);
      record.choices.push({id:t.id,q:G.n.q,choice,cost:before-sxRes("MI"),jobs:t.d.share?.jobs});
    }
    for (const h of G.sx.hist) if (seen.has(h.id) && !closed.has(h.id)) {
      record.outcomes.push({id:h.id,q:G.n.q,out:h.out});
      closed.add(h.id);
    }
  }
  for (let i=0;i<48;i++) {
    if (G.en) enClose();
    if (G.off===1) record.governor++;
    if (STY.clo.scan().some(x=>x.key==="cloMI1")) record.eligible++;
    // Governors choose agency cuts when a budget standoff reaches the desk.
    const budget=G.sx.st.find(t=>t.sc==="MI" && t.k==="bud" && t.open && t.pend && !t.d.way);
    if (budget && sxAskOf(budget)?.opts.some(o=>o.id==="cut" && !o.lock)) sxDo(budget.id,"cut");
    observe();
    if (G.cap>0 && G.cash<20) fund();
    if (avail("gov",NEXTY()).ok && G.camp?.k!=="gov") setRun("gov");
    else if (!G.camp && G.off!==1 && avail("seat",NEXTY()).ok) setRun("seat");
    const c=G.camp;
    if (c && inRace(c)) {
      if (c.miSite && (c.miSite!==G.me.dst.nm || townPlan(c).k!==outreachNext(c).k)) throw Error("Issue drift");
      if (c.k==="gov") {
        if (G.cap) fund();
        if (G.cap) prepDebate();
        for (const level of [2,1,0,3]) if (!campaignAdQuote(c,"rec",level,"nat",null).reason) {
          adBuy("rec",level,"nat");
          break;
        }
      }
      if (G.cap) localPress();
      if (G.cap) volunteerDrive();
      if (G.cap) {
        const before=c.th||0;
        outreach();
        if (c.th===before+1) record.townHalls++;
      }
      if (G.cap) appear(["u","s","r"][i%3]);
    }
    tick(1);
    if (!Number.isFinite(sxRes("MI")) || G.n.q!==i+1) throw Error("Invalid reserve or calendar");
    record.quarters++;
    if (i%12===11) {
      const before=snapshot();
      if (!loadText(JSON.stringify({G,R,v:SAVE_VER})) || snapshot()!==before) throw Error("Reload drift at "+i);
      record.reloads++;
    }
  }
  return record;
}
for (let seed=first;seed<=last;seed++) {
  const {run}=newGame("MI",seed%2?"D":"R",seed);
  console.log(JSON.stringify(run("("+play.toString()+")("+seed+","+JSON.stringify(preference)+")")));
}
