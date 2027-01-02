// A presidential primary campaign buys ads and organizers at the scale real primary campaigns spend (docs/research/presidential-primary-money.md), and every price moves the standing.
const fs=require("fs"),path=require("path");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");const prefix=src.slice(0,src.indexOf("const root="));
const runtime=new Function("require","process",prefix+"\nreturn runtime;")(require,process);const root=path.join(__dirname,"..",process.argv[2]||"desktop-preview");
const setup="render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:77,nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();cdAsk('pres');cdFile('pres');G.cash=5e9";
let fail=[],ok=0;const chk=(c,m)=>{if(c)ok++;else fail.push(m)};
const run=runtime(root);run(setup);
const lab=run("JSON.stringify([3,0,1,2].map(t=>campaignAdQuote(G.camp,'rec',t,'nat',null).cost))"),cost=JSON.parse(lab);
const shown=JSON.parse(run("JSON.stringify([3,0,1,2].map(t=>mny(campaignAdQuote(G.camp,'rec',t,'nat',null).cost)))"));console.log("prices shown:",shown.join(" | "));
const M=s=>{const m=/\$([\d.,]+)\s*(k|million|billion)?/.exec(s);if(!m)return NaN;const v=parseFloat(m[1].replace(/,/g,""));return v*({k:1e3,million:1e6,billion:1e9}[m[2]]||1)};
const d=shown.map(M);
chk(d[0]<2e6,"smallest flight "+shown[0]+" should be under $2 million (Biden's whole Iowa total was $2.9 million)");
chk(d[1]>=5e6&&d[1]<=16e6,"first tier "+shown[1]+" outside the $5-16 million range of one candidate's early-state totals (Buttigieg $8M in Iowa; Steyer $13.9-15.9M)");
chk(d[3]<=124e6,"top tier "+shown[3]+" above the most any candidate spent nationally on ads by January 2020 ($124 million)");
chk(d[1]<d[2]&&d[2]<d[3],"tiers must rise");
const gains=[];for(const t of [3,0,1,2]){const r=runtime(root);r(setup);gains.push(JSON.parse(r("(()=>{const C=G.camp,b=primShares(C,C.hop.D,'D')[G.me.id];adBuy('rec',"+t+");return primShares(C,C.hop.D,'D')[G.me.id]-b})()")))}
console.log("primary points gained per tier:",gains.map(g=>g.toFixed(2)).join(" "));
chk(gains.every((g,i)=>g>0&&(i==0||g>gains[i-1])),"every tier must raise the primary standing, more for more money: "+gains.join(","));
chk(gains[3]<6,"even the top tier must not decide a primary by itself: "+gains[3]);
const fg=[];for(const t of [0,1,2]){const r=runtime(root);r(setup);fg.push(JSON.parse(r("(()=>{const C=G.camp,b=primShares(C,C.hop.D,'D')[G.me.id];fieldBuy("+t+");return primShares(C,C.hop.D,'D')[G.me.id]-b})()")))}
console.log("field points per tier:",fg.map(g=>g.toFixed(2)).join(" "));chk(fg.every(g=>g>0),"organizers must move the primary: "+fg);
// after the nomination is settled the general-election prices are the national ones again
const r3=runtime(root);r3(setup);const pr=JSON.parse(r3("adAmt(G.camp,1,'nat')"));r3("G.camp.ph='gen'");const gen=JSON.parse(r3("adAmt(G.camp,1,'nat')"));
chk(gen>pr*15,"general-election ads must stay at national prices ("+gen+" vs "+pr+")");
console.log(ok+" checks passed");if(fail.length){console.error("FAIL: "+fail.join("; "));process.exit(1)}
// Fundraising before the nomination: a famous governor's full effort must stay on the scale of real primary campaigns (Sanders $221M and Warren $131M in total for 2020).
{const r=runtime(root);r(setup.replace("G.cash=5e9","G.cash=0"));
 const per=JSON.parse(r("JSON.stringify(fundAmt('pres',.5)*1.92)"));console.log("one fundraising slot in a primary, dollars (millions):",per.toFixed(1));
 const f=[];const fail2=[];f.push(per*20<=250,per*20>=60);
 if(!f[0])fail2.push("20 fundraising slots would raise "+(per*20).toFixed(0)+"M, above Sanders' $221M total");if(!f[1])fail2.push("20 slots would raise "+(per*20).toFixed(0)+"M, under a quarter of a serious campaign");
 if(fail2.length){console.error("FAIL: "+fail2.join("; "));process.exit(1)}
 // the brief names the gap and a priced fix
 const txt=r("(()=>{G.cash=60;return campaignBriefH(G.camp,whyPrimary(G.camp,G.me.p))})()");
 if(!/What helps for the money you have: |Hold your money for now: /.test(txt)||!/\$[\d.]+ (million|k)/.test(txt)){console.error("FAIL: the campaign brief does not name a priced fix: "+txt.replace(/<[^>]+>/g," ").slice(0,300));process.exit(1)}
 console.log("2 more checks passed")}
