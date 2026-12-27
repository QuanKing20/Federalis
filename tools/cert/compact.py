"""Reproducible single-extraction player build. Run at repository root."""
import json, sys, zipfile, stat
from pathlib import Path
from package import ROOT, PROFILE, INVENTORY, sources, digest, check

DATA = "Republic.dat"
LAUNCH = PROFILE+"launch.cjs"

def compact(out):
    expected=sources()
    inv=json.loads((ROOT/INVENTORY).read_bytes())
    sizes=[(ROOT/k).stat().st_size for k in inv]
    launcher=(ROOT/LAUNCH).read_text(encoding='utf8')
    adapter=Path(__file__).with_name("compact-reader.txt").read_text(encoding="utf8")
    launcher=launcher.replace("for(const [name,{bytes}] of files){", "for(const [name,file] of files){").replace("const css=bytes.toString", "const css=file.bytes.toString")
    check("const css=file.bytes.toString" in launcher and "for(const [name,file] of files)" in launcher,"check dependency scanner")
    start=launcher.index(' for (const [name, digest] of Object.entries(manifest))')
    end=launcher.index(' // A valid inventory',start)
    launcher=launcher[:start]+adapter.replace("/*SIZES*/",json.dumps(sizes,separators=(',',':')))+launcher[end:]
    # Read one verified response buffer per request, including HEAD.
    old='res.writeHead(200,{...security,"Content-Type":file.type,"Content-Length":file.bytes.length});res.end(req.method==="HEAD"?undefined:file.bytes)'
    check(launcher.count(old)==1,'review HTTP handler before packaging')
    launcher=launcher.replace(old,'const bytes=file.bytes;'+old.replace('file.bytes','bytes'))
    loose={k:(ROOT/k).read_bytes() for k in expected if k not in inv or k.endswith('.txt')}
    loose[LAUNCH]=launcher.encode()
    def entry(k):
        info=zipfile.ZipInfo(k)
        info.create_system=3
        info.external_attr=(stat.S_IFREG|0o644)<<16
        return info
    with zipfile.ZipFile(out,'x') as z:
        for k in sorted(loose):
            z.writestr(entry(k),loose[k])
        with z.open(entry(DATA),'w') as stream:
            for k in inv:
                stream.write((ROOT/k).read_bytes())
    with zipfile.ZipFile(out) as z:
        check(sorted(z.namelist())==sorted([*loose,DATA]),'extra entries')
        for k,b in loose.items():
            check(z.read(k)==b,k)
        with z.open(DATA) as stream:
            for (k,h),n in zip(inv.items(),sizes):
                check(digest(stream.read(n))==h,k)
            check(not stream.read(1),'trailing data')
    if len(sys.argv)>2:
        Path(sys.argv[2]).write_text(digest(loose[LAUNCH]),encoding="ascii")
    print(json.dumps(dict(files=len(loose)+1,resources=len(inv),bytes=out.stat().st_size,
                          sha256=digest(out.read_bytes()),inventory=digest(loose[INVENTORY]))))

if __name__=='__main__':
    compact(Path(sys.argv[1]))
