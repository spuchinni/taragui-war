#!/usr/bin/env python3
"""Compacta las fotos del suelo (Poly Haven y ambientCG, CC0) a img/suelo/capas.webp y capas_n.webp.
Uso: python3 -I fotos.py <carpeta con los jpg de 1K> <img/suelo>
Las dos son una tira vertical de 5 capas de 1024×1024: tierra, pasto, arena, roca, barro (mismo orden que js/eras/suelo-relieve.js).
  capas   = color dividido por su promedio (.5 = igual): se multiplica por el color del mapa pintado
  capas_n = relieve en R y G (normal X e Y, estilo OpenGL) y altura en B"""
import sys
import numpy as np
from PIL import Image, ImageFilter
S,D=sys.argv[1:3]; N=1024
CAPAS=[('brown_mud_dry_diff','brown_mud_dry_nor_gl','brown_mud_dry_disp',.6),('Grass004_Color','Grass004_NormalGL','Grass004_Displacement',.75),
       ('dense_sand_diff','dense_sand_nor_gl','dense_sand_disp',.6),('Rock030_Color','Rock030_NormalGL','Rock030_Displacement',.45),('brown_mud_03_diff','brown_mud_03_nor_gl','brown_mud_03_disp',.5)]
op=lambda f,m='RGB':np.asarray(Image.open(f'{S}/{f}.jpg').convert(m).resize((N,N),Image.LANCZOS),float)
col=[]; nor=[]
for c,n,h,tono in CAPAS:
    a=op(c); g=a.mean(2,keepdims=True); a=a*tono+g*(a.mean((0,1))/g.mean())*(1-tono)                  # tono propio de la foto, a medias
    # sin las manchas grandes: repetidas se notan
    b=np.asarray(Image.fromarray(np.tile(np.clip(a,0,255).astype('uint8'),(3,3,1))).filter(ImageFilter.GaussianBlur(N/7)),float)[N:2*N,N:2*N]
    a=a/(b*.75+a.mean((0,1))*.25); a/=a.mean((0,1)); col.append(np.clip(a*127.5,0,255))
    q=op(n).copy(); z=op(h,'L'); lo,hi=np.percentile(z,(1,99)); q[...,2]=np.clip((z-lo)/(hi-lo),0,1)*255; nor.append(q)
    print(c,'alturas',lo,hi)
for l,f,q in ((col,'capas',72),(nor,'capas_n',78)): Image.fromarray(np.concatenate(l).astype('uint8')).save(f'{D}/{f}.webp',quality=q,method=6)
