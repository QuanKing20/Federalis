"use strict";
// Code habits people read as machine-written. Players never see code, so this only reports; it never fails a run.
const H={
  narrates:{say:"comment repeats what the next line does",re:/^\s*(?:\/\/|#|\*)\s*(?:initialize|iterate|loop (?:through|over)|check if|return|create (?:a|the|an)|define|set (?:the|up)|calculate|handle|add (?:the|a)|get (?:the|a)|import|update the|convert|example usage|usage example|helper function|main function|function to)\b/gim},
  steps:{say:"numbered step comments",re:/^\s*(?:\/\/|#)\s*(?:step )?\d+[.:)]\s+\w/gim},
  leftovers:{say:"unfinished stand-ins",re:/\b(?:your[_ ]code[_ ]here|rest of (?:the )?code|implementation goes here|in a real (?:app|application|implementation|world)|for demonstration purposes|existing code)\b/gi},
  banner:{say:"decorated section banners",re:/^\s*(?:\/\/|\/\*|#)\s*[=─-]{6,}/gm}
};
function scanCode(t){const lines=t.split("\n").filter(l=>l.trim()).length,hits={};let kinds=0,n=0;for(const k in H){hits[k]=(t.match(H[k].re)||[]).map(s=>s.trim());if(hits[k].length)kinds++;n+=hits[k].length}return{lines,kinds,n,per100:lines?+(n/lines*100).toFixed(2):0,hits}}
module.exports={CODE:H,scanCode};
