const fs=require("fs"),path=require("path"),cp=require("child_process"),crypto=require("crypto");
// node tools/build-ensemble.cjs <directory of original WAVs> <new.ogg> [ffmpeg]
// Inputs use the original subdirectories in docs/ensemble-sources.json.
const rows=require("../docs/ensemble-sources.json").notes;
const [source,dest,ff="ffmpeg"]=process.argv.slice(2);
if(!source||!dest||fs.existsSync(dest))throw Error("Supply source directory and an unused output path");
const rate=48000, seconds=4,slot=seconds*rate, raw=Buffer.alloc(rows.length*slot*2);
for(const [index,row] of rows.entries()){
 const b=fs.readFileSync(path.join(source,row.path));
 if(crypto.createHash("sha256").update(b).digest("hex")!==row.sha256)throw Error("Source changed "+row.path);
 let pos=12;
 while(b.toString('ascii',pos,pos+4)!=='fmt ')pos+=8+b.readUInt32LE(pos+4);
 let channels=b.readUInt16LE(pos+10),hz=b.readUInt32LE(pos+12),bytes=b.readUInt16LE(pos+22)/8;
 while(b.toString('ascii',pos,pos+4)!=='data')pos+=8+b.readUInt32LE(pos+4);
 const length=Math.min(slot+rate,b.readUInt32LE(pos+4)/(bytes*channels)*rate/hz|0);
 const data=new Float32Array(length);
 function read(j){let offset=pos+8+j*channels*bytes;return (b.readIntLE(offset,bytes)+b.readIntLE(offset+(channels-1)*bytes,bytes))/2**(8*bytes)}
 for(let j=0;j<length-2;j++){
  let u=j*hz/rate,k=Math.floor(u);data[j]=read(k)*(1-(u-k))+read(k+1)*(u-k);
 }
 let peak=0;for(const v of data)peak=Math.max(peak,Math.abs(v));
 let start=Math.max(0,data.findIndex(v=>Math.abs(v)>.065*peak)-320);
 let a=data.subarray(start,start+slot);
 let maxRMS=0;
 for(let k=0;k<a.length;k+=3200){let sum=0;for(let j=k;j<k+3200&&j<a.length;j++)sum+=a[j]*a[j];maxRMS=Math.max(maxRMS,Math.sqrt(sum/3200))}
 const gain=Math.min(.85/peak,.19/maxRMS);
 for(let j=0;j<a.length;j++)raw.writeInt16LE(Math.round(32767*gain*a[j]*Math.min(1,j/75,(a.length-j)/3200)),2*(slot*index+j));
}
const ogg=cp.execFileSync(ff,['-v','error','-f','s16le','-ar',String(rate),'-ac','1','-i','-','-c:a','libvorbis','-q:a','6','-f','ogg','-'],{input:raw,maxBuffer:16000000});
fs.writeFileSync(dest,ogg,{flag:"wx"});
