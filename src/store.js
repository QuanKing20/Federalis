// ---- where saves live (BL-040)
// A long career is a large document (about 5 MB at 130 quarters) and the browser's localStorage stops at roughly 5 MB, so the autosave used to fail silently in the
// middle of a long game. Saves now go to IndexedDB (no practical limit, still offline and free); localStorage is kept as the fallback and as the place older
// saves already live. The slot's small description (rpm<slot>) stays in localStorage so the menu can list slots at once; rpw<slot> says where the text is.
// A failed save is never silent: SG.err is shown on every screen with an export button until a save succeeds again.
const SG={busy:0,writing:null,pend:{},reads:{},seq:0,backups:[],recovered:new Set(),intent:null,err:null,last:null,db:null,bad:0};
function sgNewCareer(slot){
 SG.intent=null;SG.err=null;SG.exportError="";
 if(!slot||SG.last?.k!==slot)SG.last=null
}
function sgPending(k){return SG.writing===String(k)||Object.hasOwn(SG.pend,k)}
// Navigation, another selection, or continuing the game invalidates a delayed load or exit.
function sgIntent(){
 const token=SG.intent={},game=G,q=G&&G.n.q,menu=MN.on,view=MN.v,ask=MN.ask,arg=MN.arg,drawer=MNU;
 return ()=>SG.intent===token&&game===G&&q===(G&&G.n.q)&&MN.on===menu&&MN.v===view&&MN.ask===ask&&MN.arg===arg&&MNU===drawer
}
function sgVacant(k){
 try{return !SG.recovered.has(k)&&["rpw","rpm","rps"].every(prefix=>localStorage.getItem(prefix+k)==null)}
 catch(e){return false}
}
const sgConflict=()=>new Error("This slot is no longer available.");
function sgDb(cb){
 if(SG.db)return cb(SG.db);
 if(SG.bad)return cb(null);
 let done=false,db;
 try{db=globalThis.indexedDB}catch(e){SG.bad=1}
 if(!db)return cb(null);
 const fin=d=>{if(done)return;done=true;if(d)SG.db=d;else SG.bad=1;cb(d)};
 function connect(name){try{
  const r=db.open(name,1);
  r.onupgradeneeded=()=>{try{r.result.createObjectStore("saves")}catch(e){}};
  r.onsuccess=()=>{
   const d=r.result;
   if(done){d.close();return}
   d.onversionchange=()=>{try{d.close()}catch(e){}SG.db=null};d.onclose=()=>{SG.db=null};fin(d)
  };
  r.onerror=r.onblocked=()=>fin(null)
 }catch(e){fin(null)}}
 // Continue using previously installed stores without duplicating save slots.
 const prior="republic";
 try{
  if(typeof db.databases!=="function")return connect(prior);
  db.databases().then(rows=>connect(rows.some(d=>d.name==="federalis")?"federalis":rows.some(d=>d.name===prior)?prior:"federalis"),()=>fin(null));
 }catch(e){fin(null)}
}
// Keep both copies as seen at confirmation. Another tab can finish a transaction
// before its smaller localStorage description changes.
function sgStamp(k){
 try{return {where:localStorage.getItem("rpw"+k),meta:localStorage.getItem("rpm"+k),local:localStorage.getItem("rps"+k)}}
 catch(e){return null}
}
function sgMatches(k,expected){
 if(!expected)return true;
 const now=sgStamp(k);
 return !!now&&expected.where===now.where&&expected.meta===now.meta&&expected.local===now.local
}
function sgInspect(k,cb){
 const expected=sgStamp(k);
 if(!expected)return cb(null);
 sgDb(db=>{
  if(!db)return cb(expected.local!=null&&expected.where!=="db"?expected:null);
  try{
   const request=db.transaction("saves","readonly").objectStore("saves").get(k);
   request.onsuccess=()=>{
    expected.stored=request.result;
    cb(sgMatches(k,expected)?expected:null)
   };
   request.onerror=()=>cb(null)
  }catch(e){cb(null)}
 })
}
const lsDel=k=>{try{if(localStorage.removeItem)localStorage.removeItem(k);else localStorage.setItem(k,"")}catch(e){}};
// A save offered for an empty slot must still be a creation when its turn comes.
function sgPut(k,text,meta,done,createOnly=false,expected=null){
 k=String(k);
 const describe=()=>{try{if(meta)localStorage.setItem("rpm"+k,JSON.stringify(meta));else lsDel("rpm"+k)}catch(e){lsDel("rpm"+k)}};
 const local=()=>{
  if(!sgMatches(k,expected)||(createOnly&&!sgVacant(k)))return done(false,"",sgConflict());
  try{localStorage.setItem("rps"+k,text);localStorage.setItem("rpw"+k,"ls")}
  catch(e){return done(false,"",e)}
  SG.recovered.delete(k);describe();done(true,"ls")
 };
 sgDb(db=>{
  if(!db){
   if(expected&&expected.stored!=null||createOnly&&SG.bad)return done(false,"",sgConflict());
   return local()
  }
  if(!sgMatches(k,expected)||(createOnly&&!sgVacant(k)))return done(false,"",sgConflict());
  let finished=false;
  const ok=()=>{
   if(finished)return;finished=true;
   // The menu must still be able to find the slot after reloading.
   try{localStorage.setItem("rpw"+k,"db")}catch(e){SG.recovered.add(k);return done(false,"",e)}
   SG.recovered.delete(k);lsDel("rps"+k);describe();done(true,"db")
  };
  const bad=e=>{
   if(finished)return;finished=true;
   if(createOnly&&e&&e.name==="ConstraintError"){SG.recovered.add(k);return done(false,"",sgConflict())}
   if(createOnly||expected)return done(false,"",e);
   local()
  };
  try{
   const tx=db.transaction("saves","readwrite"),slots=tx.objectStore("saves");
   if(expected){
    const request=slots.get(k);
    request.onsuccess=()=>{
     if(expected.stored!==request.result||!sgMatches(k,expected))return bad(sgConflict());
     try{slots.put(text,k)}catch(e){bad(e)}
    }
   }else if(createOnly)slots.add(text,k);
   else slots.put(text,k);
   tx.oncomplete=ok;
   tx.onerror=tx.onabort=ev=>bad(ev&&ev.target&&ev.target.error||tx.error)
  }catch(e){bad(e)}
 })
}
// read one slot: cb(text|null). Looks where rpw says, then in the other place, so nothing saved by an older version is lost.
function sgGet(k,cb){
 k=String(k);
 if(sgPending(k)){(SG.reads[k]||=[]).push(cb);return}
 const w=(()=>{try{return localStorage.getItem("rpw"+k)}catch(e){return null}})(),fromLs=()=>{try{return localStorage.getItem("rps"+k)}catch(e){return null}};
 if(w!="db"){const old=fromLs();if(old!=null)return cb(old)}
 sgDb(db=>{if(!db)return cb(fromLs());let fin=0;const f=t=>{if(!fin){fin=1;cb(t!=null?t:fromLs())}};try{const r=db.transaction("saves","readonly").objectStore("saves").get(k);r.onsuccess=()=>f(r.result);r.onerror=()=>f(null)}catch(e){f(null)}})}
