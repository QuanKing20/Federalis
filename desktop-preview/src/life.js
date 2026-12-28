"use strict";
// Life stories that add up: how old somebody has to be for their job and for their first office (docs/research/life-stories.md, with sources and simplifications).
// New people (and everybody in a new career) are made to fit by lifeFit(). In careers saved before 2026-12-28 nobody's age, job or face is changed: jobSay() and the
// biography (living.js) only replace wording that cannot be true. Pure and without random numbers, except that lifeFit() sets the birth year or job of the person it is given.

// Youngest age for the state house and state senate (Nebraska's one chamber is in the first place).
const LEGAGE={AL:[21,25],AK:[21,25],AZ:[25,25],AR:[21,25],CA:[18,18],CO:[25,25],CT:[18,18],DE:[24,27],FL:[21,21],GA:[21,25],HI:[18,18],ID:[21,21],IL:[21,21],IN:[21,25],IA:[21,25],KS:[18,18],KY:[24,30],LA:[18,18],ME:[21,25],MD:[21,25],MA:[18,18],MI:[21,21],MN:[21,21],MS:[21,25],MO:[24,30],MT:[18,18],NE:[21,21],NV:[21,21],NH:[18,30],NJ:[21,30],NM:[21,25],NY:[18,18],NC:[18,25],ND:[18,18],OH:[18,18],OK:[21,25],OR:[21,21],PA:[21,25],RI:[18,18],SC:[21,25],SD:[21,21],TN:[21,30],TX:[21,26],UT:[25,25],VT:[18,18],VA:[21,21],WA:[18,18],WV:[18,25],WI:[18,18],WY:[21,25]};
// How old somebody must be on taking a first seat in a chamber. The game's own floor (21 and 25, MINAGE) still holds where a state asks for less.
const lifeMin=(ch,st=G.home)=>{if(ch==="GOV")return GOVAGE[st]||30;const k=MDCH[ch]||({PRES:"pres"})[ch]||"seat",L=(ch==="SH"||ch==="SS")&&LEGAGE[st];return Math.max(MINAGE[k],L?L[ch==="SS"?1:0]:0)};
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
// Make a new person's age, first win and job agree. Older by up to four years when that is enough; otherwise somebody young keeps the age and gets a job that fits it.
// The birth year only ever moves back, so nobody drops below an age a chamber or an office asks for.
function lifeFit(m,young){const j=m&&!m.P&&LFJ[m.job];if(!j||!Number.isInteger(m.birthYear))return m;const win=careerYear()-Math.floor(m.yrs||0)-m.birthYear,need=(m.job==="retired general"?j[2]:j[0]+LIFEYRS),gap=need-win;if(gap<=0)return m;
 if(young&&gap>4){const L=LFYOUNG.filter(k=>LFJ[k][0]+LIFEYRS<=win);m.job=hs(m.id,166)<.4&&L.length?L[Math.floor(hs(m.id,167)*L.length)]:hs(m.id,165)<.5?"community organizer":"district aide";return m}
 m.birthYear-=gap;if(m.rising&&ageOf(m)>=35)delete m.rising;return m}
