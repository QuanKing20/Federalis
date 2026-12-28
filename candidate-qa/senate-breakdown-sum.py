import sys,json,collections
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.startswith('{')]
def bucket(x): return 'lean against you (< -8)' if x<-8 else 'lean for you (> +8)' if x>8 else 'even (-8..+8)'
def seat(r): return 'open seat' if not r['runs'] or not r['hasSeat'] else ('sitting senator of your party runs' if r['same'] else 'sitting senator of the other party runs')
for key,name in [(lambda r:r['office'],'by office held'),(seat,'by seat'),(lambda r:bucket(r['lean']),'by state lean'),(lambda r:(r['office'],seat(r)),'office x seat')]:
    g=collections.defaultdict(lambda:[0,0,0])
    for r in rows:
        a=g[key(r)];a[0]+=1;a[1]+=r['nom'];a[2]+=r['win']
    print('==',name)
    for k,(n,nm,w) in sorted(g.items(),key=str):
        print(f"  {str(k):70s} races {n:3d}  nominee {nm:3d} ({100*nm/n:3.0f}%)  won {w:3d} ({100*w/n:3.0f}% of races, {100*w/max(1,nm):3.0f}% of nominees)")
