// Render the actual desktop instruments and selected passages for listening QA.
// node tools/audition-ensemble.cjs <output.pcm> (stereo s16le at 32000 Hz).
const fs=require("node:fs"), assert=require("node:assert/strict"),{chromium}=require("playwright");
const score=fs.readFileSync("desktop-preview/src/score.js","utf8");
const bank=fs.readFileSync("desktop-preview/assets/audio/ensemble.ogg").toString("base64");
const order=[["Elections","canvass"],["Legislature","desk"],["Executive","oath"],["State","river"],
  ["News","edition"],["People","porch"],["History","hours"],["Courts","chambers"],["Office","record"]];
(async()=>{
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage();
    const result=await p.evaluate(async({score,bank,order})=>{
      const rate=32000, duration=12, ctx=new OfflineAudioContext(2,order.length*duration*rate,rate);
      const library=await ctx.decodeAudioData(Uint8Array.from(atob(bank),c=>c.charCodeAt(0)).buffer);
      const marker="  function pause() {";
      const code=score.replace(marker,`
        build(); master.gain.value=1;ensemble=library;
        if(Math.abs(ensemble.duration-slots*4)>.03)throw Error("Wrong sample bank");
        for(const [i,[screen,name]] of order.entries()){
          scene=screen;
          current=name==="desk"?legislaturePiece:pieces[name];
          nextTexture="floor";
          texture="floor";
          at=i*duration+.03;
          const until=(i+1)*duration;
          bus=engine.createGain();bus.connect(master);bus.connect(room);
          bus.gain.setValueAtTime(1,until-1.2);
          bus.gain.linearRampToValueAtTime(0,until-.1);
          for(step=16*current.beats;at<until-.6;step++){
            const bar=Math.floor(step/current.beats), beat=step%current.beats;
            const shape=.82+.14*Math.sin(step*Math.PI/(4*current.beats));
            current.play(bar,beat,shape);
            counterline(bar,beat,shape);
            at+=30/current.bpm;
          }
        }
        return;
      `+marker);
      Function("window","library","order","ST","duration",code)({document, AudioContext:function(){return ctx}},library,order,{soundtrack:"auto"},duration);
      const audio=await ctx.startRendering(),l=audio.getChannelData(0),r=audio.getChannelData(1);
      const data=new Int16Array(2*audio.length),stats=[];
      for(const [i,[screen]] of order.entries()){
        let peak=0,sum=0,mono=0;
        for(let j=i*duration*rate;j<(i+1)*rate*duration;j++){
          peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));
          sum+=(l[j]**2+r[j]**2)/2;mono+=((l[j]+r[j])/2)**2;
          data[2*j]=Math.round(l[j]*32767);data[2*j+1]=Math.round(r[j]*32767);
        }
        stats.push({screen,peak,rms:Math.sqrt(sum/(rate*duration)),mono:Math.sqrt(mono/sum)});
      }
      const bytes=new Uint8Array(data.buffer),chunks=[];
      for(let i=0;i<bytes.length;i+=32768)chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+32768))));
      return {stats,chunks};
    },{score,bank,order});
    console.table(result.stats);
    assert(result.stats.every(s=>s.peak<.95 && s.rms>.004 && s.mono>.7));
    fs.writeFileSync(process.argv[2],Buffer.concat(result.chunks.map(x=>Buffer.from(x,"base64"))));
  }finally{await browser.close()}
})();
