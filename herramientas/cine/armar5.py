# Arma la intro 5.ª versión (30/12/2026: la historia, de 1916 a hoy): video/intro.mp4 y video/intro-en.mp4 con las tomas de filmar3.js y la pista de sonido del video
# anterior. Cierra con el hongo de fondo y el logo TARAWAR (img/logo-tarawar.webp). python3 herramientas/cine/armar5.py
import json, subprocess, sys, os, collections
D = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(D)); T = D + '/tmp5'; os.makedirs(T, exist_ok=True)
FPS = 30; Wd, Hd = 1280, 720; BAR = 52   # franjas de cine (1280×616 ≈ 2,08:1)
FONT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
TOMAS = json.loads(subprocess.run(['node', '-e', f"console.log(JSON.stringify(require('{D}/intro5-tomas.js').map(t=>({{id:t.id,ed:t.ed,cap:t.cap||'',capEn:t.capEn||'',grade:t.grade||'',logo:!!t.logo}}))))"], capture_output=True, text=True, check=True).stdout)
END = TOMAS[-1]['ed'][1]
def run(a): subprocess.run(a, check=True)

GRADE = {'alba': "eq=contrast=1.12:saturation=1.12:gamma=1.38,colorbalance=rs=.02:bs=-.02:rh=.05:bh=-.05,vignette=PI/5",
         'old': "eq=contrast=1.12:saturation=0.25:gamma=1.4,colorbalance=rs=.12:gs=.05:bs=-.10:rm=.06:bm=-.06,noise=alls=10:allf=t,vignette=PI/5",
         'entre': "eq=contrast=1.1:saturation=0.62:gamma=1.12,colorbalance=rs=.07:gs=.02:bs=-.06:rm=.03:bm=-.04,noise=alls=5:allf=t,vignette=PI/4.5",
         '':    "eq=contrast=1.08:saturation=1.08:gamma=0.97,colorbalance=rs=.03:bs=-.03:rh=.03:bh=-.04,vignette=PI/5"}
def cap(txt, dur):
    if not txt: return ''
    a = f"if(lt(t,.25),t/.25,if(gt(t,{dur-.3:.2f}),max(0,({dur:.2f}-t)/.3),1))"
    txt = txt.replace(':', r'\:')
    return (f",drawbox=x=56:y=ih-{BAR}-62:w=4:h=34:color=0xd9a441@1:t=fill:enable='gte(t,.1)',"
            f"drawtext=fontfile={FONT}:text='{txt}':x=72:y=h-{BAR}-62:fontsize=30:fontcolor=white:alpha='{a}':shadowcolor=black@.7:shadowx=2:shadowy=2")

# 1) cada toma: cuadros 1920×1080 → 1280×720, color, franjas y título
def armar_base(lang):   # cada idioma con sus títulos
    clips = []
    for S in TOMAS:
        a, b = S['ed']; dur = b - a; v = f"{T}/{S['id']}-{lang}.mp4"
        grade = GRADE[S['grade']]; vf = f"scale={Wd}:{Hd}:flags=lanczos,{GRADE[S['grade']]}"
        if S['logo']: vf += ",format=yuv420p"
        else: vf += f",drawbox=x=0:y=0:w=iw:h={BAR}:color=black:t=fill,drawbox=x=0:y=ih-{BAR}:w=iw:h={BAR}:color=black:t=fill" + cap(S['capEn'] if lang == 'en' and S['capEn'] else S['cap'], dur)
        if S['id'] == TOMAS[0]['id']: vf += ",fade=t=in:st=0:d=0.7"
        if S['id'] == 'ft': vf += f",fade=t=out:st={dur-.3:.2f}:d=0.3"   # antes del silencio del cuerno
        run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f"{D}/frames5/{S['id']}/%04d.jpg", '-vf', vf + ',format=yuv420p',
             '-t', f'{dur:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '16', '-an', v])
        clips.append((S, v))

    # 2) video completo (sin portada): las tomas en su lugar del tiempo, negro donde no hay nada (el silencio del cuerno, 5,42–5,9 s)
    ins, fl = ['-f', 'lavfi', '-i', f'color=black:s={Wd}x{Hd}:r={FPS}:d={END}'], []
    last = '[0:v]'
    for i, (S, v) in enumerate(clips):
        ins += ['-i', v]; a = S['ed'][0]
        fl.append(f"[{i+1}:v]setpts=PTS-STARTPTS+{a}/TB[c{i}]"); fl.append(f"{last}[c{i}]overlay=eof_action=pass[o{i}]"); last = f'[o{i}]'
    base = f'{T}/base-{lang}.mp4'
    run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', last, '-t', f'{END}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '16', base])
    return base

