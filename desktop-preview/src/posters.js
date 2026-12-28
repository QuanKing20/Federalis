"use strict";
// Campaign-poster portraits (docs/research/portrait-posters.md). Every painting in assets/portraits/ has a poster in assets/posters/ under the same name: the same person
// cut out of the background and reduced to four flat tones. One file holds all three color sets and the end of its address picks one (#D, #R or #N), so the color can
// follow the party without a second copy. Made by tools/portrait-posters/.
// This file only decides how a face is SHOWN. Who owns which face, saved careers and the seeded random stream are never touched.
// The colors inside the files, for tests and for tools/portrait-posters/: four tones from dark to light, then the background. D and R are the colors of the approved samples (2026-12-28); N is for everybody without a party color.
const PP_PAL={
 D:["#0e243e","#2c5c86","#9dbccc","#f0e6d6","#c6d3d3"],
 R:["#381218","#9c2c2c","#e09e86","#f3ead6","#e5cdb7"],
 N:["#26222e","#605468","#b0a4a0","#f2ead8","#d6d0c6"]
};
const ppOn=()=>!(typeof ST!="undefined"&&ST&&ST.pst==="paint");
// Your own staff and the people asking to join it. A read of what is already there: nothing is created while drawing.
const ppStaff=m=>{const c=typeof G!="undefined"&&G&&G.me&&G.me.crew;return !!c&&((c.ld||[]).some(l=>l.m&&l.m.id===m.id)||!!(c.cd&&(c.cd.l||[]).some(l=>l.m&&l.m.id===m.id)))};
// Whose colors: Democrats blue, Republicans red. The third set is for independents, judges (jlv), constituents and neighbors (cn), heads of private companies (ent), staff,
// and a new character who has not chosen a party yet. Everybody else in the game carries a party badge next to the name, and the color says the same as the badge.
function ppPal(m){
 if(!m)return "N";
 if(m.pp)return PP_PAL[m.pp]?m.pp:"N"; // said outright by the caller (the opening screens)
 if(m.aff==="I"||m.ind||m.jlv||m.cn||m.ent)return "N";
 if(!m.P&&m.id!=null&&ppStaff(m))return "N";
 return m.p==="D"||m.p==="R"?m.p:"N"}
// The opening: no color until the party step is reached.
const ppNew=()=>NG.pa==="I"||!(NG.prm||MN.step>=2)?"N":NG.pa;
const ppSrc=(f,p)=>ppOn()?`assets/posters/${f}.svg#${PP_PAL[p]?p:"N"}`:`assets/portraits/${f}.webp`;
const ppAttr=p=>ppOn()?`data-pp="${p}" `:"";
