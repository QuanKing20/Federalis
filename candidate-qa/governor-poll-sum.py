import sys,json,statistics as S
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.startswith('{')]
rows=[r for r in rows if r.get('P')]
# two-party share for the player's party (D share if D)
def pub(r): return 100*r['P']['you']/(r['P']['you']+r['P']['opp'])
def mine(r): return r['sh'] if r['me']=='D' else 100-r['sh']  # res.sh is the Democratic two-party share
errs=[];miss=[];big=0;bigl=0
for r in rows:
    # player's published share vs player's result share
    p=pub(r); res=mine(r); e=res-p
    errs.append(e)
    lead=2*(p-50)
    if lead>=10:
        big+=1
        if res<50: bigl+=1
n=len(rows);m=S.mean(errs)
print(f"races with a published poll: {n}")
print(f"mean signed miss (result minus poll, player's two-party points): {m:+.2f}; mean absolute miss {S.mean(abs(e) for e in errs):.2f}; sd {S.pstdev(errs):.2f}")
print(f"margin miss (twice the share miss): mean absolute {2*S.mean(abs(e) for e in errs):.1f}")
print(f"polls showing the player ahead by 10+ points: {big}; lost anyway: {bigl}")
lost_lead=[r for r in rows if 2*(pub(r)-50)>=2*r['P']['moe']*0+0 and False]
hid={}
for r in rows:
    pr=r.get('PRE')
    if not pr: continue
    for k in set(pr['a'])|set(pr['b']):
        d=pr['b'].get(k,0)-pr['a'].get(k,0)
        hid.setdefault(k,[]).append(d)
print("what the last pre-election poll could not see (full model minus poll model, points of share, D-signed; mean absolute, sd):")
for k,v in sorted(hid.items(),key=lambda kv:-S.mean(abs(x) for x in kv[1])):
    if S.mean(abs(x) for x in v)>0.05: print(f"  {k:22s} {S.mean(abs(x) for x in v):.2f}  sd {S.pstdev(v):.2f}  n {len(v)}")
