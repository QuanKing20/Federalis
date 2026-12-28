"use strict";
const {runtime}=require("./long-career-continuity.cjs");
const assert=require("node:assert/strict");
const root=process.argv[2]||"desktop-preview";
const mk=st=>{const g=runtime(root);g(`render=()=>{};startFresh();newGame({st:${JSON.stringify(st)},pt:"D",sd:45231,nm:"Filing QA",start:"citizen",age:28});MN.on=0;G.intro=0`);return g};
// AL: the State House seat is not up in 2028 although filing is open for other offices.
let g=mk("AL");
const before=g("saveText()"),seed=g("R");
assert.equal(g("seatOffCycle()"),true);
assert.match(g("elFilingStatusLine(NEXTY())"),/for offices on the ballot this cycle\. Your state legislative seat is next up in 2030/);
assert.equal(g("elStatus(null,NEXTY()).detail"),"Seat next up in 2030");
assert.equal(g("grPetitionH()"),"","Alabama charges a fee and takes no petition");
assert.equal(g("saveText()"),before);assert.equal(g("R"),seed);
// ND: a petition state with four-year House terms; a district outside the 2028 class.
g=mk("ND");g("calSeatM=()=>({id:0,calClass:1})".replace("calSeatM=","incOf="));
const h=g("grPetitionH()");
assert.match(h,/not on the ballot in 2028\. It is next up in 2030/);
assert(!/Collection is closed|Filing closed/.test(h),"no closed wording for an off-cycle seat");
// OH: the seat is up; wording unchanged.
g=mk("OH");
assert.equal(g("seatOffCycle()"),false);
assert.match(g("elFilingStatusLine(NEXTY())"),/Filing closes in 3 quarters \(December 22, 2027\)/); // Ohio holds its 2028 primary in March (ORC 3501.01), so filing closes 90 days before: December 22, 2027
assert.match(g("elStatus(null,NEXTY()).detail"),/Filing open · 3 quarters left/);
assert.match(g("grPetitionH()"),/File by Q4 2027/); // the same December 22, 2027 deadline
console.log("Off-cycle seat filing wording checks passed");
