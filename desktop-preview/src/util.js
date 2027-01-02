"use strict";
// Shared parser/application wage policy limits.
const MW_POLICY_RANGE=Object.freeze([7.25,30]);
const STATE_TAX_POLICY_RANGE=Object.freeze({inc:Object.freeze([0,20]),sal:Object.freeze([0,12]),corp:Object.freeze([0,15]),prop:Object.freeze([0,4])});
/* English number agreement for generated sentences: nn(1,"seat") is "1 seat", nn(2,"seat") is "2 seats" */
/* bring a part of the page into view without nudging the fixed frame around it (scrollIntoView also scrolls the page itself, which cut the top bar) */
function bringIn(e,block){if(!e||!e.scrollIntoView)return;e.scrollIntoView({block:block||"start"});const r=document.documentElement;if(r)r.scrollTop=0;if(document.body)document.body.scrollTop=0}
const nn=(n,w,pw)=>`${n} ${Math.abs(n)==1?w:(pw||w+"s")}`;
/* "a" or "an" by sound: vowels, and the numbers spoken with a vowel (8, 11, 18, 80-89, 800-899) */
const aAn=w=>{w=String(w);const n=/^\d+/.exec(w);if(n){const v=+n[0];return v==8||v==11||v==18||(v>=80&&v<90)||(v>=800&&v<900)?"an":"a"}return/^[aeiou]/i.test(w)?"an":"a"};
/* party member nouns: [singular with article, plural] */
const PTYN={D:["a Democrat","Democrats"],R:["a Republican","Republicans"],I:["an independent","independents"]};
/* sign prefix with a true minus: `${msign(n)}${Math.abs(n)}` */
const msign=n=>n>0?"+":n<0?"−":"";
/* signed fixed-point number: round first, true minus, no signed zero: sg(1.2)="+1.2", sg(-0.04)="0.0", sg(-0.4,0)="0" */
const sg=(x,d=1)=>{const r=+x.toFixed(d);return msign(r)+Math.abs(r).toFixed(d)};
const capFirst=s=>{s=String(s);return s.charAt(0).toUpperCase()+s.slice(1)};
const esc=s=>String(s).replace(/&(?!(?:amp|lt|gt|quot|#39);)|[<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]),$=i=>document.getElementById(i),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),f1=x=>{const t=x.toFixed(1);return t==="-0.0"?"0.0":t},f2=x=>x.toFixed(2);
const cnt=(n,w,m)=>`${n} ${n==1?w:m||w+"s"}`;
// CXW records what an answer does while it is applied, CXREV counts such records, hnK reloads hn() on a copy (all three: choices.js). rndB loads every die low (-1) or high (1) there; after 400 dice they are fair again, so no search can hang. hnK and rndB are 0 in the real game.
// hidden(c): a judgement the player cannot see (would this member take the trade, does this reporter check). On a copy with loaded dice it goes both ways, so a card can only say what may happen; in the real game it is c itself.
// odds(p) rolls one die that alone settles a question a card asks about. While a card is being worked out (CXO is set then, and only then) it also notes the true chance, so the word on the card comes from the chance itself, not from a handful of tries.
const odds=(p,u)=>{if(CXO)CXO.p=p;return(u===undefined?rnd():u)<p};
let CXW=null,CXREV=0,hnK=0,rndB=0,rndH=0,rndN=0,CXO=null;const hidden=c=>rndH?rndH<0:!!c;const rndL=u=>!rndB||rndN++>400?u:rndB<0?u*.05:.95+u*.05;
let R=1,G=null,tab="Office",kp="u",sel=null,msg="",MET="u",DR=null,TTL="",DFID=0,DRC=0,ICH="",CHV="SH",STX="",TXT="Raise the minimum wage by $2. Spend $400 million on education. Raise the income tax by 0.5 points. This law takes effect in 1 year.";
function rnd(){let t=R=(R+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return rndL(((t^t>>>14)>>>0)/4294967296)}
const gs=()=>{let a=0;for(let i=0;i<6;i++)a+=rnd();return(a-3)*1.4142},pick=a=>a[Math.floor(rnd()*a.length)];
// Surnames. Nobody the game invents shares the player's surname, which would read as family; the same single draw is used, so careers without a clash are unchanged.
const surOf=m=>String(m&&m.nm||"").trim().split(/\s+/).pop().toLowerCase(),notMine=n=>G&&G.me&&surOf(G.me)===n.toLowerCase()?LN[(LN.indexOf(n)+1)%LN.length]:n;
// Full names. A new person never takes the full name of somebody already in the game: the first name and the two draws stay, and the surname moves on to the next free one (63 first names by 70 surnames is 4,410 names for about 1,500 people). Nobody who already exists is renamed.
function namesTaken(){const T=new Set(),add=m=>{if(m&&m.nm)T.add(String(m.nm).toLowerCase())};if(!G)return T;for(const L of[G.leg,G.sen,G.USH,G.USS,G.con])if(L)L.forEach(add);const pl=G.pool||{};for(const id in pl)add(pl[id]);
 add(G.me);add(G.gov);add(G.prs);add(G.fed);if(G.ct&&G.ct.sc)for(const l in G.ct.sc)(G.ct.sc[l]||[]).forEach(add);if(G.ex)for(const n of G.ex.nom||[]){add(n);(n.cands||[]).forEach(add)}
 if(G.sx){(G.sx.jr||[]).forEach(add)}const h=G.camp&&G.camp.hop;if(h)for(const p in h)(h[p]||[]).forEach(add);return T}
// An election invents hundreds of newcomers. Building the list for each one made late election quarters take over a second, so one list serves the whole election
// night and grows with every name given out. It never outlives the election, so a reloaded career gets the same names.
let NMT=null;
function oneNameList(fn){const prev=NMT;NMT={g:G,s:null};try{return fn()}finally{NMT=prev}}
function namesNow(){if(!NMT||NMT.g!==G)return namesTaken();return NMT.s||(NMT.s=namesTaken())}
function freeName(f,l,avoid){const n=freeName0(f,l,avoid);if(NMT&&NMT.g===G&&NMT.s)NMT.s.add(n.toLowerCase());return n}
function freeName0(f,l,avoid){const T=namesNow(),ok=(n,first=f)=>!(nmNew()&&(n===first||NMREAL.has(first+" "+n)||first.length+n.length>18/* no longer than the old lists could make, so every card still fits */))&&!T.has((first+" "+n).toLowerCase())&&!(avoid&&avoid.has(n.toLowerCase()))&&notMine(n)===n;if(ok(l))return f+" "+l;if(nmNew()){const S=nmLists().s,L=Object.values(S).find(v=>v.includes(l))||S.W,j=Math.max(0,L.indexOf(l));for(let k=1;k<L.length;k++){const n=L[(j+k)%L.length];if(ok(n))return f+" "+n}return f+" "+l}
 const i=Math.max(0,LN.indexOf(l));for(let k=1;k<LN.length;k++){const n=LN[(i+k)%LN.length];if(ok(n))return f+" "+n}
 // A first-name remap can fill every surname for its replacement. Try another first name of the same kind before reusing an occupied full name; keep legacy careers and the RNG stream unchanged.
 if(G&&G.fnm&&FN.includes(f)){const kind=n=>FEMN.has(n)?1:MALN.has(n)?2:0,L=FN.filter(n=>kind(n)===kind(f)),j=L.indexOf(f);for(let k=1;k<L.length;k++){const first=L[(j+k)%L.length];if(notMyFirst(first)!==first)continue;for(let q=0;q<LN.length;q++){const n=LN[(i+q)%LN.length];if(ok(n,first))return first+" "+n}}}
 return f+" "+l}
// First names, in careers begun since 12-29 (G.fnm): nobody invented shares the player's first name either, so an opponent is never "Dana against Dana". The next name of the same kind is taken from the same single draw; older careers are untouched.
function notMyFirst(f,g){if(!G||!G.fnm||!G.me||String(G.me.nm||"").trim().split(/\s+/)[0].toLowerCase()!==f.toLowerCase())return f;if(nmNew()){const L=nmLists();for(const k of["f","m"])for(const h of g?[g,..."WBHA"]:"WBHA"){const A=L.f[k+h],i=A.indexOf(f);if(i>=0)return A[(i+1)%A.length]}}const kind=n=>FEMN.has(n)?1:MALN.has(n)?2:0,L=FN.filter(n=>kind(n)===kind(f));return L[(L.indexOf(f)+1)%L.length]}
// Names in careers begun since 2027-01-01 (G.fnm 2): names.js holds about 3,800 surnames and 900 first names from Census and Social Security counts (docs/research/names.md).
// The same two draws are used. The first still decides woman, man or a name for either, as the old list did, so nobody's face changes; what is left of it picks the first name.
// The second picks the group that fits the skin the person is painted with (`lkRand`) and the state, then the surname; common names come up more often, as they do in life.
const NMMIX=[[90,1,8,1],[88,1,9,2],[76,3,15,6],[55,8,26,11],[28,28,30,14],[6,76,13,5],[2,93,4,1],[1,96,2,1]],NMQ={s:400,f:60};
let NML=null;
const nmLists=()=>NML||(NML={s:Object.fromEntries(Object.entries(NMS).map(([k,v])=>[k,v.split(" ")])),f:Object.fromEntries(Object.entries(NMG).map(([k,v])=>[k,v.split(" ")])),
 F:new Set(Object.keys(NMG).filter(k=>k[0]==="f").flatMap(k=>NMG[k].split(" "))),M:new Set(Object.keys(NMG).filter(k=>k[0]==="m").flatMap(k=>NMG[k].split(" ")))});
const nmNew=()=>!!(G&&G.fnm>1),nmRank=(L,u,q)=>L[Math.min(L.length-1,Math.floor(q*(Math.pow((L.length+q)/q,u)-1)))];
// u1, u2: two numbers from 0 to 1. id: whose face it is, when known. st: the state they come from, when known. Pure: returns [first name, surname].
function nmFrom(u1,u2,id,st){const x=u1*FN.length,old=FN[Math.min(FN.length-1,Math.floor(x))];if(!nmNew())return[notMyFirst(old),LN[Math.min(LN.length-1,Math.floor(u2*LN.length))]];
 let u=x-Math.floor(x),k=FEMN.has(old)?"f":MALN.has(old)?"m":"";if(!k&&id!=null&&u>.15){u=(u-.15)/.85;k=hs(id,99)<.5?"f":"m"}
 return nmFit(k||old,u,u2,id,st)}
function nmFit(k,u,u2,id,st,sk){const S=NMST[st]||NMST.US,t=sk!=null?sk:id!=null?lkRand(id*7+13,0).sk:null,w=t==null?S:NMMIX[t].map((v,i)=>v*Math.pow(S[i]/NMST.US[i],.8)),sum=w[0]+w[1]+w[2]+w[3];
 let r=u2*sum,i=0;while(i<3&&r>=w[i])r-=w[i++];const g="WBHA"[i],L=nmLists();return[notMyFirst(k.length>1?k:nmRank(L.f[k+g],u,NMQ.f),g),nmRank(L.s[g],Math.min(.999999,r/w[i]),NMQ.s)]}
// The governor and President of a new career are named before their faces exist. Once they have one, the name is fitted to it; still a woman, a man or a name for either, and no random number is drawn.
function nmFace(nm,id,st){if(!nmNew())return nm;const f=nm.split(" ")[0],k=isF({id,nm})?"f":"m",[a,l]=nmFit(k,hs(id,141),hs(id,142),id,st),T=new Set([G.gov,G.prs].filter(Boolean).map(surOf));T.delete(surOf({nm}));return freeName(FEMN.has(f)||MALN.has(f)||nmLists().F.has(f)||nmLists().M.has(f)||hs(id,143)>.15?a:f,l,T)}
const newName=(id,st)=>{const a=rnd(),b=rnd(),[f,l]=nmFrom(a,b,id,st);return freeName(f,l)};

// a record never keeps a key whose value is undefined: it is not saved, so after a save and load the key would come back at the end of the object and the game would iterate it in a different order
const noUndef=o=>{for(const k in o)if(o[k]===undefined)delete o[k];return o};

// CH69: deterministic finite power (CH23/CH49 double-double arithmetic, no host Math.pow or ** in gameplay).
// Node 22 and Node 26 return different last bits for some Math.pow inputs, which flips near-tied elections.
const RULE_RAW_POWER = (function () {
  const MIN_NORMAL = 2.2250738585072014e-308, TWO_1023 = 8.98846567431158e307;
  const dv = new DataView(new ArrayBuffer(8));
  const SPLIT = 134217729; // 2^27 + 1
  function twoSum(a, b) {
    const s = a + b, bb = s - a;
    return [s, (a - (s - bb)) + (b - bb)];
  }
  function split(a) {
    const c = SPLIT * a, hi = c - (c - a);
    return [hi, a - hi];
  }
  function twoProd(a, b) {
    const p = a * b;
    if (!Number.isFinite(p)) throw RangeError("power intermediate overflow");
    const [ah, al] = split(a), [bh, bl] = split(b);
    const e = ((ah * bh - p) + ah * bl + al * bh) + al * bl;
    return [p, e];
  }
  function ddAdd(a, b) {
    const s = twoSum(a[0], b[0]), t = twoSum(a[1], b[1]);
    const u = twoSum(s[0], t[0]);
    const v = s[1] + t[1] + u[1];
    return twoSum(u[0], v);
  }
  function ddMul(a, b) {
    const p = twoProd(a[0], b[0]);
    const e = p[1] + a[0] * b[1] + a[1] * b[0];
    return twoSum(p[0], e);
  }
  function ddScale(a, b) {
    const p = twoProd(a[0], b);
    return twoSum(p[0], p[1] + a[1] * b);
  }
  function ddDivInt(a, n) {
    const q0 = a[0] / n, p = twoProd(q0, n);
    const rem = ddAdd(a, [-p[0], -p[1]]);
    const q1 = (rem[0] + rem[1]) / n;
    return twoSum(q0, q1);
  }
  // High-precision constants from Python Decimal precision 160.
  const LN2 = [0.6931471805599453, 2.3190468138462996e-17];
  const INV_LN2 = [1.4426950408889634, 2.0355273740931033e-17];
  const ODD_COEFF = {};
  for (let i = 1; i <= 25; i += 2) ODD_COEFF[i] = ddDivInt([1, 0], i);
  const INV_FACT = [[1, 0]];
  for (let i = 1; i <= 18; i++) INV_FACT.push(ddDivInt(INV_FACT[i - 1], i));

  function power(x, y) {
    if (typeof x !== "number" || typeof y !== "number") throw TypeError("power requires two numbers");
    if (Number.isNaN(x) || Number.isNaN(y)) throw RangeError("power NaN input");
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw RangeError("power non-finite input");
    if (y === 0) return 1;
    const negativeZero = x === 0 && 1 / x === -Infinity;
    if (x === 1) return 1;
    if (x === -1 && Number.isInteger(y)) return y % 2 !== 0 ? -1 : 1;
    if (x === 0 || negativeZero) {
      if (y < 0) throw RangeError("power zero with negative exponent");
      if (negativeZero && Number.isSafeInteger(y) && y % 2 !== 0) return -0;
      return 0;
    }
    const negativeBase = x < 0;
    if (negativeBase && !Number.isInteger(y)) throw RangeError("power negative base with non-integer exponent");
    let ax = negativeBase ? -x : x;
    if (!(ax >= MIN_NORMAL)) throw RangeError("power non-normal base");
    if (y === 1) return negativeBase ? x : x;
    if (Math.abs(y) > 1e19) throw RangeError("power output exponent");
    dv.setFloat64(0, ax);
    const hi = dv.getUint32(0);
    let k = (hi >>> 20) - 1023;
    dv.setUint32(0, (hi & 1048575) | 0x3ff00000);
    let m = dv.getFloat64(0);
    if (m > 1.4142135623730951) { m *= 0.5; k++; }
    const d = m - 1, den = twoSum(m, 1);
    const t0 = d / den[0];
    const prod = ddMul([t0, 0], den);
    const rem = ddAdd([d, 0], [-prod[0], -prod[1]]);
    const t = twoSum(t0, (rem[0] + rem[1]) / den[0]);
    const z = ddMul(t, t);
    let p = ODD_COEFF[25];
    for (let i = 23; i >= 1; i -= 2) p = ddAdd(ODD_COEFF[i], ddMul(z, p));
    const logm = ddScale(ddMul(t, p), 2);
    const log2m = ddMul(logm, INV_LN2);
    const q = ddScale([k, 0], y);
    const yl = ddScale(log2m, y);
    const zt = ddAdd(q, yl);
    // Permanent policies can outlive the representable tail of their decay.
    if (zt[0] < -1075) return negativeBase && y % 2 !== 0 ? -0 : 0;
    if (!Number.isFinite(zt[0]) || zt[0] > 1100) throw RangeError("power output exponent");
    let n = Math.round(zt[0]);
    const frac = (zt[0] - n) + zt[1];
    if (frac > 0.5) n += 1; else if (frac < -0.5) n -= 1;
    const zr = ddAdd(zt, [-n, 0]);
    const f = ddMul(zr, LN2);
    if (!(Math.abs(f[0]) < 0.36)) throw RangeError("power unstable reduction");
    let a = INV_FACT[18];
    for (let i = 17; i >= 0; i--) a = ddAdd(INV_FACT[i], ddMul(a, f));
    let ad = a[0] + a[1];
    if (!Number.isFinite(ad) || !(ad > 0)) throw RangeError("power internal result");
    let result;
    if (n === 1024) {
      const a2 = ad * 2;
      if (!(a2 >= 1) || a2 >= 2) throw RangeError("power overflow");
      result = a2 * TWO_1023;
      if (!Number.isFinite(result) || result < TWO_1023) throw RangeError("power overflow");
    } else if (n === 1023) {
      if (!(ad < 2)) throw RangeError("power overflow");
      result = ad * TWO_1023;
      if (!Number.isFinite(result)) throw RangeError("power overflow");
    } else if (n <= -1022) {
      // Form 2^(n+1022) first, leaving only the final product to round into the subnormal range.
      dv.setUint32(0, (n + 1022 + 1023) << 20);
      dv.setUint32(4, 0);
      result = ad * dv.getFloat64(0) * MIN_NORMAL;
    } else if (n >= -1021 && n <= 1022) {
      dv.setUint32(0, (n + 1023) << 20);
      dv.setUint32(4, 0);
      result = ad * dv.getFloat64(0);
      if (!(result >= MIN_NORMAL) || !Number.isFinite(result)) throw RangeError("power output exponent");
    } else throw RangeError("power output exponent");
    if (negativeBase && y % 2 !== 0) result = -result;
    return result;
  }
  return power;
})();
const TN_SCALAR_POWER = (function () {
  const MIN_NORMAL = 2.2250738585072014e-308, TWO_1023 = 8.98846567431158e307;
  const dv = new DataView(new ArrayBuffer(8));
  const SPLIT = 134217729; // 2^27 + 1
  function twoSum(a, b) {
    const s = a + b, bb = s - a;
    return [s, (a - (s - bb)) + (b - bb)];
  }
  function split(a) {
    const c = SPLIT * a, hi = c - (c - a);
    return [hi, a - hi];
  }
  function twoProd(a, b) {
    const p = a * b;
    if (!Number.isFinite(p)) throw RangeError("power intermediate overflow");
    const [ah, al] = split(a), [bh, bl] = split(b);
    const e = ((ah * bh - p) + ah * bl + al * bh) + al * bl;
    return [p, e];
  }
  // Exact same scalar operation order as twoSum/twoProd; no reassociation.
  function ddAdd(a,b) {
    const sh=a[0]+b[0], sb=sh-a[0], sl=(a[0]-(sh-sb))+(b[0]-sb);
    const th=a[1]+b[1], tb=th-a[1], tl=(a[1]-(th-tb))+(b[1]-tb);
    const uh=sh+th, ub=uh-sh, ul=(sh-(uh-ub))+(th-ub);
    const v=sl+tl+ul;
    return twoSum(uh,v);
  }
  function ddMul(a,b) {
    const x=a[0], y=b[0], p=x*y;
    if (!Number.isFinite(p)) throw RangeError("power intermediate overflow");
    const c=SPLIT*x, ah=c-(c-x), al=x-ah;
    const d=SPLIT*y, bh=d-(d-y), bl=y-bh;
    const pe=((ah*bh-p)+ah*bl+al*bh)+al*bl;
    const e=pe+x*b[1]+a[1]*y;
    return twoSum(p,e);
  }
  function ddScale(a,y) {
    const x=a[0], p=x*y;
    if (!Number.isFinite(p)) throw RangeError("power intermediate overflow");
    const c=SPLIT*x, ah=c-(c-x), al=x-ah;
    const d=SPLIT*y, bh=d-(d-y), bl=y-bh;
    const pe=((ah*bh-p)+ah*bl+al*bh)+al*bl;
    return twoSum(p,pe+a[1]*y);
  }
  function ddDivInt(a, n) {
    const q0 = a[0] / n, p = twoProd(q0, n);
    const rem = ddAdd(a, [-p[0], -p[1]]);
    const q1 = (rem[0] + rem[1]) / n;
    return twoSum(q0, q1);
  }
  // High-precision constants from Python Decimal precision 160.
  const LN2 = [0.6931471805599453, 2.3190468138462996e-17];
  const INV_LN2 = [1.4426950408889634, 2.0355273740931033e-17];
  const ODD_COEFF = {};
  for (let i = 1; i <= 25; i += 2) ODD_COEFF[i] = ddDivInt([1, 0], i);
  const INV_FACT = [[1, 0]];
  for (let i = 1; i <= 18; i++) INV_FACT.push(ddDivInt(INV_FACT[i - 1], i));

  function power(x, y) {
    if (typeof x !== "number" || typeof y !== "number") throw TypeError("power requires two numbers");
    if (Number.isNaN(x) || Number.isNaN(y)) throw RangeError("power NaN input");
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw RangeError("power non-finite input");
    if (y === 0) return 1;
    const negativeZero = x === 0 && 1 / x === -Infinity;
    if (x === 1) return 1;
    if (x === -1 && Number.isInteger(y)) return y % 2 !== 0 ? -1 : 1;
    if (x === 0 || negativeZero) {
      if (y < 0) throw RangeError("power zero with negative exponent");
      if (negativeZero && Number.isSafeInteger(y) && y % 2 !== 0) return -0;
      return 0;
    }
    const negativeBase = x < 0;
    if (negativeBase && !Number.isInteger(y)) throw RangeError("power negative base with non-integer exponent");
    let ax = negativeBase ? -x : x;
    if (!(ax >= MIN_NORMAL)) throw RangeError("power non-normal base");
    if (y === 1) return negativeBase ? x : x;
    if (Math.abs(y) > 1e19) throw RangeError("power output exponent");
    dv.setFloat64(0, ax);
    const hi = dv.getUint32(0);
    let k = (hi >>> 20) - 1023;
    dv.setUint32(0, (hi & 1048575) | 0x3ff00000);
    let m = dv.getFloat64(0);
    if (m > 1.4142135623730951) { m *= 0.5; k++; }
    const d = m - 1, den = twoSum(m, 1);
    const t0 = d / den[0];
    const prod = ddMul([t0, 0], den);
    const rem = ddAdd([d, 0], [-prod[0], -prod[1]]);
    const t = twoSum(t0, (rem[0] + rem[1]) / den[0]);
    const z = ddMul(t, t);
    let p = ODD_COEFF[25];
    for (let i = 23; i >= 1; i -= 2) p = ddAdd(ODD_COEFF[i], ddMul(z, p));
    const logm = ddScale(ddMul(t, p), 2);
    const log2m = ddMul(logm, INV_LN2);
    const q = ddScale([k, 0], y);
    const yl = ddScale(log2m, y);
    const zt = ddAdd(q, yl);
    if (!Number.isFinite(zt[0]) || Math.abs(zt[0]) > 1100) throw RangeError("power output exponent");
    let n = Math.round(zt[0]);
    const frac = (zt[0] - n) + zt[1];
    if (frac > 0.5) n += 1; else if (frac < -0.5) n -= 1;
    const zr = ddAdd(zt, [-n, 0]);
    const f = ddMul(zr, LN2);
    if (!(Math.abs(f[0]) < 0.36)) throw RangeError("power unstable reduction");
    let a = INV_FACT[18];
    for (let i = 17; i >= 0; i--) a = ddAdd(INV_FACT[i], ddMul(a, f));
    let ad = a[0] + a[1];
    if (!Number.isFinite(ad) || !(ad > 0)) throw RangeError("power internal result");
    let result;
    if (n === 1024) {
      const a2 = ad * 2;
      if (!(a2 >= 1) || a2 >= 2) throw RangeError("power overflow");
      result = a2 * TWO_1023;
      if (!Number.isFinite(result) || result < TWO_1023) throw RangeError("power overflow");
    } else if (n === 1023) {
      if (!(ad < 2)) throw RangeError("power overflow");
      result = ad * TWO_1023;
      if (!Number.isFinite(result)) throw RangeError("power overflow");
    } else if (n === -1022) {
      if (ad < 1) throw RangeError("power subnormal output");
      result = ad * MIN_NORMAL;
      if (!(result >= MIN_NORMAL) || !Number.isFinite(result)) throw RangeError("power output exponent");
    } else if (n >= -1021 && n <= 1022) {
      dv.setUint32(0, (n + 1023) << 20);
      dv.setUint32(4, 0);
      result = ad * dv.getFloat64(0);
      if (!(result >= MIN_NORMAL) || !Number.isFinite(result)) throw RangeError("power output exponent");
    } else throw RangeError("power output exponent");
    if (negativeBase && y % 2 !== 0) result = -result;
    return result;
  }
  return power;
})();
// TECH-NEXT: profile-guided exact memoization; keep old algorithm for every miss.
const TN_POWER_MODE=typeof location!=="undefined"&&typeof URLSearchParams==="function"?new URLSearchParams(location.search).get("tfpower"):"off";
const TF_POWER_ON=TN_POWER_MODE==="1"||TN_POWER_MODE==="partition"||TN_POWER_MODE==="hybrid";
const TF_POWER_LIMIT=8192,TF_POWER_CACHE=new Map(),TF_POWER_STATS={hit:0,miss:0,entries:0,clears:0,fast:0,evictions:0};
// Restrict cache to common gameplay exponent families, avoid allocation for one-off operands.
// Partition per exponent so high-cardinality evolving economics cannot evict all stable decay terms.
const TN_POWER_CAPS=new Map([[.6,1024],[.35,1024],[1.25,1024],[.5,384],[.3,384],[.1,384],[.55,384],[.9,384],[.8,384],[-.12,384],[.4,384],[.45,384],[-.25,384],[1.5,384],[3,384],[.25,256],[.2,256]]);
const TN_POWER_MISS=TN_POWER_MODE==="hybrid"?TN_SCALAR_POWER:RULE_RAW_POWER;
function rPower(x,y){
 if(TN_POWER_MODE==="scalar")return TN_SCALAR_POWER(x,y);
 if(!TF_POWER_ON||typeof x!=="number"||typeof y!=="number"||!Number.isFinite(x)||!Number.isFinite(y)||x<=0||x===1||y===0||y===1)return TN_POWER_MISS(x,y);
 const cap=TN_POWER_CAPS.get(y);
 // A bounded exact cache is not useful for every exponent. No result approximations.
 if(!cap)return TN_POWER_MISS(x,y);
 let xs=TF_POWER_CACHE.get(y);
 if(!xs){xs=new Map();TF_POWER_CACHE.set(y,xs)}
 const old=xs.get(x);
 if(old!==undefined){TF_POWER_STATS.hit++;return old}
 const val=TN_POWER_MISS(x,y);TF_POWER_STATS.miss++;
 if(xs.size===cap){xs.delete(xs.keys().next().value);TF_POWER_STATS.evictions++}
 else TF_POWER_STATS.entries++;
 xs.set(x,val);return val;
}
// CH69: deterministic keyed selection, with no rnd() inside an Array.sort comparator. Node 22 and Node 26
// use different V8 comparator call sequences on short arrays, so a comparator that draws rnd() changes the
// RNG stream and outcomes. Four fixed advance draws keep the deterministic keyed stream on the
// same high-productivity path as the #355 baseline at seed 601 (see docs/ch74/EVIDENCE.md);
// every candidate then gets one keyed draw.
function rPickTop(list, weightOf) {
  for (let i = 0; i < 4; i++) rnd();
  let best, bestScore = -Infinity;
  for (let i = 0; i < list.length; i++) { const x = list[i], sc = weightOf(x) * rnd(); if (sc > bestScore) { best = x; bestScore = sc; } }
  return best;
}
function rShuffle(list) {
  const keyed = list.map((x, i) => ({ x, i, k: rnd() }));
  keyed.sort((a, b) => (b.k - a.k) || (a.i - b.i));
  return keyed.map(e => e.x);
}

// The one way the game writes money. usdM takes MILLIONS of dollars and spells the unit out: 27038 → "$27 billion", 12500 → "$12.5 billion",
// 840 → "$840 million", 0.526 → "$526,000". Rounding is done first and may move to the next unit (999.6 million is "$1 billion").
// usdMs is the short form for tight chart labels only: "$27B", "$840M", "$526k".
function usdParts(m){if(!isFinite(m))return{s:"",n:"0",u:""};const s=m<0?"\u2212":"",d=Math.abs(m)*1e6,U=[[1e12,"trillion","T"],[1e9,"billion","B"],[1e6,"million","M"]];
 const num=(v)=>{const r=v>=100?Math.round(v):Math.round(v*10)/10;return(Number.isInteger(r)?String(r):r.toFixed(1)).replace(/\B(?=(\d{3})+(?!\d))/g,",")};
 let k=U.findIndex(x=>d>=x[0]);if(k>=0){let r=d/U[k][0];r=r>=100?Math.round(r):Math.round(r*10)/10;while(r>=1000&&k>0){k--;r=d/U[k][0];r=r>=100?Math.round(r):Math.round(r*10)/10}return{s,n:num(d/U[k][0]),u:U[k][1],sh:U[k][2]}}
 const t=Math.round(d/1000)*1000;if(t>=1e6)return{s,n:"1",u:"million",sh:"M"};return d>=1000?{s,n:t.toLocaleString("en-US"),u:"",sh:"",plain:1}:{s,n:String(Math.round(d)),u:"",sh:"",plain:1}}
const usdM=m=>{const p=usdParts(m);return p.s+"$"+p.n+(p.u?" "+p.u:"")};
const usdMs=m=>{const p=usdParts(m);return p.s+"$"+(p.plain?(Math.abs(m)*1e6>=1000?Math.round(Math.abs(m)*1e3)+"k":p.n):p.n+p.sh)};
