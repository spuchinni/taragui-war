#!/usr/bin/env python3
"""Compacta las fotos de casas y árboles (ambientCG, CC0) a img/casas/capas.webp y capas_n.webp.
Uso: python3 -I fotos.py <carpeta con los jpg de 1K> <img/casas>
Tira vertical de 6 capas de 512×512, en el orden de js/eras/casas-relieve.js: revoque, ladrillo, teja, corteza, tablas, piedra.
  capas   = color dividido por su promedio (.5 = igual): se multiplica por el color que ya tiene cada casa o árbol
  capas_n = relieve en R y G (normal X e Y, estilo OpenGL) y altura en B"""
import sys
import numpy as np
from PIL import Image, ImageFilter
S,D=sys.argv[1:3]; N=512
CAPAS=[('PaintedPlaster017',.3),('Bricks090',.75),('RoofingTiles007',.55),('Bark001',.4),('Planks012',.5),('Bricks076A',.5)]
op=lambda f,m='RGB':np.asarray(Image.open(f'{S}/{f}.jpg').convert(m).resize((N,N),Image.LANCZOS),float)
col=[]; nor=[]
for n,tono in CAPAS:
    a=op(n+'_Color'); g=a.mean(2,keepdims=True); a=a*tono+g*(a.mean((0,1))/g.mean())*(1-tono)
    b=np.asarray(Image.fromarray(np.tile(np.clip(a,0,255).astype('uint8'),(3,3,1))).filter(ImageFilter.GaussianBlur(N/6)),float)[N:2*N,N:2*N]
    a=a/(b*.7+a.mean((0,1))*.3); a/=a.mean((0,1)); col.append(np.clip(a*127.5,0,255))   # sin manchas grandes: repetidas se notan
    q=op(n+'_NormalGL').copy(); z=op(n+'_Displacement','L'); lo,hi=np.percentile(z,(1,99)); q[...,2]=np.clip((z-lo)/max(1,hi-lo),0,1)*255; nor.append(q)
for l,f,c in ((col,'capas',74),(nor,'capas_n',80)): Image.fromarray(np.concatenate(l).astype('uint8')).save(f'{D}/{f}.webp',quality=c,method=6)
