import base64,glob,os,sys,re
PAL=dict(D=["#0e243e","#2c5c86","#9dbccc","#f0e6d6","#c6d3d3"],R=["#381218","#9c2c2c","#e09e86","#f3ead6","#e5cdb7"],N=["#26222e","#605468","#b0a4a0","#f2ead8","#d6d0c6"])
f=lambda k,i:" ".join("%.3f"%(int(c[1+2*i:3+2*i],16)/255) for c in PAL[k][:4])
F="".join('<filter id="%s" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feComponentTransfer>%s</feComponentTransfer></filter>'%(k.lower(),"".join('<feFunc%s type="table" tableValues="%s"/>'%(c,f(k,i)) for i,c in enumerate("RGB"))) for k in PAL)
S="rect{fill:%s}image{filter:url(#n)}"%PAL["N"][4]+"".join("#%s:target~rect{fill:%s}#%s:target~image{filter:url(#%s)}"%(k,PAL[k][4],k,k.lower()) for k in "DR")
def wrap(b):return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="600" viewBox="0 0 480 600"><style>%s</style>%s<g id="D"/><g id="R"/><g id="N"/><rect width="480" height="600"/><image width="480" height="600" href="data:image/webp;base64,%s"/></svg>\n'%(S,F,base64.b64encode(b).decode())
if __name__=="__main__":
    O='/home/user/posters/desktop-preview/assets/posters/'
    for p in glob.glob(O+'*.webp'):
        open(p[:-5]+'.svg','w').write(wrap(open(p,'rb').read()));os.remove(p)
