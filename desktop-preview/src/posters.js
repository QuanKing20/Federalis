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
// U, undecided: a new character before the party step. The plum files shown without color (posters.css), so nobody reads the poster as an independent's.
const PP_U=["#25262a","#5b5d61","#a7a8a9","#ece8df","#d3d3d0"];
// This preview always shows the reviewed illustrations, including for old
// careers. Do not rewrite a user's stored poster preference.
const PP_REVIEW_ROOT="assets/portraits-v11/";
const ppOn=()=>false;
function ppReviewed(id){
 if(/^bench/.test(id))return typeof courtPortraits!=="undefined"&&courtPortraits.has(id)&&!courtRetired.has(id);
 return !PF_OUT.has(id);
}
function ppLegacySrc(f){
 const root=/^bench[0-9]{4}[d-g]$/.test(f)?"assets/judges":"assets";
 return root+"/portraits/"+f+".webp";
}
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
// The opening: gray until a party has been picked (ngPicked, menu.js), then the colors of the party.
const ppNew=()=>!ngPicked()?"U":NG.pa==="I"?"N":NG.pa;
// Retired IDs have no replacement. Saved owners keep their existing artwork.
const ppSrc=f=>ppReviewed(f.slice(0,-1))?PP_REVIEW_ROOT+f+".webp":ppLegacySrc(f);
const ppAttr=p=>ppOn()?`data-pp="${p}" `:"";
// ---- step 1: the chosen face in all three colors. Looking only: the party is chosen in step 3.
let PPV=null; // the color being looked at (null: the character's own)
const ppSeen=()=>PPV||ppNew();
function ppLook(k){PPV=k===ppNew()?null:k;pvUp();if(hasDom())document.querySelector('[data-k="pp-c'+k+'"]')?.focus({preventScroll:true})}
function ppTrio(e,age){return ppOn()?`<div class="pp-trio" role="group" aria-label="See this face in each party's color"><small>See it in</small>${[["D","Democrat"],["R","Republican"],["N","Independent"]].map(([k,l])=>`<button type="button" data-k="pp-c${k}" class="${ppSeen()===k?"on":""}" aria-pressed="${ppSeen()===k}" aria-label="${l} color" title="${l}" onclick="ppLook('${k}')"><i style="background:${PP_PAL[k][1]}"></i></button>`).join("")}</div>`:""}
// ---- choosing a party: the new color is printed over the old one. Remembers what was on the wall last; a page drawn again in the middle goes on where it was.
const PPI={who:null,now:null,from:null,at:-1e9,MS:900};
function ppInk(m){if(!ppOn()||!ngHasPortrait())return "";const c=ppPal(m),w=m.app&&m.app.pid,t=typeof performance!="undefined"?performance.now():0;
 if(PPI.who===w&&PPI.now&&PPI.now!==c){PPI.from=PPI.now;PPI.at=t}else if(PPI.who!==w)PPI.at=-1e9;PPI.who=w;PPI.now=c;
 return t-PPI.at<PPI.MS&&PPI.from!==c?`<span class="pp-was" aria-hidden="true" style="animation-delay:${Math.round(PPI.at-t)}ms">${pfImg({...m,pp:PPI.from},640,"").replace('loading="lazy"','loading="eager"')}</span>`:""}

