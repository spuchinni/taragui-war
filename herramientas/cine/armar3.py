# Arma la intro 3.ª versión (27/12/2026): video/intro.mp4 y video/intro-en.mp4 con las tomas de filmar3.js y la pista de sonido del video
# anterior. Cierra fundiendo en la portada. python3 herramientas/cine/armar3.py
import json, subprocess, sys, os, collections
D = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(D)); T = D + '/tmp3'; os.makedirs(T, exist_ok=True)
FPS = 30; Wd, Hd = 1280, 720; BAR = 52   # franjas de cine (1280×616 ≈ 2,08:1)
FONT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
TOMAS = json.loads(subprocess.run(['node', '-e', f"console.log(JSON.stringify(require('{D}/intro3-tomas.js').map(t=>({{id:t.id,ed:t.ed,cap:t.cap||'',capEn:t.capEn||'',grade:t.grade||'',logo:!!t.logo}}))))"], capture_output=True, text=True, check=True).stdout)
END = TOMAS[-1]['ed'][1]
def run(a): subprocess.run(a, check=True)

GRADE = {'old': "eq=contrast=1.12:saturation=0.25:brightness=0.01,colorbalance=rs=.12:gs=.05:bs=-.10:rm=.06:bm=-.06,noise=alls=10:allf=t,vignette=PI/4",
         '':    "eq=contrast=1.08:saturation=1.08:gamma=0.97,colorbalance=rs=.03:bs=-.03:rh=.03:bh=-.04,vignette=PI/5"}
def cap(txt, dur):
    if not txt: return ''
    a = f"if(lt(t,.25),t/.25,if(gt(t,{dur-.3:.2f}),max(0,({dur:.2f}-t)/.3),1))"
    txt = txt.replace(':', r'\:')
    return (f",drawbox=x=56:y=ih-{BAR}-62:w=4:h=34:color=0xd9a441@1:t=fill:enable='gte(t,.1)',"
            f"drawtext=fontfile={FONT}:text='{txt}':x=72:y=h-{BAR}-62:fontsize=30:fontcolor=white:alpha='{a}':shadowcolor=black@.7:shadowx=2:shadowy=2")

# 1) cada toma: cuadros 2560×1440 → 1280×720, color, franjas y título
clips = []
for S in TOMAS:
    a, b = S['ed']; dur = b - a; v = f"{T}/{S['id']}.mp4"
    vf = f"scale={Wd}:{Hd}:flags=lanczos,{GRADE[S['grade']]}"
    if S['logo']: vf += ",format=yuv420p"
    else: vf += f",drawbox=x=0:y=0:w=iw:h={BAR}:color=black:t=fill,drawbox=x=0:y=ih-{BAR}:w=iw:h={BAR}:color=black:t=fill" + cap(S['cap'], dur)
    if S['id'] == TOMAS[0]['id']: vf += ",fade=t=in:st=0:d=0.7"
    if S['id'] == 'ww1': vf += f",fade=t=out:st={dur-.3:.2f}:d=0.3"   # antes del silencio del cuerno
    run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f"{D}/frames3/{S['id']}/%04d.jpg", '-vf', vf + ',format=yuv420p',
         '-t', f'{dur:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '16', '-an', v])
    clips.append((S, v))

# 2) video completo (sin portada): las tomas en su lugar del tiempo, negro donde no hay nada (el silencio del cuerno, 5,42–5,9 s)
ins, fl = ['-f', 'lavfi', '-i', f'color=black:s={Wd}x{Hd}:r={FPS}:d={END}'], []
last = '[0:v]'
for i, (S, v) in enumerate(clips):
    ins += ['-i', v]; a = S['ed'][0]
    fl.append(f"[{i+1}:v]setpts=PTS-STARTPTS+{a}/TB[c{i}]"); fl.append(f"{last}[c{i}]overlay=eof_action=pass[o{i}]"); last = f'[o{i}]'
base = f'{T}/base.mp4'
run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', last, '-t', f'{END}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '16', base])

# 3) sonido: la pista del video anterior (música + sonidos del juego): los cortes y golpes son los mismos y la música no está en el repo
NK = next(S['ed'][0] for S in TOMAS if S['id'] == 'nuke')
audio = f'{T}/audio.m4a'
if not os.path.exists(audio): run(['ffmpeg', '-v', 'error', '-y', '-i', f'{REPO}/video/intro.mp4', '-map', '0:a', '-c', 'copy', audio])

# 4) cierre: fogonazo blanco de la nuke en el último golpe (17,95 s), el hongo sube y después entra la portada y se acerca despacio
FL = NK; F = END - 1.5
for lang, cov, out in (('es', 'portada-nueva.jpg', 'intro.mp4'), ('en', 'portada-en.jpg', 'intro-en.mp4')):
    d = END - F
    vfc = (f"[1:v]scale=-2:1360,crop=2400:1350,zoompan=z='1+0.035*on/{int(d*FPS)}':x='iw/2-(iw/zoom/2)':y='0':d={int(d*FPS)+1}:s={Wd}x{Hd}:fps={FPS},"
           f"setpts=PTS-STARTPTS+{F}/TB,format=yuva420p,fade=t=in:st={F}:d=0.6:alpha=1[cv];"
           f"[0:v][cv]overlay=eof_action=pass,"
           f"geq=lum='min(255,lum(X,Y)+255*max(0,1-abs(T-{FL+.05})/.22))':cb='cb(X,Y)':cr='cr(X,Y)'[v]")  # sin fundido a negro: el menú aparece sobre la misma portada
    run(['ffmpeg', '-v', 'error', '-y', '-i', base, '-i', f'{REPO}/img/{cov}', '-i', audio, '-filter_complex', vfc,
         '-map', '[v]', '-map', '2:a', '-t', f'{END}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '25', '-maxrate', '3000k', '-bufsize', '6000k',
         '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', f'{REPO}/video/{out}'])
    print('listo', out, os.path.getsize(f'{REPO}/video/{out}') // 1024, 'KB')
