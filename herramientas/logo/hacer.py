# Logo de TaraWar (30/12/2026): la chapa celeste y blanca de la portada, hecha por código.
# Uso: python3 hacer.py anton.ttf salida.png   (letra Anton, licencia OFL: npm pack @fontsource/anton, woff2 pasado a ttf con fontTools)
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
W,H=1800,900; R=np.random.default_rng(7)
def ruido(*es):
    o=np.zeros((H,W))
    for e,a in es:
        n=nd.gaussian_filter(R.standard_normal((H,W)),e); o+=a*n/n.std()
    return o
def masc(f):
    m=Image.new('L',(W*2,H*2),0); f(ImageDraw.Draw(m)); return np.asarray(m.resize((W,H),Image.LANCZOS))/255.
P=lambda L:[(x*2,y*2) for x,y in L]
def bisel(m,w):                       # alto 0..1 con el borde redondeado
    d=np.clip(nd.distance_transform_edt(m>.5)/w,0,1); return np.sqrt(1-(1-d)**2)
def luz(h,k,amb=.42):                 # luz desde arriba a la izquierda + brillo
    gy,gx=np.gradient(h*k); n=1/np.sqrt(gx**2+gy**2+1); l=np.array([-.42,-.68,.6]); l/=np.linalg.norm(l)
    d=np.clip((-gx*l[0]-gy*l[1]+l[2])*n,0,None); q=np.array([l[0],l[1],l[2]+1]); q/=np.linalg.norm(q)
    s=np.clip((-gx*q[0]-gy*q[1]+q[2])*n,0,None); return amb+d*.95, s
def mez(a,b,m): return a*(1-m[...,None])+b*m[...,None]
col=lambda *c:np.ones((H,W,3))*np.array(c)/255.
# chapa: silueta de la portada, simétrica
mit=[(900,96),(1030,96),(1058,128),(1330,150),(1360,176),(1590,214),(1716,300),(1716,612),(1610,706),(1350,770),(1318,800),(1090,826),(1062,852),(900,852)]
sil=mit+[(W-x,y) for x,y in mit[::-1]]
pl=masc(lambda d:d.polygon(P(sil),fill=255)); D=nd.distance_transform_edt(pl>.5)
Y,X=np.mgrid[0:H,0:W]
man=ruido((60,1),(18,.6),(5,.35)); fino=ruido((1,1),(2.2,.8)); med=ruido((7,1),(3,.5))
c=np.where(((Y>292)&(Y<664))[...,None],col(232,231,221),col(104,166,212))
c*=(1+.05*man+.028*fino)[...,None]
borde=np.clip(1-D/70,0,1)
ox=1/(1+np.exp(-(med+man*.7+borde*2.6-2.9)*3)); c=mez(c,col(92,54,34)*(1+.2*med+.1*fino)[...,None],np.clip(ox,0,1)*.9)      # óxido, más cerca del borde
pel=1/(1+np.exp(-(ruido((4,1),(12,.7))-2.75)*6)); c=mez(c,col(150,150,146),pel*.85)                                       # pintura saltada
ray=np.zeros((H,W)); im=Image.new('L',(W,H),0); dr=ImageDraw.Draw(im)
for _ in range(70):
    x,y=R.uniform(80,W-80),R.uniform(110,840); a=R.normal(-.5,.6); L=R.uniform(20,150); dr.line([(x,y),(x+np.cos(a)*L,y+np.sin(a)*L)],fill=int(R.uniform(70,190)),width=int(R.integers(1,4)))
ray=nd.gaussian_filter(np.asarray(im)/255.,.8); c=mez(c,col(190,192,190),ray*.6)
alt=nd.gaussian_filter(fino,1)*.22+med*.32-ray*2-pel*1.6
marco=np.clip((30-D)/3,0,1)*(pl>.5); c=mez(c,col(104,98,90)*(1+.16*med+.08*fino)[...,None],marco)
rb=np.clip(np.minimum(D,30-D)/10,0,1); alt+=np.where(D<30,np.sqrt(1-(1-np.clip(rb,0,1))**2)*11,0)
# remaches
for x,y in [(158,330),(158,600),(540,206),(620,768)]:
    for xx in (x,W-x):
        r=np.hypot(X-xx,Y-y); m=np.clip(27-r,0,1); alt=alt*(1-m)+m*np.sqrt(np.clip(1-(r/27)**2,0,1))*22; c=mez(c,col(122,118,110)*(1+.1*med)[...,None],m); c*=1-(.45*np.exp(-((r-30)/6)**2)*(1-m))[...,None]
# letras
F=ImageFont.truetype(sys.argv[1],760)
def letras():
    t='TARAWAR'; m=Image.new('L',(5200,1100),0); d=ImageDraw.Draw(m); x=60
    for a,b in zip(t,t[1:]+' '):
        d.text((x,40),a,255,font=F); x+=F.getlength(a+b)-F.getlength(b)+16
    m=m.crop(m.getbbox()).resize((1400,344),Image.LANCZOS); o=Image.new('L',(W,H),0); o.paste(m,(200,308)); return np.asarray(o)/255.
