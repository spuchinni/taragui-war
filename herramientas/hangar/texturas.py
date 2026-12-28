#!/usr/bin/env python3
"""Compacta las texturas del hangar (Poly Haven, CC0) a img/hangar/*.webp.
Uso: python3 -I texturas.py <carpeta con los *_diff.jpg, *_nor_gl.jpg y *_rough.jpg de 1K> <img/hangar>
  x.webp   = color          x_n.webp = relieve en R y G (normal X e Y) y rugosidad en B
  pintura  = en gris (1,0 del color = .5): se multiplica por el color de cada cosa;  sucio = manchas grandes en gris"""
import sys
import numpy as np
from PIL import Image
S,D=sys.argv[1:3]
op=lambda f,m='RGB',n=1024:Image.open(f'{S}/{f}.jpg').convert(m).resize((n,n),Image.LANCZOS)
def guarda(a,n,q): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'{D}/{n}.webp',quality=q,method=6)
for k,f,q in [('piso','concrete_floor_worn_001',80),('ladrillo','factory_brick',72),('chapa','corrugated_iron',70),('madera','brown_planks_09',74)]:
    op(f+'_diff').save(f'{D}/{k}.webp',quality=q,method=6)
    n=np.asarray(op(f+'_nor_gl')).copy(); n[...,2]=np.asarray(op(f+'_rough','L')); guarda(n,k+'_n',74)
g=np.asarray(op('green_metal_rust_diff'),float); base=np.median(g,(0,1)); guarda(g/base*128,'pintura',76)
n=np.asarray(op('green_metal_rust_nor_gl')).copy(); n[...,2]=np.asarray(op('green_metal_rust_rough','L')); guarda(n,'pintura_n',74)
s=np.asarray(op('garage_floor_diff','L',512),float); s=(s-s.mean())/s.std(); guarda(np.repeat((128+s*38)[...,None],3,2),'sucio',76)
