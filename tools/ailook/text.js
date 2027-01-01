"use strict";
// Writing habits that readers take for AI, counted in any text. Hit rates on known human and known AI passages: docs/research/ai-look.md.
// A habit is a reason to reread the sentence. It is never proof of who wrote it.
const HABITS={
  words:{say:"worn AI words",re:/\b(delv(?:e|es|ed|ing)|tapestry|testament to|pivotal|underscor(?:e|es|ed|ing)|showcas(?:e|es|ed|ing)|intricate|interplay|meticulous(?:ly)?|multifaceted|nuanced|vibrant|bolster(?:s|ed|ing)?|garner(?:s|ed|ing)?|seamless(?:ly)?|ever-evolving|evolving landscape|landscape of|transformative|game.changer|navigat(?:e|es|ing) the (?:complex|challeng)\w*|indelible|deeply rooted|unwavering|beacon of|crucial(?:ly)?|realm of)\b/gi},
  notBut:{say:"\"not X, but Y\"",re:/\b(?:not (?:just|only|merely|simply)\b[^.!?]{2,80}?(?:\bbut\b|;|—|, it)|(?:isn't|wasn't|aren't|is not|was not) (?:just |about |merely |simply )[^.!?]{2,60}?[.;,—] ?(?:it|they|this|that)(?:'s| is| was| are)\b)/gi},
  ingTail:{say:"trailing \"-ing\" comment",re:/, (?:highlighting|underscoring|emphasizing|reflecting|showcasing|signaling|ensuring|fostering|cementing|solidifying|illustrating|demonstrating|reinforcing|contributing to|paving)\b/gi},
  vague:{say:"nameless authority",re:/\b(?:experts (?:say|argue|believe|agree)|observers (?:say|note|have)|critics (?:say|argue)|many believe|some (?:say|argue)|industry reports|it is (?:widely|generally) (?:seen|believed|regarded))\b/gi},
  weight:{say:"says it matters instead of why",re:/\b(?:plays? an? (?:key|vital|crucial|important|significant|central) role|marks? an? (?:significant|major|pivotal|important|turning)\b|stands? as an?\b|serves? as an?\b|a turning point|sends a (?:clear|strong) (?:message|signal)|only time will tell|at the end of the day|in today's)\b/gi},
  dash:{say:"long dash",re:/\w ?— ?\w/g},
  chat:{say:"left over from a chatbot",re:/\b(?:as an AI|I hope this helps|certainly!|great question|let me know if|lorem ipsum|placeholder text|\[insert|undefined|NaN|\[object Object\])\b|\*\*\w/gi}
};
const sentences=t=>String(t).replace(/<[^>]+>/g," ").replace(/\s+/g," ").split(/(?<=[.!?])\s+(?=["“A-Z0-9])/).map(s=>s.trim()).filter(Boolean);
function scan(text){const t=String(text).replace(/<[^>]+>/g," "),words=(t.match(/[A-Za-z’']+/g)||[]).length,hits={};let kinds=0,n=0;
  for(const k in HABITS){const m=(t.match(HABITS[k].re)||[]).filter(x=>k!=="words"||!/^[A-Z]/.test(x)||x===x.toUpperCase()||t.startsWith(x));hits[k]=m;if(m.length){kinds++;n+=m.length}}return{words,kinds,n,per1000:words?+(n/words*1000).toFixed(2):0,hits}}
// How machine-made a pile of sentences reads: the same opening, or the same sentence with only names and numbers changed.
// `names` = words to blank out first (people, states). Compare only equal-sized samples: bigger piles always repeat more.
function repeats(list,size){const u=[...new Set(list)],L=size?u.slice(0,size):u,open={},mold={};
  for(const s of L){const w=s.split(/\s+/);if(w.length<5)continue;const o=w.slice(0,3).join(" ").toLowerCase();(open[o]=open[o]||[]).push(s);
    const m=w.map((x,i)=>/\d/.test(x)?"#":i&&/^["“(]?[A-Z]/.test(x)?"N":x.toLowerCase()).join(" ").replace(/(N )+N\b/g,"N");(mold[m]=mold[m]||[]).push(s)}
  const top=o=>Object.entries(o).filter(x=>x[1].length>1).sort((a,b)=>b[1].length-a[1].length),share=o=>{let all=0,rep=0;for(const v of Object.values(o)){all+=v.length;if(v.length>1)rep+=v.length}return all?+(rep/all*100).toFixed(1):0};
  return{n:L.length,sameOpening:share(open),sameMold:share(mold),openings:top(open).slice(0,12).map(x=>[x[0],x[1].length]),molds:top(mold).slice(0,12).map(x=>[x[1][0],x[1].length])}}
module.exports={HABITS,scan,sentences,repeats};