// Read keys only. Missing local hints must not hide an archive after a quota error.
function sgDiscover(){
 sgDb(db=>{
  if(!db)return;
  try{
   const req=db.transaction("saves","readonly").objectStore("saves").getAllKeys();
   req.onsuccess=()=>{
    let changed=false;
    for(const k of req.result){
     if(["A","1","2","3"].includes(k)&&!sgHas(k)&&!sgPending(k)){
      SG.recovered.add(k);changed=true
     }
    }
    if(changed&&MN.on&&["main","load","ask"].includes(MN.v))render()
   }
  }catch(e){/* Keep any slots already listed by local storage. */}
 })
}
function sgHas(k){if(SG.recovered.has(k))return true;try{return localStorage.getItem("rpw"+k)=="db"||localStorage.getItem("rpm"+k)!=null||localStorage.getItem("rps"+k)!=null}catch(e){return false}}
// Serialize writes. A waiting read observes the last queued snapshot or its failure,
// never an older local copy while a new database transaction is still pending.
function sgSave(k,text,meta,cb,createOnly=false,expected=null){
 k=String(k);
 if(SG.busy){SG.pend[k]={text,meta,cb,createOnly,expected};return}
 SG.busy=1;SG.writing=k;const t0=Date.now();
 sgPut(k,text,meta,(ok,w,e)=>{
  SG.writing=null;
  try{
   cb(ok,w,e,Date.now()-t0);
   if(!SG.pend[k]&&SG.reads[k]){
    const waiting=SG.reads[k];delete SG.reads[k];
    for(const read of waiting)read(ok?text:null,!ok)
   }
  }finally{
   SG.busy=0;
   const n=Object.keys(SG.pend)[0];
   if(n){const x=SG.pend[n];delete SG.pend[n];sgSave(n,x.text,x.meta,x.cb,x.createOnly,x.expected)}
  }
 },createOnly,expected)
}
function sgWhy(e){
 const t=e&&((e.name||"")+" "+(e.message||""));
 if(t&&t.includes("slot is no longer available"))return e.message;
 return t&&/quota|storage|full|space/i.test(t)?"Browser storage is full.":"The browser would not store this save."
}
function sgFail(k,e,quiet,seq=++SG.seq){
 if(SG.err&&SG.err.seq>seq)return;
 const first=!SG.err;SG.err={k,why:sgWhy(e),q:G&&G.n?G.n.q:0,seq};
 if(first||!quiet||MN.on){msg=SG.err.why+" Your career is still open. Export a file to keep a copy.";render()}
}
function sgAlert(){
 const failed=SG.exportError?`<div role="alert" class="sgalert">${esc(SG.exportError)}</div>`:"";
 const previous=failed+SG.backups.map(item=>`<div class="sgalert" role="alert">Saving ${esc(item.name)} failed. ${esc(item.why)} Keep a copy before closing.
  <button class="s" onclick="exportBackup(${item.seq})">Export previous career</button>
  ${item.exported?`<button class="s" onclick="dismissBackup(${item.seq})">I have a copy</button>`:""}</div>`).join("");
 if(!SG.err||SG.err.previous||!G)return previous;
 const k=SG.err.k;
 return previous+`<div class="sgalert" role="alert"><b>This game is not being saved.</b> ${esc(SG.err.why)} ${k==="A"?"Autosave failed.":"Slot "+esc(k)+" could not be saved."} Keep this page open until you have a copy.
  <button class="s" onclick="exportSave()">Export file now</button>
  <button class="s" onclick="mnGo('load')">Choose a slot</button></div>`
}
function sgNote(){const l=SG.last;return l?`Last save: slot ${l.k=="A"?"A (autosave)":l.k}, ${(l.n/1e6).toFixed(1)} MB, ${l.where=="db"?"in the browser database":"in browser storage"}, ${l.ms} ms.`:""}
