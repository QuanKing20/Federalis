"use strict";
// Which picture shows a face, and the party colors of name plates and initials cards. The campaign posters that stood here until 2027-01-01 are in art/posters/, outside the game.
// Who owns which face, saved careers and the seeded random stream are never touched.
// Four tones from dark to light, then the background. D Democrats, R Republicans, N everybody without a party color.
const PP_PAL={
 D:["#0e243e","#2c5c86","#9dbccc","#f0e6d6","#c6d3d3"],
 R:["#381218","#9c2c2c","#e09e86","#f3ead6","#e5cdb7"],
 N:["#26222e","#605468","#b0a4a0","#f2ead8","#d6d0c6"]
};
// U, undecided: a new character before the party step.
const PP_U=["#25262a","#5b5d61","#a7a8a9","#ece8df","#d3d3d0"];
// Your own staff and the people asking to join it. A read of what is already there: nothing is created while drawing.
const ppStaff=m=>{const c=typeof G!="undefined"&&G&&G.me&&G.me.crew;return !!c&&((c.ld||[]).some(l=>l.m&&l.m.id===m.id)||!!(c.cd&&(c.cd.l||[]).some(l=>l.m&&l.m.id===m.id)))};
// Whose colors: Democrats blue, Republicans red. The third set is for independents, judges (jlv), constituents and neighbors (cn), heads of private companies (ent), staff,
// and a new character who has not chosen a party yet. Everybody else in the game carries a party badge next to the name, and the color says the same as the badge.
function ppPal(m){
 if(!m)return "N";
 if(m.pp)return PP_PAL[m.pp]||m.pp==="U"?m.pp:"N"; // said outright by the caller (the opening screens)
 if(m.aff==="I"||m.ind||m.jlv||m.cn||m.ent)return "N";
 if(!m.P&&m.id!=null&&ppStaff(m))return "N";
 return m.p==="D"||m.p==="R"?m.p:"N"}
// The opening: U, gray, until a party has been picked (ngPicked, menu.js), then the colors of the party.
const ppNew=()=>!ngPicked()?"U":NG.pa==="I"?"N":NG.pa;
const ppOldSrc=f=>`${/^bench[0-9]{4}[d-g]$/.test(f)?"assets/judges":"assets"}/portraits/${f}.webp`;
const ppSrc=f=>naHas(f.slice(0,-1))?NA_ROOT+f+".webp":ppOldSrc(f);
const ppPlate=p=>`data-pp="${p}" `;
