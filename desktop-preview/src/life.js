"use strict";
// Life stories that add up: how old somebody has to be for their job and for their first office (docs/research/life-stories.md, with sources and simplifications).
// New people (and everybody in a new career) are made to fit by lifeFit(). In careers saved before 2026-12-28 nobody's age, job or face is changed: jobSay() and the
// biography (living.js) only replace wording that cannot be true. Pure and without random numbers, except that lifeFit() sets the birth year or job of the person it is given.

// How old somebody must be on taking a first seat in a chamber: the state's own age (legAge and GOVAGE, campaign.js).
const lifeMin=(ch,st=G.home)=>{if(ch==="GOV")return GOVAGE[st]||30;const k=MDCH[ch]||({PRES:"pres"})[ch]||"seat";return k==="seat"||k==="ss"?legAge(k,st):MINAGE[k]};
// job: [earliest age somebody can hold it, what they are called when they won office younger than that, earliest age to have retired from it]
const LFJ={"retired teacher":[22,"student teacher",52],"school principal":[29,"schoolteacher"],"nurse practitioner":[24,"nursing student"],"hospital administrator":[24,"hospital clerk"],"union electrician":[22,"electrician’s apprentice"],"labor organizer":[20,"union volunteer"],
 "small-business owner":[20,"shop clerk"],"community banker":[24,"bank teller"],"real-estate broker":[21,"real-estate assistant"],"homebuilder":[22,"carpenter’s helper"],"tenant lawyer":[25,"law student"],"social worker":[22,"social work student"],"county accountant":[22,"accounting student"],
 "radio host":[20,"radio station intern"],"retired firefighter":[20,"volunteer firefighter",45],"pharmacist":[24,"pharmacy student"],"attorney":[25,"law student"],"farm co-op manager":[23,"farmhand"],"retired general":[22,"Army officer",48],"community organizer":[18,"volunteer"],"district aide":[18,"volunteer"]};
const LIFEYRS=3; // years in the job before a first office, for everybody made from now on
// Age in the year of the first win, or null when it cannot be told (constituents, the player, people without a birth year).
const lifeWin=m=>m&&!m.P&&Number.isInteger(m.birthYear)?firstYr(m)-m.birthYear:null;
// Years the job can have lasted before politics; null when there is nothing to compare.
const lifeYears=m=>{const w=lifeWin(m),j=LFJ[m&&m.job];return w==null||!j?null:w-j[0]};
// The job as it is printed: "retired" only for somebody old enough to have retired, and what they were instead when they won office before they could have held the job.
function jobSay(m){const t=m&&m.job||"",j=LFJ[t];if(!j)return t;const y=lifeYears(m);if(y==null)return t;if(y<0)return"former "+j[1];return j[2]&&y+j[0]<j[2]?t.replace(/^retired /,"former "):t}
// The same for somebody made with a post already: at least `min` when their public life began, and the year it began written down.
function lifeSet(m,min=21){const a=min+Math.floor(m.yrs||0);if(Number.isInteger(m.birthYear)&&ageOf(m)<a)bornAt(m,a);lifeFit(m);m.fw=careerYear()-Math.floor(m.yrs||0);return m}
// Somebody named to a post was never elected to it, and a candidate who has only lost has never held one.
const lifeAppt=m=>!!(m.jlv||m.ent||typeof lvAppt=="function"&&lvAppt(m));
const lifeNever=m=>!(m.yrs>0)&&!m.now&&!!m.out&&!chOf(m)&&!(m.car||[]).some(e=>/^(?:Elected to|Comeback: won|Became|Moved up|Appointed)/.test(e.t||""));
const lifeFirst=(m,y)=>lifeNever(m)?"has never held office":`${lifeAppt(m)?"entered public life":"first won office"} in ${y}`;
// Jobs open to somebody who wins very young, in the order they are tried
const LFYOUNG=["small-business owner","real-estate broker","radio host","labor organizer"];
// Make a new person's age, first win and job agree. Older by up to four years when that is enough; otherwise somebody young keeps the age and gets a job that fits it (from 21: every job wants three years behind it, so nobody made by the game wins at 18 to 20, though some states allow it).
// The birth year only ever moves back, so nobody drops below an age a chamber or an office asks for.
function lifeFit(m,young){const j=m&&!m.P&&LFJ[m.job];if(!j||!Number.isInteger(m.birthYear))return m;const win=careerYear()-Math.floor(m.yrs||0)-m.birthYear,need=(m.job==="retired general"?j[2]:j[0]+LIFEYRS),gap=need-win;if(gap<=0)return m;
 if(young&&gap>4){const L=LFYOUNG.filter(k=>LFJ[k][0]+LIFEYRS<=win);m.job=hs(m.id,166)<.4&&L.length?L[Math.floor(hs(m.id,167)*L.length)]:hs(m.id,165)<.5?"community organizer":"district aide";m.birthYear-=Math.max(0,LFJ[m.job][0]+LIFEYRS-win);return m}
 m.birthYear-=gap;if(m.rising&&ageOf(m)>=35)delete m.rising;return m}