le=letras(); som=nd.gaussian_filter(nd.shift(le,(16,9)),10); c*=(1-.78*som*(1-le))[...,None]; c*=(1-.6*np.clip(nd.grey_dilation(le,(9,9))-le,0,1))[...,None]
d2=nd.distance_transform_edt(le>.5)
metal=col(74,80,86)*(1+.07*man+.05*fino)[...,None]*(1.2-.4*(Y-308)/344)[...,None]
gol=1/(1+np.exp(-(ruido((5,1),(14,.8))-1.9)*5)); metal=mez(metal,col(120,74,46),gol*.6)
c=mez(c,metal,le); hl=bisel(le,17)*20+ruido((3,.8),(9,1.1))*.45-gol*2.4-ray*3; alt=alt*(1-le)+hl*le
filo=le*np.clip(1-np.abs(d2-17)/2.2,0,1); 
# impactos
esm=np.zeros((H,W)); ne=np.zeros((H,W))
for x,y,r in [(1226,226,27),(1352,232,28),(430,722,20),(1300,728,23)]:
    if not r: continue
    q=np.hypot(X-x,Y-y); an=np.arctan2(Y-y,X-x); pic=1+.28*np.abs(np.sin(an*4.5+x))**3+.12*np.sin(an*7+y)
    ab=np.clip((r*2.1*pic-q)/6,0,1); c=mez(c,col(206,204,198),ab*.92); alt+=np.where(q<r*2.4,np.exp(-((q-r*1.25)/(r*.33))**2)*11*(1+.5*np.sin(an*9+x)),0); ne=np.maximum(ne,np.clip(r*(1+.07*np.sin(an*5+x))-q,0,1)); c*=(1-.4*np.exp(-((q-r*2.7)/(r*.8))**2))[...,None]
    for k in range(9):
        a=R.uniform(0,6.28); L=r*R.uniform(2.6,4.6); u=(X-x)*np.cos(a)+(Y-y)*np.sin(a); v=np.abs(-(X-x)*np.sin(a)+(Y-y)*np.cos(a)); c=mez(c,col(214,212,206),np.clip((3.2*(1-u/L)-v),0,1)*(u>r)*(u<L)*.8)
g,s=luz(alt,.42); c=c*g[...,None]*.92+(s**38*.5*(.35+.65*le+.4*marco))[...,None]; c+=(filo*.3)[...,None]; c=mez(c,col(9,9,10),ne)
A=pl.copy()
# Sol de Mayo: 32 rayos, rectos y flamígeros intercalados, y la cara
sx,sy=900,170; q=np.hypot(X-sx,Y-sy); an=np.arctan2(Y-sy,X-sx); t=(an/(2*np.pi)*32)%32; i=np.round(t); f=(t-i)*2*np.pi/32
on=np.where(i.astype(int)%2==1,np.sin((q-78)/62*2*np.pi)*.05,0); an2=np.abs(f+on*np.clip((q-78)/30,0,1)); anch=np.clip((166-q)/88,0,1)*.088
ra=np.clip((anch-an2)*q/1.4+.5,0,1)*(q>70)*(q<166); di=np.clip(80-q,0,1); so=np.maximum(ra,di)
ss=nd.gaussian_filter(nd.shift(so,(9,6)),7); c*=(1-.65*ss*(1-so)*(A>.5))[...,None]; A2=np.maximum(A,so)
hs=np.where(di>0,np.sqrt(np.clip(1-(q/84)**2,0,1))*34,0)+ra*(1-di)*np.clip((anch-an2)*q/6,0,1)*9
cara=Image.new('L',(W*2,H*2),0); d=ImageDraw.Draw(cara)
def el(x,y,a,b,**k): d.ellipse([(sx+x-a)*2,(sy+y-b)*2,(sx+x+a)*2,(sy+y+b)*2],**k)
for z in (-1,1):
    d.arc([(sx+z*27-19)*2,(sy-34)*2,(sx+z*27+19)*2,(sy-4)*2],195,345,fill=255,width=9); el(z*27,-9,12,6,outline=255,width=6); el(z*27,-9,4.5,4.5,fill=255); d.arc([(sx+z*5-9)*2,(sy+4)*2,(sx+z*5+9)*2,(sy+20)*2],20 if z>0 else 90,90 if z>0 else 160,fill=230,width=7)
d.line(P([(sx-7,sy-14),(sx-8,sy+12)]),fill=170,width=6); d.line(P([(sx+7,sy-14),(sx+8,sy+12)]),fill=170,width=6)
d.arc([(sx-22)*2,(sy+14)*2,(sx+22)*2,(sy+42)*2],25,155,fill=255,width=9); d.arc([(sx-13)*2,(sy+30)*2,(sx+13)*2,(sy+50)*2],30,150,fill=170,width=6)
ca=nd.gaussian_filter(np.asarray(cara.resize((W,H),Image.LANCZOS))/255.,.7); hs-=ca*5
oro=col(238,176,48)*(1+.06*man+.05*fino)[...,None]; oro=mez(oro,col(120,66,14),ca*.8); oro*=(1-.5*np.exp(-((q-80)/4)**2))[...,None]
g,s=luz(hs,.42,.5); so3=oro*g[...,None]*.95+(s**26*.4)[...,None]; c=mez(c,so3,so)
c=np.clip(c,0,1); c=c*c*(3-2*c)*.45+c*.55
o=np.dstack([c,A2]); im=Image.fromarray((np.clip(o,0,1)*255).astype('uint8'),'RGBA'); im=im.crop(im.getchannel('A').getbbox()); im.save(sys.argv[2]); print(im.size)
