// Run from the checkout root with Playwright Chromium. Writes review WAVs
// outside the runtime. These are synthesis references, not the Sound recordings.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {chromium}=require("playwright");
const source=fs.readFileSync("desktop-preview/src/score.js","utf8");
const dir=process.argv[2];
assert(dir,"Supply an output directory");
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage();
    for(const [name,bars,tempo,phases] of [
      ["Federalis",48,76,null],
      ["Election-night",16,96,["opening","opening","count","count","late","late","close","turn","close","late","count","close","final","final","final","final"]],
      ["election-desk",6,96,["opening","count","late","close","turn","opening"]]
    ]){
      const rate=44100,seconds=bars*240/tempo+2;
      const result=await p.evaluate(async({source,bars,rate,seconds,phases})=>{
        const ctx=new OfflineAudioContext(2,Math.ceil(rate*seconds),rate);
        const marker='  function pause() {';
        if(!source.includes(marker))throw Error("Score entry moved");
        const code=source.replace(marker,`
          build(); master.gain.value=.85;
          bus=engine.createGain();bus.connect(master);bus.connect(room);
          current=phases?countPiece:menuPiece;
          at=.05;
          for(step=0;step<bars*8;step++){
            const bar=Math.floor(step/8);
            mix=phases?.[bar]||"";
            current.play(bar,step%8,.82+.14*Math.sin(step*Math.PI/32));
            at+=30/current.bpm;
          }
          master.gain.setValueAtTime(.85,at-.3);
          master.gain.linearRampToValueAtTime(0,seconds-.05);
          return;
        `+marker);
        Function("window","bars","phases","seconds",code)({
          document, AudioContext:function(){return ctx;}
        },bars,phases,seconds);
        const audio=await ctx.startRendering(),left=audio.getChannelData(0),right=audio.getChannelData(1);
        let peak=0,sum=0,mono=0;
        const pcm=new Int16Array(audio.length*2);
        for(let i=0;i<audio.length;i++){
          const l=left[i],r=right[i];
          peak=Math.max(peak,Math.abs(l),Math.abs(r));sum+=l*l+r*r;mono+=(l+r)**2/4;
          pcm[2*i]=Math.round(32767*l);pcm[2*i+1]=Math.round(32767*r);
        }
        window.data=new Uint8Array(pcm.buffer);
        return {peak,rms:Math.sqrt(sum/pcm.length),mono:Math.sqrt(mono/audio.length),bytes:data.length};
      },{source,bars,rate,seconds,phases});
      console.log(name,seconds,result);
      assert(result.peak<.95 && result.rms>.01 && result.mono>result.rms*.7);
      const wav=Buffer.alloc(44+result.bytes);
      wav.write("RIFF");wav.writeUInt32LE(wav.length-8,4);wav.write("WAVEfmt ",8);
      wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);
      wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);
      wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write("data",36);
      wav.writeUInt32LE(result.bytes,40);
      for(let i=0;i<result.bytes;i+=1048576){
        const encoded=await p.evaluate(start=>{
          let s="";
          for(let j=start;j<start+1048576;j+=32768)
            s+=String.fromCharCode(...data.subarray(j,j+32768));
          return btoa(s);
        },i);
        Buffer.from(encoded,"base64").copy(wav,44+i);
      }
      fs.writeFileSync(path.join(dir,name+".wav"),wav);
    }
  }finally{await browser.close();}
})();
