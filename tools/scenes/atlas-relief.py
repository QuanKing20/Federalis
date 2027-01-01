#!/usr/bin/env python3
"""Rivers, lakes and mountain hatching for the Nation page's atlas sheet, from Natural Earth (public domain, 1:50m).
Terms: https://www.naturalearthdata.com/about/terms-of-use/ (opened 2027-01-01).
Files: https://github.com/nvkelso/natural-earth-vector/tree/master/geojson  ne_50m_rivers_lake_centerlines, ne_50m_lakes, ne_50m_geography_regions_polys
Run: python3 tools/scenes/atlas-relief.py <folder with the three .json files>   (writes desktop-preview/src/atlasrelief.js)
Projection: the same Albers conic the state shapes use (us-atlas, 975x610: parallels 29.5 and 45.5, scale 1300, centered on 38.7N 96.6W)."""
import json,math,sys,os
D=sys.argv[1];r=math.radians
p1,p2=r(29.5),r(45.5);n=(math.sin(p1)+math.sin(p2))/2;C=math.cos(p1)**2+2*n*math.sin(p1)
rho=lambda la:math.sqrt(C-2*n*math.sin(r(la)))/n
def raw(lo,la):
    t=n*r(lo+96);return rho(la)*math.sin(t),-rho(la)*math.cos(t)
x0,y0=raw(-96.6,38.7)
def pj(lo,la):
    x,y=raw(lo,la);return 487.5+1300*(x-x0),305-1300*(y-y0)
if __name__=="__main__":
    a=pj(-109.05,41);assert abs(a[0]-277.1)<1.5 and abs(a[1]-237.2)<1.5,a   # the northwest corner of Colorado, as in mapdata.js
    L=lambda f:json.load(open(os.path.join(D,f+".json")))["features"]
    US=lambda p:-125<p[0]<-66 and 24.5<p[1]<49.6
    def line(c,step=2.2):
        o=[];last=None
        for i,p in enumerate(c):
            if not US(p):
                if o and o[-1]!="|":o.append("|")
                last=None;continue
            q=pj(*p[:2])
            if last and math.dist(q,last)<step and i<len(c)-1:continue
            o.append(("M" if last is None else "L")+f"{q[0]:.0f} {q[1]:.0f}");last=q
        return "".join(x for x in o if x!="|")
    KEEP={"Mississippi","Missouri","Ohio","Colorado","Rio Grande","Columbia","Snake","Arkansas","Platte","N. Platte","North Platte","Tennessee","Red","Yellowstone","Sacramento","San Joaquin","Green","Brazos","Pecos","Hudson","Savannah","Illinois","Susquehanna","Potomac","Cumberland","Wabash","Canadian"}
    riv=[];names=set()
    for f in L("ne_50m_rivers_lake_centerlines"):
        g=f["geometry"]
        if not g:continue
        nm=f["properties"].get("name") or ""
        cs=g["coordinates"] if g["type"]=="MultiLineString" else [g["coordinates"]]
        if not any(US(p) for c in cs for p in c) or nm not in KEEP:continue
        names.add(nm);riv+= [line(c) for c in cs]
    lak=[];ln=set()
    for f in L("ne_50m_lakes"):
        nm=f["properties"].get("name") or "";g=f["geometry"]
        if nm not in("Lake Superior","Lake Michigan","Lake Huron","Lake Erie","Lake Ontario","Great Salt Lake","Lake Okeechobee","Lake Champlain"):continue
        ln.add(nm);ps=g["coordinates"] if g["type"]=="MultiPolygon" else [g["coordinates"]]
        for P in ps: 
            q=[pj(*p[:2]) for p in P[0]];o=[q[0]]
            for z in q:
                if math.dist(z,o[-1])>1.8:o.append(z)
            lak.append("M"+"L".join(f"{x:.0f} {y:.0f}" for x,y in o)+"z")
    def inside(p,ring):
        c=False;j=len(ring)-1
        for i in range(len(ring)):
            a,b=ring[i],ring[j]
            if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]:c=not c
            j=i
        return c
    mt=[];mn=set();seen=[]
    for f in L("ne_50m_geography_regions_polys"):
        pr={k.lower():v for k,v in f["properties"].items()}
        if "range" not in str(pr.get("featurecla","")).lower():continue
        g=f["geometry"];ps=g["coordinates"] if g["type"]=="MultiPolygon" else [g["coordinates"]]
        for P in ps:
            ring=P[0];k=0
            la=25.2
            while la<49:
                lo=-124.6+(k%2)*.62
                while lo<-67:
                    if inside((lo,la),ring):
                        q=pj(lo,la)
                        if all(math.dist(q,s)>13 for s in seen):seen.append(q);mn.add(pr.get("name"))
                    lo+=1.24
                la+=.62;k+=1
    mt="".join(f"M{x-5:.0f} {y+3:.0f}l5-8 5 8m-4-6l3 7" for x,y in seen)
    print("rivers",sorted(names));print("lakes",sorted(ln));print("ranges",sorted(map(str,mn)),len(seen))
    out=os.path.join(os.path.dirname(__file__),"../../desktop-preview/src/atlasrelief.js")
    open(out,"w").write("// Made by tools/scenes/atlas-relief.py from Natural Earth (public domain): rivers, lakes and mountain ranges on the map's own projection. Drawing only.\nconst ATLAS_RELIEF="+json.dumps({"r":"".join(riv),"l":"".join(lak),"m":mt},separators=(",",":"))+";\n")
    print(os.path.getsize(out))
