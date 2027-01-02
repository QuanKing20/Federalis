"use strict";
// State election calendars (docs/research/state-calendars.md): how long legislators and governors serve in each state, and in which years their seats are up.
// New games use these schedules (`G.cal`); older saves keep the original calendar so a career in progress never has its election moved.
// Patterns: "e" every even year (all seats), "m" all seats in midterm years (year % 4 == 2), "p" all seats in presidential years (year % 4 == 0),
// "s" staggered: half the seats each even year, in two classes fixed for each seat,
// "o" every odd year (New Jersey and Virginia lower houses), "o3" odd years with year % 4 == 3 (2027, 2031: the Louisiana and Mississippi legislatures,
// the New Jersey and Virginia senates, and the Kentucky, Louisiana and Mississippi governors), "o1" odd years with year % 4 == 1 (2029, 2033: the New Jersey and Virginia governors).
const CAL_LOW4={AL:"m",MD:"m",LA:"o3",MS:"o3",ND:"s"},               // lower houses with four-year terms (Ballotpedia: AL, LA, MD, MS, ND)
 CAL_LOWODD=["NJ","VA"],                                              // two-year lower houses elected in odd-numbered years
 CAL_UP2="AZ CT GA ID ME MA NH NY NC RI VT SD".split(" "),            // senates with two-year terms (South Dakota: the whole Legislature serves two years)
 CAL_UPALL={AL:"m",MD:"m",MI:"m",LA:"o3",MS:"o3",VA:"o3",NJ:"o3",SC:"p",KS:"p",NM:"p",MN:"t0",NJ:"t1"}, // senates elected all at once: South Carolina, Kansas and New Mexico in presidential years; Minnesota ("t0": years ending in 0, 2 and 6) and New Jersey ("t1": years ending in 1, 3 and 7), where the term before new district maps lasts two years (Minn. Const. art. IV s. 4; N.J. Const. art. IV s. II para. 2)
 CAL_LEG={SC:[2,"e"],SD:[4,"s"]},                                    // careers created before the SC/SD correction (G.cal === 1) keep the schedule they were given
 CAL_LEG2={KS:[4,"s"],NM:[4,"s"],MN:[4,"s"],NJ:[4,"o3"]},            // careers created before 2026-12-28 (G.cal below 3) keep these
 CAL_GP="DE IN MO MT NH NC ND UT VT WA WV".split(" "),                // governors elected in presidential years
 CAL_GODD={KY:"o3",LA:"o3",MS:"o3",NJ:"o1",VA:"o1"},                  // governors elected in odd-numbered years
 CAL_GOV2=["NH","VT"],                                                 // two-year governors
 CAL_ODD=["KY","LA","MS","NJ","VA"];                                   // states that hold some state elections in odd-numbered years