# 3) sonido: la pista del video anterior (música + sonidos del juego): los cortes y golpes son los mismos y la música no está en el repo
NK = next(S['ed'][0] for S in TOMAS if S['id'] == 'nuke')
audio = f'{T}/audio.m4a'
if not os.path.exists(audio): run(['ffmpeg', '-v', 'error', '-y', '-i', f'{REPO}/video/intro.mp4', '-map', '0:a', '-c', 'copy', audio])

# 4) cierre: fogonazo blanco de la nuke en el último golpe; el hongo sube y sobre él entra la chapa del logo, que se acerca despacio.
# La chapa se recorta de la imagen siguiendo su contorno (CH, medido sobre la imagen ×3 desde el punto 90,450).
from PIL import Image, ImageDraw, ImageFilter
CH = [(50,262),(90,217),(165,182),(378,155),(402,133),(622,118),(637,95),(665,60),(700,40),(755,26),(830,26),(880,44),(915,72),(940,100),(945,112),(1190,115),(1400,148),(1420,165),(1540,195),(1562,215),
      (1670,400),(1666,426),(1610,492),(1400,547),(1386,574),(1165,628),(1150,652),(835,664),(790,638),(585,627),(550,602),(250,570),(100,480),(54,275)]
L = Image.open(f'{REPO}/img/logo-tarawar.webp').convert('RGB'); L = L.resize((L.width*3, L.height*3), Image.LANCZOS)
m = Image.new('L', L.size, 0); ImageDraw.Draw(m).polygon([(x+90, y+450) for x, y in CH], fill=255); m = m.filter(ImageFilter.GaussianBlur(2))
# entre los rayos del sol quedaba el gris del tanque: arriba del borde de la chapa solo se deja lo dorado
sol = L.crop((90+600, 450, 90+960, 450+116)); sat = sol.convert('HSV').split()[1].point(lambda v: max(0, min(255, (v-105)*5)))
mk = m.crop((690, 450, 1050, 566)); m.paste(Image.composite(mk, Image.new('L', mk.size, 0), sat.filter(ImageFilter.GaussianBlur(1))), (690, 450))
P = Image.new('RGBA', L.size, (0, 0, 0, 0)); P.putalpha(m.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v*.75)))   # sombra
L.putalpha(m); P.alpha_composite(L); P.crop((60, 420, 1830, 1152)).save(f'{T}/logo.png')
FL = NK; F = END - 2.35
for lang, sub, out in (('es', 'DE LA GRAN GUERRA A HOY', 'intro.mp4'), ('en', 'FROM THE GREAT WAR TO TODAY', 'intro-en.mp4')):
    d = END - F; base = armar_base(lang)
    vfc = (f"[0:v]geq=lum='min(255,lum(X,Y)+255*max(0,1-abs(T-{FL+.05})/.22))':cb='cb(X,Y)':cr='cr(X,Y)',"
           f"eq=brightness='-0.20*clip((t-{F})/.8,0,1)':eval=frame[bg];"
           f"[1:v]format=rgba,scale=w='trunc((760+26*t)/2)*2':h=-2:eval=frame:flags=bicubic,fade=t=in:st=0:d=0.45:alpha=1,setpts=PTS-STARTPTS+{F}/TB[lg];"
           f"[bg][lg]overlay=x='(W-w)/2':y='478-h/2':eof_action=pass:eval=frame,"
           f"drawtext=fontfile={FONT}:text='{sub}':x=(w-text_w)/2:y=h-66:fontsize=26:fontcolor=white:alpha='clip((t-{F+.5})/.4,0,1)':shadowcolor=black@.8:shadowx=2:shadowy=2[v]")
    run(['ffmpeg', '-v', 'error', '-y', '-i', base, '-loop', '1', '-framerate', str(FPS), '-t', f'{d:.3f}', '-i', f'{T}/logo.png', '-i', audio, '-filter_complex', vfc,
         '-map', '[v]', '-map', '2:a', '-t', f'{END}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '25', '-maxrate', '3000k', '-bufsize', '6000k',
         '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', f'{REPO}/video/{out}'])
    print('listo', out, os.path.getsize(f'{REPO}/video/{out}') // 1024, 'KB')
