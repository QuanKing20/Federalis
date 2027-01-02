// After a lost primary the desk names who won the player's party's nomination, who won in November, and the right party for each.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"..","candidate-qa","campaign-depth-calibration.cjs"),"utf8"),runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process),ROOT=path.join(__dirname,"..","desktop-preview");
const plain=s=>s.replace(/<[^>]+>/g," ").replace(/&#39;/g,"'").replace(/\s+/g," ");
// Loses the governor's primary for real, then forces who wins in November.
function lose(pt,novWinner){const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"NC",pt:"${pt}",sd:41,nm:"Marian Cole",age:50,start:"office",se:"comp"});G.yrs=8;G.inbox=[]`);
 run(`G.cash=60;G.me.pet={gov:9e6};for(let i=0;i<10&&!(G.camp&&G.camp.k==="gov");i++){cdAsk("gov");cdFile("gov");if(!(G.camp&&G.camp.k==="gov")){G.inbox=[];tick(1)}}`);
 assert.equal(run('!!(G.camp&&G.camp.k==="gov"&&inRace(G.camp))'),true,"the player is in the primary for governor");
 run(`cs(G.camp,G.me).nid=0;cs(G.camp,G.me).fav=1;for(const c of G.camp.hop[G.me.p])if(c!==G.me){cs(G.camp,c).nid=95;cs(G.camp,c).fav=95;cs(G.camp,c).end=5}`);
 run(`for(let i=0;i<14&&!(G.me.loss&&G.me.loss.prim);i++){if(G.camp&&G.camp.out==="primary"&&!globalThis._nom){globalThis._nom=G.camp.nom[G.me.p].nm;globalThis._other=G.camp.nom[G.me.p==="D"?"R":"D"].nm;const w=G.camp.nom["${novWinner}"],l=G.camp.nom["${novWinner==="D"?"R":"D"}"];cs(G.camp,w).fav=99;cs(G.camp,w).nid=99;cs(G.camp,l).fav=1;cs(G.camp,l).nid=1;cs(G.camp,l).vio=60}G.inbox=[];tick(1)}`);
 return run}
for(const[pt,nm]of[["D","Democratic"],["R","Republican"]])for(const nov of["D","R"])test(`${nm} primary lost, ${nov} wins in November`,()=>{
 const run=lose(pt,nov);const L=JSON.parse(run("JSON.stringify(G.me.loss||null)"));assert.ok(L&&L.prim,"a primary loss was recorded");
 const nom=run("_nom"),text=plain(run("(G.off=-1,(dkLost()||{}).p)")),sit=plain(run("officeSituation()"));
 assert.ok(text.includes(`${nom} (${pt}) won the ${nm} nomination`),text);
 assert.ok(sit.includes(`${nom} won the ${nm} nomination`),sit);
 if(L.w===nom)assert.match(text,/won the (Democratic|Republican) nomination and the November election\./);
 else{assert.notEqual(L.wp,pt);assert.ok(text.includes(`${L.w} (${L.wp}) won in November.`),text);assert.ok(!sit.includes(`${L.w} won the ${nm}`),sit)}});
test("an older save without the nominee's name does not guess",()=>{const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"NC",pt:"D",sd:41,nm:"X",age:50,start:"office",se:"comp"});G.off=-1;G.me.loss={yr:2028,ok:"gov",w:"Rita Vale",wp:"R",prim:true,ws:null,sh:0,of:"Governor"}`);
 const t=plain(run("dkLost().p")),s=plain(run("officeSituation()"));assert.match(t,/^Rita Vale \(R\) won in November\./);assert.doesNotMatch(t+s,/Rita Vale[^.]*nomination/)});
test("an independent never loses a party primary and is told who won",()=>{const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"NC",pt:"D",aff:"I",sd:41,nm:"Ind",age:50,start:"office",se:"comp"});G.off=-1;G.me.loss={yr:2028,ok:"seat",w:"Rita Vale",wp:"R",prim:false,ws:55,sh:45,of:"State House"}`);
 const t=plain(run("dkLost().h+' '+dkLost().p+' '+officeSituation()"));assert.match(t,/Rita Vale \(R\) won 55\.0% to your 45\.0%/);assert.doesNotMatch(t,/nomination|primary/)});