const calOn=()=>!!(G&&G.cal);
// Candidate filing and primary calendar (docs/research/filing-calendar.md). Source: FEC, "2026 Congressional Primary Dates and Candidate Filing Deadlines for Ballot Access" (data as of 18 May 2026;
// raw table in docs/research/data/). Each state: filing deadline for the primary, primary date; "*" means the deadline falls in the year before the election. The 2026 pattern is applied to every cycle and
// every office (state offices can differ: a listed simplification). Elections in odd-numbered years (state offices only: KY, LA, MS, NJ, VA) keep the plain calendar: filing closes with the first quarter and the primary falls in the second. Alabama, Louisiana and Virginia use one date of a split or office-specific schedule (see the note). New games only (G.cal): older saves keep March and June.
const FILEC=Object.fromEntries("AL:1/23,5/19 AK:6/1,8/18 AZ:3/23,7/21 AR:11/11*,3/3 CA:3/6,6/2 CO:3/18,6/30 CT:6/9,8/11 DE:7/14,9/15 FL:4/24,8/18 GA:3/6,5/19 HI:6/2,8/8 ID:2/27,5/19 IL:11/3*,3/17 IN:2/6,5/5 IA:3/13,6/2 KS:6/1,8/4 KY:1/9,5/19 LA:1/14,5/16 ME:3/16,6/9 MD:2/24,6/23 MA:6/2,9/1 MI:4/21,8/4 MN:6/2,8/11 MS:12/26*,3/10 MO:3/31,8/4 MT:3/4,6/2 NE:2/17,5/12 NV:3/13,6/9 NH:6/12,9/8 NJ:3/23,6/2 NM:2/3,6/2 NY:4/6,6/23 NC:12/19*,3/3 ND:4/6,6/9 OH:2/4,5/5 OK:4/3,6/16 OR:3/3,5/19 PA:3/10,5/19 RI:6/24,9/9 SC:3/30,6/9 SD:3/31,6/2 TN:3/10,8/6 TX:12/8*,3/3 UT:3/13,6/23 VT:5/28,8/11 VA:5/26,8/4 WA:5/8,8/4 WV:1/31,5/12 WI:6/1,8/11 WY:5/29,8/18".split(" ").map(x=>{const[a,b]=x.split(":");return[a,b.split(",")]}));
const MONN=["January","February","March","April","May","June","July","August","September","October","November","December"],qOfM=m=>m<=3?0:m<=6?1:2;
// Dates worked out from the statute for each year (docs/research/ballot-access-50-states.md, opened 2026-12-28). Ohio: the primary is the first Tuesday after the first Monday in May, and in presidential-primary years all primaries are the third Tuesday after the first Monday in March (ORC 3501.01(E)); filing closes at 4 p.m. on the 90th day before it (ORC 3513.05). The other states have their own rules below; FILEC is the FEC table for 2026, used for a year a rule leaves out and for older careers.
const DAYMS=864e5,firstMon=(y,m)=>{let d=new Date(Date.UTC(y,m,1));while(d.getUTCDay()!==1)d=new Date(d.getTime()+DAYMS);return d};
const nthDow=(y,m,dow,n)=>{let d=new Date(Date.UTC(y,m,1));while(d.getUTCDay()!==dow)d=new Date(d.getTime()+DAYMS);return new Date(d.getTime()+(n-1)*7*DAYMS)};
// Texas: the general primary is the first Tuesday in March of every even year (Election Code 41.007(a)); the filing deadline is 6 p.m. on the second Monday in December of the odd year before it (172.023(a)). Read on texas.public.law, "verified May 26, 2025", opened 2026-12-28; the official statutes site would not load.
function filTX(yr){if(yr==null||yr%2!==0)return null;const pri=nthDow(yr,2,2,1),fil=nthDow(yr-1,11,1,2);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:true,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// California: the statewide direct primary is the first Tuesday after the first Monday in March in years divisible by four and in June in the other even years (Elections Code 1001(b); the months are read there, the weekday rule agrees with the Secretary of State's dates for 2026 and 2028 only); nomination papers are due at 5 p.m. on the 88th day before it (Elections Code 8020(b)). Read on california.public.law, verified 2026-12-21; the Secretary of State's page (opened 2026-12-28) gives March 7, 2028.
function filCA(yr){if(yr==null||yr%2!==0)return null;const pri=new Date(firstMon(yr,yr%4===0?2:5).getTime()+DAYMS),fil=new Date(pri.getTime()-88*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:fil.getUTCFullYear()<yr,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// Florida: the primary is the Tuesday 11 weeks before the general election (s. 100.061); qualifying closes at noon on the 116th day before it for federal offices and the 67th day for state offices (s. 99.061(1)), except in a year when the Legislature apportions the state. Read on leg.state.fl.us (2026 Statutes), opened 2026-12-28. The game's quarter is the same for both (April and June both fall before an August primary), so only the date shown depends on the office (`k`); without one, the federal date is shown.
function filFL(yr,k){if(yr==null||yr%2!==0)return null;const gen=new Date(nthDow(yr,10,1,1).getTime()+DAYMS),pri=new Date(gen.getTime()-77*DAYMS),fed=!k||k==="ush"||k==="uss",fil=new Date(pri.getTime()-(fed?116:67)*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:fil.getUTCFullYear()<yr,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// New York: the state and federal primary is the fourth Tuesday in June (Election Law 8-100(1)(a)); designating petitions close on the twelfth Thursday before it (6-158(1)), which for 2026 only is the twelfth Monday (6-158(1-a), repealed at the end of 2026, so the 2026 date is April 6). Read on nysenate.gov, opened 2026-12-28. Not modeled: the presidential-delegate primary.
function filNY(yr){if(yr==null||yr%2!==0)return null;const pri=nthDow(yr,5,2,4),fil=new Date(pri.getTime()-(yr===2026?78:82)*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:fil.getUTCFullYear()<yr,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// North Carolina: the primary is the Tuesday next after the first Monday in March (G.S. 163-1(b); subsection (d) lets the legislature move the legislative primaries in a given year); filing closes at noon on the third Friday in December before it (163-106.2). Read on ncleg.gov, opened 2026-12-28.
function filNC(yr){if(yr==null||yr%2!==0)return null;const pri=new Date(firstMon(yr,2).getTime()+DAYMS),fil=nthDow(yr-1,11,5,3);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:true,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// Michigan: the primary is the Tuesday after the first Monday in August (MCL 168.534); petitions close at 4 p.m. on the fifteenth Tuesday before it (168.133 for U.S. House, 168.163 for the legislature; the governor's and U.S. Senate sections were not opened, the 2026 FEC date agrees). Read on legislature.mi.gov, opened 2026-12-28.
function filMI(yr){if(yr==null||yr%2!==0)return null;const pri=new Date(firstMon(yr,7).getTime()+DAYMS),fil=new Date(pri.getTime()-105*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:false,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// Pennsylvania: the primary is the third Tuesday of May, and the fourth Tuesday of April in a presidential year (25 P.S. 2753(a)); nomination petitions are filed on or before the tenth Tuesday before it (2873(d)). Read on codes.findlaw.com, "current as of January 1, 2026", opened 2026-12-28 (the legislature's own pages would not load). Pennsylvania does not hold a separate presidential primary.
function filPA(yr){if(yr==null||yr%2!==0)return null;const pri=yr%4===0?nthDow(yr,3,2,4):nthDow(yr,4,2,3),fil=new Date(pri.getTime()-70*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:false,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// Illinois: the general primary is the third Tuesday in March (10 ILCS 5/2A-1.1(a)); established-party petitions are due 134 days before it (5/7-12). Read in the State Board of Elections' 2026 Candidate's Guide (a county clerk's copy), opened 2026-12-28; ilga.gov refused.
function filIL(yr){if(yr==null||yr%2!==0)return null;const pri=nthDow(yr,2,2,3),fil=new Date(pri.getTime()-134*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:true,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// Georgia: the party primary is the Tuesday of the 24th week before the November general election (O.C.G.A. 21-2-150); qualifying runs from 9 a.m. on the Monday of the 11th week before the primary to noon on the Friday after it (21-2-153(c)(1)(A)). Read on codes.findlaw.com, "current as of March 28, 2024", opened 2026-12-28 (sos.ga.gov and Justia refused). The presidential preference primary is held apart and is not modeled.
function filGA(yr){if(yr==null||yr%2!==0)return null;const gen=new Date(nthDow(yr,10,1,1).getTime()+DAYMS),pri=new Date(gen.getTime()-168*DAYMS),fil=new Date(pri.getTime()-74*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:false,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// Ten more states, each rule read on 2026-12-28 and equal to the FEC 2026 dates (sources and links in docs/research/ballot-access-50-states.md, fourth batch). Each entry gives [primary, last filing day].
const dayAdd=(d,n)=>new Date(d.getTime()+n*DAYMS),lastDow=(y,m,dow)=>{let d=new Date(Date.UTC(y,m+1,0));while(d.getUTCDay()!==dow)d=dayAdd(d,-1);return d};
const FILDATES={
 // Washington: first Tuesday in August (RCW 29A.04.311); filing runs from the first Monday in May to the following Friday (29A.24.050).
 WA:y=>[nthDow(y,7,2,1),dayAdd(firstMon(y,4),4)],
 // Arizona: second to last Tuesday in July (A.R.S. 16-201); nomination papers no later than 120 days before it (16-311(A)).
 AZ:y=>{const p=dayAdd(lastDow(y,6,2),-7);return[p,dayAdd(p,-120)]},
 // Tennessee: the regular August election, the first Thursday in August (T.C.A. 2-1-104, 2-13-202); petitions by noon on the second Tuesday in March (2-5-101(a)(2)).
 TN:y=>[nthDow(y,7,4,1),nthDow(y,2,2,2)],
 // Indiana: first Tuesday after the first Monday in May (IC 3-10-1-3); declarations by noon, 88 days before it (IC 3-8-2-4).
 IN:y=>{const p=dayAdd(firstMon(y,4),1);return[p,dayAdd(p,-88)]},
 // Missouri: first Tuesday after the first Monday in August (RSMo 115.121); declarations by 5 p.m. on the last Tuesday in March (115.349).
 MO:y=>[dayAdd(firstMon(y,7),1),lastDow(y,2,2)],
 // Maryland: fourth Tuesday in June, or in April of a presidential year (Election Law 8-201); filing closes on the last Tuesday in February in a governor's year, otherwise the 95th day before the primary (5-303(a)).
 MD:y=>{if(y%4!==0)return[nthDow(y,5,2,4),lastDow(y,1,2)];const p=nthDow(y,3,2,4);return[p,dayAdd(p,-95)]},
 // Wisconsin: second Tuesday in August (Wis. Stat. 5.02(12s)); nomination papers by 5 p.m. on June 1 (8.15(1)), or the next business day when June 1 falls on a weekend (990.001(4)).
 WI:y=>{const f=new Date(Date.UTC(y,5,1)),w=f.getUTCDay();return[nthDow(y,7,2,2),dayAdd(f,w===6?2:w===0?1:0)]},
 // Colorado: last Tuesday in June (C.R.S. 1-4-101(1)); petitions by the third Tuesday in March or the 75th day after the first business day in January, whichever is later (1-4-801(5)(a)). When January 1 is a Sunday the holiday is kept on Monday; a deadline on a weekend moves to the next business day (1-1-106(4)).
 CO:y=>{const w=new Date(Date.UTC(y,0,1)).getUTCDay(),a=nthDow(y,2,2,3),b0=dayAdd(new Date(Date.UTC(y,0,w===5?4:w===6||w===0?3:2)),75),b=dayAdd(b0,b0.getUTCDay()===6?2:b0.getUTCDay()===0?1:0);return[lastDow(y,5,2),a>b?a:b]},
 // Minnesota: second Tuesday in August (Minn. Stat. 204D.03 subd. 1); affidavits no later than 70 days before it (204B.09 subd. 1).
 MN:y=>{const p=nthDow(y,7,2,2);return[p,dayAdd(p,-70)]},
 // Massachusetts: papers by the last Tuesday in May for the legislature and the first Tuesday in June for statewide and federal offices (G.L. c. 53, s. 48). The primary is the seventh Tuesday before the general election, but the state secretary moves it when a religious holiday is near (s. 28; September 1 in 2026), so only the month is shown for later years.
 MA:(y,k)=>[y===2026?new Date(Date.UTC(y,8,1)):dayAdd(nthDow(y,10,1,1),1-49),k==="seat"||k==="ss"?lastDow(y,4,2):nthDow(y,5,2,1),y!==2026]};
// Fifth batch, read the same day (same note). Moves a day off a weekend, and off Presidents' Day where `hol` is set.
const offWk=(d,hol)=>{const pd=nthDow(d.getUTCFullYear(),1,1,3).getTime();while(d.getUTCDay()%6===0||hol&&d.getTime()===pd)d=dayAdd(d,1);return d},
 bizJan=(y,n)=>{let d=new Date(Date.UTC(y,0,new Date(Date.UTC(y,0,1)).getUTCDay()===0?3:2));for(;;){d=offWk(d);if(!--n)return d;d=dayAdd(d,1)}},
 // Is the player asking about the office they already hold? Oregon and Nebraska close filing earlier for incumbents.
 filInc=k=>!!(G&&G.me&&G.off>=0&&(!k||k===balKey(G.off===1?"gov":"seat"))),
 bef=(p,n)=>[p,dayAdd(p,-n)],tueAfterMon=(y,m,n)=>dayAdd(nthDow(y,m,1,n),1);
Object.assign(FILDATES,{
 // Alabama: the Tuesday in May before Memorial Day, and the first Tuesday in March of a presidential year (Ala. Code 17-13-3); declarations 116 days before (17-13-5(a)).
 AL:y=>bef(y%4===0?nthDow(y,2,2,1):dayAdd(lastDow(y,4,1),-6),116),
 // Alaska: third Tuesday in August (AS 15.25.020); June 1, or June 2 when it is a Sunday (15.25.040(a),(b)).
 AK:y=>{const f=new Date(Date.UTC(y,5,1));return[nthDow(y,7,2,3),f.getUTCDay()===0?dayAdd(f,1):f]},
 // Arkansas: first Tuesday after the first Monday in March in every even year since Act 405 of 2025 (A.C.A. 7-7-203); party filing closes at noon on the eighth day after the first Monday in November before it.
 AR:y=>[tueAfterMon(y,2,1),dayAdd(nthDow(y-1,10,1,1),8)],
 // Connecticut: second Tuesday in August (C.G.S. 9-423); primary petitions by the 63rd day before it (9-400).
 CT:y=>bef(nthDow(y,7,2,2),63),
 // Delaware: second Tuesday after the first Monday in September; notice of candidacy by noon on the second Tuesday in July (15 Del. C. 3101).
 DE:y=>[dayAdd(tueAfterMon(y,8,1),7),nthDow(y,6,2,2)],
 // Hawaii: second Saturday in August (HRS 12-2); first Tuesday in June (12-6).
 HI:y=>[nthDow(y,7,6,2),nthDow(y,5,2,1)],
 // Idaho: third Tuesday in May (I.C. 34-601); federal, state and legislative candidates by the twelfth Friday before it (34-704(2)).
 ID:y=>bef(nthDow(y,4,2,3),81),
 // Iowa: first Tuesday after the first Monday in June (Iowa Code 43.7); 81st day before it (43.11(2)).
 IA:y=>bef(tueAfterMon(y,5,1),81),
 // Kansas: first Tuesday in August (K.S.A. 25-203); noon on June 1, moved off a weekend (25-205).
 KS:y=>[nthDow(y,7,2,1),offWk(new Date(Date.UTC(y,5,1)))],
 // Kentucky: first Tuesday after the third Monday in May (KRS 118.025(3)); first Friday after the first Monday in January (118.165).
 KY:y=>[tueAfterMon(y,4,3),dayAdd(nthDow(y,0,1,1),4)],
 // Louisiana party primary: last Saturday in March of a presidential year, otherwise the third Saturday in April, moved a week when it meets Easter or Passover (R.S. 18:402); filing closes on the Friday after the third Wednesday in December, or the second Wednesday in January (18:467, 468). 2026 had its own dates. Only 2028 was checked against the religious holidays, so later primaries show the month.
 LA:y=>y===2026?null:y%4===0?[lastDow(y,2,6),dayAdd(nthDow(y-1,11,3,3),2),y!==2028]:[nthDow(y,3,6,3),dayAdd(nthDow(y,0,3,2),2),true],
 // Maine: second Tuesday in June (21-A M.R.S. 339); March 15 (335(8)), moved off a weekend as in 2026.
 ME:y=>[nthDow(y,5,2,2),offWk(new Date(Date.UTC(y,2,15)))],
 // Mississippi: second Tuesday in March for Congress, in a presidential year with the presidential preference primary (Miss. Code 23-15-1031 as amended by H.B. 293 of 2025, 23-15-1081); fees and papers by 5 p.m. on the 75th day before it, or the next business day (23-15-299(3)(a)). State offices are elected in odd years.
 MS:y=>{const p=nthDow(y,2,2,2);let f=dayAdd(p,-75);while(f.getUTCDay()%6===0||f.getUTCDate()===25)f=dayAdd(f,1);return[p,f]},
 // Montana: first Tuesday after the first Monday in June (MCA 13-1-107); 90 days before it (13-10-201(7)).
 MT:y=>bef(tueAfterMon(y,5,1),90),
 // Nebraska: first Tuesday after the second Monday in May (Neb. Rev. Stat. 32-401); anyone who holds an elective office by February 15, everyone else by March 1 (32-606), moved off a weekend or Presidents' Day as in 2026.
 NE:y=>[tueAfterMon(y,4,2),offWk(G&&G.off<0?new Date(Date.UTC(y,2,1)):new Date(Date.UTC(y,1,15)),true)],
 // Nevada: second Tuesday in June (NRS 293.175); second Friday after the first Monday in March (293.177(1)(b)).
 NV:y=>[nthDow(y,5,2,2),dayAdd(nthDow(y,2,1,1),11)],
 // New Hampshire: second Tuesday in September (RSA 653:8); Friday of the week after the first Wednesday in June (655:14).
 NH:y=>[nthDow(y,8,2,2),dayAdd(nthDow(y,5,3,1),9)],
 // New Jersey: Tuesday after the first Monday in June (N.J.S.A. 19:2-1); 71st day before it (19:23-14).
 NJ:y=>bef(tueAfterMon(y,5,1),71),
 // New Mexico: first Tuesday after the first Monday in June (NMSA 1-8-11); first Tuesday in February for statewide and U.S. House candidates, second Tuesday in March for the legislature (1-8-26).
 NM:(y,k)=>[tueAfterMon(y,5,1),k==="seat"||k==="ss"?nthDow(y,2,2,2):nthDow(y,1,2,1)],
 // North Dakota: second Tuesday in June (N.D.C.C. 16.1-11-01); 64th day before it (16.1-11-06).
 ND:y=>bef(nthDow(y,5,2,2),64),
 // Oklahoma: third Tuesday in June (26 O.S. 1-102); Friday after the first Wednesday in April (5-110).
 OK:y=>[nthDow(y,5,2,3),dayAdd(nthDow(y,3,3,1),2)],
 // Oregon: third Tuesday in May (ORS 254.056(2)); 70th day before it (249.037), and a week earlier for an elected incumbent seeking the same office (Secretary of State, March 3, 2026).
 OR:(y,k)=>bef(nthDow(y,4,2,3),filInc(k)?77:70),
 // Rhode Island: eighth Tuesday before the general election, or the Wednesday when that is the day after Labor Day (R.I.G.L. 17-15-1); the last Monday, Tuesday and Wednesday in a row in June (17-14-1).
 RI:y=>{const p=dayAdd(tueAfterMon(y,10,1),-56),lab=nthDow(y,8,1,1),w=lastDow(y,5,3);return[p.getTime()===lab.getTime()+DAYMS?dayAdd(p,1):p,w]},
 // South Carolina: second Tuesday in June (S.C. Code 7-13-40); from 2027, noon on March 25, moved off a weekend (7-11-15). 2026 closed on March 30.
 SC:y=>[nthDow(y,5,2,2),offWk(new Date(Date.UTC(y,2,y<2027?30:25)))],
 // South Dakota: first Tuesday after the first Monday in June (SDCL 12-2-1); third Tuesday in March since a 2026 law (12-6-4). 2026 closed on March 31.
 SD:y=>y===2026?null:[tueAfterMon(y,5,1),nthDow(y,2,2,3)],
 // Utah: fourth Tuesday in June (Utah Code 20A-1-201.5); fifth business day in January (20A-9-201.5). 2026 had its own window for U.S. House.
 UT:y=>y===2026?null:[nthDow(y,5,2,4),bizJan(y,5)],
 // Vermont: second Tuesday in August (17 V.S.A. 2351); fourth Thursday after the first Monday in May (2356).
 VT:y=>[nthDow(y,7,2,2),dayAdd(nthDow(y,4,1,1),24)],
 // Virginia: third Tuesday in June (Va. Code 24.2-515); 75th day before it (24.2-522). 2026 was held on August 4.
 VA:y=>y===2026?null:bef(nthDow(y,5,2,3),75),
 // West Virginia: second Tuesday in May (W. Va. Code 3-5-1); last Saturday in January (3-5-7).
 WV:y=>[nthDow(y,4,2,2),lastDow(y,0,6)],
 // Wyoming: first Tuesday after the third Monday in August (W.S. 22-2-104(b)); 81 days before it (22-5-209).
 WY:y=>bef(tueAfterMon(y,7,3),81)});
function filDates(st,yr,k){const r=FILDATES[st](yr,k);if(!r)return null;const[p,f,about]=r;return{fm:f.getUTCMonth()+1,fd:f.getUTCDate(),prior:f.getUTCFullYear()<yr,pm:p.getUTCMonth()+1,pd:p.getUTCDate(),exact:true,priAbout:!!about}}
// The office a filing date is asked for: Florida and Massachusetts set different days for different offices, so every screen that names a day passes the office. "seat" means the office the player holds; a presidential run uses the state's federal date.
const filKey=k=>{const b=k?balKey(k):k;return b==="pres"||b==="none"?undefined:b};
function filRule(st,yr,k){if(FILDATES[st])return yr==null||yr%2!==0?null:filDates(st,yr,k);if(st==="PA")return filPA(yr);if(st==="IL")return filIL(yr);if(st==="GA")return filGA(yr);if(st==="MI")return filMI(yr);if(st==="NC")return filNC(yr);if(st==="NY")return filNY(yr);if(st==="FL")return filFL(yr,k);if(st==="TX")return filTX(yr);if(st==="CA")return filCA(yr);if(st!=="OH"||yr==null||yr%2!==0)return null;const pres=yr%4===0,pri=new Date(firstMon(yr,pres?2:4).getTime()+(pres?15:1)*DAYMS),fil=new Date(pri.getTime()-90*DAYMS);return{fm:fil.getUTCMonth()+1,fd:fil.getUTCDate(),prior:fil.getUTCFullYear()<yr,pm:pri.getUTCMonth()+1,pd:pri.getUTCDate(),exact:true}}
// the exact-date rule for one state, or null where the game only knows the 2026 pattern
function filRaw(st,yr,k){const o=filRule(st,yr,k);if(o)return o;const e=FILEC[st];if(!e)return null;const pr=e[0].endsWith("*"),f=e[0].replace("*","").split("/").map(Number),p=e[1].split("/").map(Number);return{fm:f[0],fd:f[1],prior:pr,pm:p[0],pd:p[1],exact:yr===2026}}
// The primary is decided when the game enters its quarter (0 = first quarter of the election year). March primaries fall in the first quarter, July to September in the third.
function priQ(st,yr){if(!calOn()||yr%2!==0&&yr!=null)return 1;const r=filRaw(st,yr);return r?qOfM(r.pm):1}
// The quarter (0 = first of the election year) in which a contest's primary is decided. A presidential nomination is national: it runs state by state from January and is settled by the last primaries in early June, so it is decided in the second quarter wherever the player lives (docs/research/presidential-primary-calendar.md); every other primary follows the home state's own calendar.
function priQc(C){return C&&C.k==="pres"?1:priQ(G.home,C&&C.yr)}
// The last quarter, relative to the election year (-1 = the fourth quarter of the year before), in which a candidate can still file. The game works in quarters, so a deadline that falls in the primary's own quarter closes with the quarter before it.
function filQ(st,yr){if(!calOn()||yr!=null&&yr%2!==0)return 0;const r=filRaw(st,yr);if(!r)return 0;return Math.min(r.prior?-1:qOfM(r.fm),priQ(st,yr)-1)}
function filTxt(st,yr,k){const r=filRaw(st,yr,k);if(!calOn()||!r||yr%2!==0)return"the end of March "+yr;const q=filQ(st,yr);if(q===(r.prior?-1:qOfM(r.fm)))return r.exact?MONN[r.fm-1]+" "+r.fd+", "+(yr-(r.prior?1:0)):"around "+MONN[r.fm-1]+" "+(yr-(r.prior?1:0));
 // The game moves in quarters, so a deadline inside the primary's own quarter (Virginia, New York) has to be met a quarter early: name the law's day and the day to act by. Once filing has closed, only the law's day.
 const by="the end of "+["March","June","September"][q];if(!r.exact)return by+" "+yr;const law=MONN[r.fm-1]+" "+r.fd+", "+yr;return st===G.home&&G.n&&G.n.q-(yr-2027)*4>q?law:law+", so file by "+by}
// One sentence for a player who finds filing already closed because a presidential-year primary comes early (Alabama, California, Louisiana, Ohio); empty anywhere else.
function filWhy(st,yr){if(!calOn()||yr%4!==0)return"";const r=filRaw(st,yr),m=filRaw(st,yr-2);if(!r||!m||!r.prior||m.prior)return"";return` ${sn(st)} holds its primary in ${MONN[r.pm-1]} in presidential election years, so filing closed on ${filTxt(st,yr)}.`}
function priTxt(st,yr){const r=filRaw(st,yr);return calOn()&&r&&yr%2===0?(r.exact&&!r.priAbout?MONN[r.pm-1]+" "+r.pd+", "+yr:"around "+MONN[r.pm-1]+" "+yr):"Q2 "+yr}

// G.cal 1 was written by games created before the South Carolina and South Dakota correction; changing their schedule mid-career would move an election a player already planned around, so they keep it.
const calLegacy=()=>!!(G&&G.cal===1);
function calOf(st){const lo=CAL_LOW4[st]?[4,CAL_LOW4[st]]:CAL_LOWODD.includes(st)?[2,"o"]:[2,"e"],up=calLegacy()&&CAL_LEG[st]?CAL_LEG[st]:G&&G.cal<3&&CAL_LEG2[st]?CAL_LEG2[st]:CAL_UP2.includes(st)?[2,"e"]:CAL_UPALL[st]?[4,CAL_UPALL[st]]:[4,"s"],gv=CAL_GOV2.includes(st)?[2,"e"]:[4,CAL_GODD[st]||(CAL_GP.includes(st)?"p":"m")];return{lo,up,gv,odd:CAL_ODD.includes(st)}}
// the class (0 or 1) of a seat in a staggered chamber: fixed by the member's id and the state
// Untagged careers keep the class already implied by the current seat holder.
// Once that NPC seat changes hands, retain its class instead of recalculating from the new identity.
const calCls=(m,st)=>m&&(m.calClass===0||m.calClass===1)?m.calClass:(((m&&m.id)|0)+(st||G.home).charCodeAt(1))&1;
function calSeatClass(m,ch){if(!calOn()||(ch!=="SH"&&ch!=="SS"))return undefined;const c=calOf(G.home);return (ch==="SH"?c.lo:c.up)[1]==="s"?calCls(m,G.home):undefined}
// Transfer the calendar identity of the seat, not of its incoming occupant.
function retainSeatClass(target,source,ch){const sc=calSeatClass(source,ch);if(sc===undefined)delete target.calClass;else target.calClass=sc;return target}
const calPat=(p,yr,cls)=>p=="e"?yr%2==0:p=="m"?yr%4==2:p=="p"?yr%4==0:p=="o"?yr%2!=0:p=="o3"?yr%4==3:p=="o1"?yr%4==1:p=="t0"?[0,2,6].includes(yr%10):p=="t1"?[1,3,7].includes(yr%10):yr%2!=0?false:(cls==0?yr%4==0:yr%4==2);
// does this state hold any state-level election in the odd-numbered year yr? (federal races are never held in odd years)
const calOdd=(st,yr)=>{if(!calOn()||yr%2==0)return false;const c=calOf(st);return calPat(c.lo[1],yr,0)||calPat(c.up[1],yr,0)||calPat(c.gv[1],yr,0)};
// is this member's seat on the ballot in yr? (legacy calendar: House every even year, Senate in presidential years)
function seatUpC(st,ch,yr,m){if(!calOn())return ch=="SS"?yr%4==0:true;const c=calOf(st),p=ch=="SS"?c.up[1]:c.lo[1];const actual=m===G.me&&ch==="SS"&&G.off===3?(G.sen.find(x=>x.P)||m):m;return calPat(p,yr,calCls(actual,st))}
// does the chamber hold any election in yr?
function chUpC(st,ch,yr){if(!calOn())return ch=="SS"?yr%4==0:true;const c=calOf(st),p=ch=="SS"?c.up[1]:c.lo[1];return p=="s"?yr%2==0:calPat(p,yr,0)}
// the regular schedule for governor, and the same plus an early election for the rest of a vacant term (G.gvx, set by gvVacant in campaign.js; home state only)
function govRegC(st,yr){if(!calOn())return yr%4==2;return calPat(calOf(st).gv[1],yr,0)}
const govRest=(st,yr)=>!!(typeof G!=="undefined"&&G&&G.gvx&&G.gvx.st==st&&G.gvx.yr==yr);
function govUpC(st,yr){return govRegC(st,yr)||govRest(st,yr)}
const calTerm=(st,k)=>{if(!calOn())return null;if(k=="gov"&&G.gvx&&G.gvx.st==st&&G.gvx.yr>=Y0()){let y=G.gvx.yr+1;while(!govRegC(st,y))y++;return`Rest of the current term, to January ${y+1}`}const c=calOf(st);if(k=="ss"&&(c.up[1]=="t0"&&NEXTY()%10==0||c.up[1]=="t1"&&NEXTY()%10==1))return"Two-year term, until new district maps";const n=k=="seat"?c.lo[0]:k=="ss"?c.up[0]:k=="gov"?c.gv[0]:null;return n?(n==2?"Two":"Four")+"-year term":null};
// how the schedule reads to a player (also used by the handbook and the Elections screen)
function calNote(st){const c=calOf(st),w={e:"every even-numbered year",m:"in midterm years (2030, 2034, …)",p:"in presidential years (2028, 2032, …)",s:"in staggered halves, one class each even-numbered year",o:"every odd-numbered year",o3:"in the odd-numbered year before a presidential election (2027, 2031, …)",o1:"in the odd-numbered year after a presidential election (2029, 2033, …)",t0:"all at once in years ending in 0, 2 and 6 (the term won in a year ending in 0 lasts two years, until new district maps)",t1:"all at once in years ending in 1, 3 and 7 (the term won in a year ending in 1 lasts two years, until new district maps)"},y=n=>n+"-year";
 return`${sn(st)}: lower house ${y(c.lo[0])} terms, elected ${w[c.lo[1]]}; senate ${y(c.up[0])} terms, elected ${w[c.up[1]]}; governor ${y(c.gv[0])} terms, elected ${w[c.gv[1]]}.`+(c.odd?" Some of these offices are on the ballot in odd-numbered years, when no federal election is held.":"")}
// the next year (from the coming election) in which an office is on the ballot, or null within 12 years
// raceSeat leaves the player's own seat out, so a sitting U.S. senator is asked about their own class (it said 2030 for a 2028 seat).
// Without a member, a legislative race is about the seat the player would run for, not about the class of the seat they hold now.
function calNext(k,m,minYr){if(!m&&(k=="ss"&&G.off!==3||k=="seat"&&G.off<0))m=calSeatM(k,NEXTY());const y0=Math.max(NEXTY(),minYr||0);for(let y=y0;y<y0+12;y++){if(k=="seat"&&seatUpC(G.home,"SH",y,m||G.me)||k=="ss"&&seatUpC(G.home,"SS",y,m||G.me)||k=="gov"&&govUpC(G.home,y)||k=="ush"&&y%2==0||k=="pres"&&y%4==0||k=="uss"&&(G.off===5?seatUp(5,y):raceSeat("uss",y)))return y}return null}
// the next election after the current one in which this office is on the ballot (used once the current race is over for the player)
function nextBallotYr(k){if(!calOn())return null;const y0=NEXTY()+1;return calNext(k,k=="seat"||k=="ss"?calSeatM(k,y0):null,y0)}
// ---- ballot access (docs/research/state-calendars.md): what a candidate files to appear on the ballot, by state and office
// sig: valid signatures that qualify a candidate; fee: filing fee in thousands of dollars that qualifies instead (or alone when sig is 0);
// v: 1 if the figure was read from a source, 0 if it is a typical value that has not been checked against the statute.
// Fees stated as a share of the office's salary (1 percent of a $174,000 House salary is $1,740) are converted into dollars.
const CAL_BA={
 TX:{seat:{sig:500,fee:.75,v:1},ss:{sig:500,fee:1.25,v:1},ush:{sig:500,fee:3.125,v:1},uss:{sig:5000,fee:5,v:1},gov:{sig:5000,fee:3.75,v:1}},
 NH:{seat:{sig:0,fee:.002,v:0},ss:{sig:0,fee:.01,v:0},ush:{sig:0,fee:.05,v:0},uss:{sig:0,fee:.1,v:0}},
 IA:{seat:{sig:50,fee:0,v:1},ss:{sig:100,fee:0,v:1},ush:{sig:1726,fee:0,v:1},uss:{sig:3500,fee:0,v:1},gov:{sig:3500,fee:0,v:1}},
 // Illinois U.S. House: 0.5 percent of the party's primary voters, 232 to 1,555 by district; 825 is the middle of the 34 figures for 2026
 IL:{seat:{sig:500,fee:0,v:1},ss:{sig:1000,fee:0,v:1},ush:{sig:825,fee:0,v:1},uss:{sig:5000,fee:0,v:1},gov:{sig:5000,fee:0,v:1}},
 TN:{seat:{sig:25,fee:0,v:1},ss:{sig:25,fee:0,v:1},ush:{sig:25,fee:0,v:1},uss:{sig:25,fee:0,v:1},gov:{sig:25,fee:0,v:1}},
 SC:{seat:{sig:0,fee:.208,v:1},ss:{sig:0,fee:.416,v:1},ush:{sig:0,fee:3.48,v:1},uss:{sig:0,fee:10.44,v:1},gov:{sig:0,fee:4.24312,v:1}},
 AL:{seat:{sig:0,fee:1.33318,v:1},ss:{sig:0,fee:1.33318,v:1},ush:{sig:0,fee:3.48,v:1},uss:{sig:0,fee:3.48,v:1},gov:{sig:0,fee:2.6956,v:1}},
 // Arizona's rule is law (signatures only, a share of the party's members and unaffiliated voters); the voter counts are the state's of October 2026 as printed by a news report, not those of January 2 that the law uses, and districts are averages, so the figures are rounded estimates
 AZ:{seat:{sig:460,sigR:510,fee:0,v:0},ss:{sig:460,sigR:510,fee:0,v:0},ush:{sig:1500,sigR:1700,fee:0,v:0},uss:{sig:6900,sigR:7600,fee:0,v:0},gov:{sig:6900,sigR:7600,fee:0,v:0}},
 // Arkansas parties set their own fees; these come from one news report, and the Democratic state senate fee from that party's page for 2024, so they stay estimates
 AR:{seat:{sig:0,fee:.7,feeR:3,v:0},ss:{sig:0,fee:2.5,feeR:7.5,v:0},ush:{sig:0,fee:1.75,feeR:30,v:0},uss:{sig:0,fee:5.2,feeR:40,v:0},gov:{sig:0,fee:5,feeR:40,v:0}},
 WA:{seat:{sig:0,fee:.725,v:1},ss:{sig:0,fee:.725,v:1},ush:{sig:0,fee:1.74,v:1},uss:{sig:0,fee:1.74,v:1},gov:{sig:0,fee:2.343,v:1}},
 NE:{seat:{sig:0,fee:.12,v:1},ss:{sig:0,fee:.12,v:1},ush:{sig:0,fee:1.74,v:1},uss:{sig:0,fee:1.74,v:1},gov:{sig:0,fee:1.05,v:1}},
 OK:{seat:{sig:0,fee:.5,v:1},ss:{sig:0,fee:.75,v:1},ush:{sig:0,fee:1,v:1},uss:{sig:0,fee:2,v:1},gov:{sig:0,fee:2,v:1}},
 LA:{seat:{sig:0,fee:.6,v:1},ss:{sig:0,fee:.6,v:1},ush:{sig:0,fee:1.5,v:1},uss:{sig:0,fee:3.5,v:1},gov:{sig:0,fee:2.5,v:1}},
 WI:{seat:{sig:200,fee:0,v:1},ss:{sig:400,fee:0,v:1},ush:{sig:1000,fee:0,v:1},uss:{sig:2000,fee:0,v:1},gov:{sig:2000,fee:0,v:1}},
 CT:{seat:{sig:230,fee:0,v:1},ss:{sig:975,fee:0,v:1},ush:{sig:2800,fee:0,v:1},uss:{sig:14000,fee:0,v:1},gov:{sig:14000,fee:0,v:1}},
 NM:{seat:{sig:54,fee:0,v:1},ush:{sig:865,fee:0,v:1},uss:{sig:2430,fee:0,v:1},gov:{sig:2430,fee:0,v:1}},
 SD:{ush:{sig:1700,fee:0,v:1},uss:{sig:1700,fee:0,v:1},gov:{sig:1700,fee:0,v:1}},
 FL:{seat:{sig:0,fee:1.782,v:1},ush:{sig:0,fee:10.44,v:1},uss:{sig:0,fee:10.44,v:1},gov:{sig:0,fee:8.484,v:1}},
 NC:{ush:{sig:0,fee:1.74,v:1},uss:{sig:0,fee:1.74,v:1}},
 KS:{seat:{sig:0,fee:.05,v:1},ss:{sig:0,fee:.075,v:1},ush:{sig:0,fee:1.74,v:1},uss:{sig:0,fee:1.74,v:1},gov:{sig:0,fee:2.17,v:0}},
 MT:{seat:{sig:0,fee:.015,v:1},ss:{sig:0,fee:.015,v:1},ush:{sig:0,fee:1.74,v:1},uss:{sig:0,fee:1.74,v:1}},WV:{ush:{sig:0,fee:1.74,v:1},uss:{sig:0,fee:1.74,v:1}},
 DE:{ush:{sig:0,fee:3.48,v:0},uss:{sig:0,fee:10.44,v:0},gov:{sig:0,fee:7.404,v:0}},
 KY:{seat:{sig:0,fee:.2,v:1},ss:{sig:0,fee:.2,v:1},ush:{sig:0,fee:.5,v:1},uss:{sig:0,fee:.5,v:1},gov:{sig:0,fee:.5,v:1}},
 ID:{seat:{sig:0,fee:.03,v:1},ss:{sig:0,fee:.03,v:1},uss:{sig:0,fee:.5,v:1},gov:{sig:0,fee:.3,v:1},ush:{sig:500,fee:.3,v:0}},CA:{gov:{sig:0,fee:4.919,v:0}},GA:{gov:{sig:0,fee:5.25,v:0}},AK:{uss:{sig:0,fee:.1,v:0}},
 // read from statute or the state election office in the audit of 2026-12-28 (docs/research/ballot-access-50-states.md); where a state asks for a fee and signatures together the game keeps the one that is the real obstacle
 CO:{seat:{sig:1000,fee:0,v:1},ss:{sig:1000,fee:0,v:1},ush:{sig:1500,fee:0,v:1},uss:{sig:12000,fee:0,v:1},gov:{sig:12000,fee:0,v:1}},
 HI:{seat:{sig:0,fee:.25,v:1},ss:{sig:0,fee:.25,v:1},ush:{sig:0,fee:.075,v:1},uss:{sig:0,fee:.075,v:1},gov:{sig:0,fee:.75,v:1}},
 OH:{seat:{sig:50,fee:0,v:1},ss:{sig:50,fee:0,v:1},ush:{sig:50,fee:0,v:1},uss:{sig:1000,fee:0,v:1},gov:{sig:1000,fee:0,v:1}},
 MN:{seat:{sig:500,fee:.1,v:1},ss:{sig:500,fee:.1,v:1},ush:{sig:1000,fee:.3,v:1},uss:{sig:2000,fee:.4,v:1},gov:{sig:2000,fee:.3,v:1}},
 MI:{seat:{sig:0,fee:.1,v:1},ss:{sig:0,fee:.1,v:1},ush:{sig:1000,fee:0,v:1},uss:{sig:15000,fee:0,v:1}},
 MO:{seat:{sig:0,fee:.15,v:1},ss:{sig:0,fee:.3,v:1},ush:{sig:0,fee:.3,v:1},uss:{sig:0,fee:.5,v:1},gov:{sig:0,fee:.5,v:1}},
 ME:{seat:{sig:25,fee:0,v:1},ss:{sig:100,fee:0,v:1},ush:{sig:1000,fee:0,v:1},uss:{sig:2000,fee:0,v:1},gov:{sig:2000,fee:0,v:1}},
 VA:{seat:{sig:125,fee:0,v:1},ss:{sig:250,fee:0,v:1},ush:{sig:1000,fee:0,v:1},uss:{sig:10000,fee:0,v:1},gov:{sig:10000,fee:0,v:1}},
 MA:{seat:{sig:150,fee:0,v:1},ss:{sig:300,fee:0,v:1},ush:{sig:2000,fee:0,v:1},uss:{sig:10000,fee:0,v:1},gov:{sig:10000,fee:0,v:1}},
 OR:{seat:{sig:0,fee:.025,v:1},ss:{sig:0,fee:.025,v:1},ush:{sig:1000,fee:.1,v:1},uss:{sig:1000,fee:.15,v:1},gov:{sig:1000,fee:.1,v:1}},
 NV:{seat:{sig:0,fee:.1,v:1},ss:{sig:0,fee:.1,v:1},ush:{sig:0,fee:.3,v:1},uss:{sig:0,fee:.5,v:1},gov:{sig:0,fee:.3,v:1}},
 // second pass, same day
 IN:{seat:{sig:0,fee:0,v:1},ss:{sig:0,fee:0,v:1},ush:{sig:0,fee:0,v:1},uss:{sig:4500,fee:0,v:1},gov:{sig:4500,fee:0,v:1}},
 MD:{seat:{sig:0,fee:.05,v:1},ss:{sig:0,fee:.05,v:1},ush:{sig:0,fee:.1,v:1},uss:{sig:0,fee:.29,v:1},gov:{sig:0,fee:.29,v:1}},
 // feeR: Mississippi and Arkansas are the states here where the two parties set different fees; sigR: in Arizona the two parties have different numbers of voters who may sign
 MS:{seat:{sig:0,fee:.25,v:1},ss:{sig:0,fee:.25,v:1},ush:{sig:0,fee:.5,feeR:2.5,v:1},uss:{sig:0,fee:1,feeR:5,v:1},gov:{sig:0,fee:1,feeR:5,v:1}},
 NY:{seat:{sig:500,fee:0,v:1},ss:{sig:1000,fee:0,v:1},ush:{sig:1250,fee:0,v:1},uss:{sig:15000,fee:0,v:1},gov:{sig:15000,fee:0,v:1}},
 ND:{ush:{sig:300,fee:0,v:1},uss:{sig:300,fee:0,v:1},gov:{sig:300,fee:0,v:1}},
 PA:{seat:{sig:300,fee:0,v:1},ss:{sig:500,fee:0,v:1},ush:{sig:1000,fee:0,v:1},uss:{sig:2000,fee:0,v:1},gov:{sig:2000,fee:0,v:1}},
 RI:{seat:{sig:50,fee:0,v:1},ss:{sig:100,fee:0,v:1},ush:{sig:500,fee:0,v:1},uss:{sig:1000,fee:0,v:1},gov:{sig:1000,fee:0,v:1}},
 UT:{seat:{sig:1000,fee:0,v:1},ss:{sig:2000,fee:0,v:1},ush:{sig:7000,fee:0,v:1},uss:{sig:28000,fee:0,v:1},gov:{sig:28000,fee:0,v:1}},
 NJ:{seat:{sig:250,fee:0,v:1},ss:{sig:250,fee:0,v:1},ush:{sig:500,fee:0,v:1},uss:{sig:2500,fee:0,v:1},gov:{sig:2500,fee:0,v:1}},
 VT:{seat:{sig:50,fee:0,v:1},ss:{sig:100,fee:0,v:1},ush:{sig:500,fee:0,v:1},uss:{sig:500,fee:0,v:1},gov:{sig:500,fee:0,v:1}},
 WY:{seat:{sig:0,fee:.1,v:1},ss:{sig:0,fee:.1,v:1},ush:{sig:0,fee:.75,v:1},uss:{sig:0,fee:.75,v:1},gov:{sig:0,fee:.3,v:1}}},
 CAL_BAD={seat:{sig:100,fee:0,v:0},ss:{sig:150,fee:0,v:0},ush:{sig:0,fee:1.74,v:0},uss:{sig:0,fee:1.74,v:0},gov:{sig:0,fee:3.5,v:0},pres:{sig:0,fee:0,v:1}};
const balOf=(st,k)=>{const o=(CAL_BA[st]||{})[k||"seat"];if(o&&(o.feeR||o.sigR)&&G&&G.me&&G.me.p==="R"&&G.me.aff!=="I")return{...o,fee:o.feeR||o.fee,sig:o.sigR||o.sig};return o||CAL_BAD[k||"seat"]||CAL_BAD.seat};
const balMon=f=>"$"+Math.round(f*1000).toLocaleString("en-US");
// signatures that qualify a candidate are kept apart from signatures on community petitions: only the first count toward the ballot
function balNeed(k){return balOf(G.home,k).sig||0}
function balText(k){const b=balOf(G.home,k),fee=b.fee?balMon(b.fee):"",sg=b.sig?(b.v?"":"about ")+b.sig.toLocaleString("en-US")+" valid petition signatures":"",fl=b.v?`a ${fee} filing fee`:`a filing fee of about ${fee}`;
 return b.sig&&b.fee?`${sg} or ${fl}`:b.sig?sg:b.fee?fl:"no filing fee or petition"}
function balOk(have,k){const b=balOf(G.home,k);return b.sig>0&&have>=b.sig||b.fee>0&&G.cr>=b.fee}
