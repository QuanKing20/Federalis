// These cases were originally written for the game now shipped in desktop-preview.
const {runtime, ROOT} = require("./desktop-runtime");
function newGame(st="OH",pt="D",sd=42){
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0;G.en=null",
  {st,pt,sd,nm:"Tester",ix:pt==="D"?-45:45,start:"office",se:"comp",age:40});
 return {run};
}
module.exports={newGame};
