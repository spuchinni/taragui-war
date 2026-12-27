#!/usr/bin/env python3
"""Gritos, órdenes, vidrios y animales (27/12/2026, pedido de Sebastián).
Uso: voces.py <carpeta de trabajo> <repo>. En la carpeta: src/ (Oculus Audio Pack 01 en .ogg y ESC-50 en .wav), ken2/ (Kenney Voiceover Pack) y hum2/ (alemán y ruso).
Fuentes y licencias en CREDITOS.md. Necesita: pip install soundfile numpy scipy, y ffmpeg."""
import sys, os, glob, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
W, REPO = sys.argv[1], sys.argv[2]; SR = 32000; R = np.random.default_rng(7)
# Órdenes: SOLO grabaciones de personas. Sebastián rechazó dos veces las voces de computadora ("robot encerrado en un baño"): no volver a probar.
# Número: 0 avancen, 1 cúbranse, 2 tanque enemigo, 3 fuego, 4 médico, 5 al suelo, 6 vamos. Los que falten no suenan (tabla ORDS en js/eras/gritos.js).
# Para sumar un idioma: dejar las tomas en la carpeta de trabajo y anotarlas acá, sin eco.
ORD = {'us': {0: 'ken2/go_go_go', 1: 'ken2/look_out', 2: 'ken2/target_engaged', 3: 'ken2/suppressing_fire', 4: 'ken2/medic', 5: 'ken2/get_down', 6: 'ken2/cover_me'},
       'de': {0: 'hum2/de_move_03', 6: 'hum2/de_move_01'}, 'ru': {3: 'hum2/ru_attack_01', 6: 'hum2/ru_move_01'}}
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)
def trim(x, db=-38, post=.05):
    n = int(SR*.01); e = np.sqrt(np.convolve(x*x, np.ones(n)/n, 'same')); i = np.where(e > e.max()*10**(db/20))[0]
    return x[max(0, i[0]-n): min(len(x), i[-1]+int(SR*post))]
def fade(x, o=.06):
    k = min(len(x), int(SR*o)); x = x.copy(); x[-k:] *= np.linspace(1, 0, k); a = min(len(x), 64); x[:a] *= np.linspace(0, 1, a); return x
def filt(x, kind, f): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def norm(x, rms=-17, peak=.94):   # volumen parejo por la parte fuerte, con recorte suave
    n = int(SR*.05); e = np.sqrt(np.convolve(x*x, np.ones(n)/n, 'same')); g = 10**(rms/20)*1.6/np.percentile(e, 90); x = np.tanh(x*g*1.1)/1.1; return x*min(1, peak/abs(x).max())
def pitch(x, k): return resample_poly(x, 1000, int(1000*k))      # k>1: más agudo y corto
def outdoor(x, wet=.22):         # eco de calle: rebotes sueltos y cola corta
    y = np.concatenate([x, np.zeros(int(SR*.55))]); d = y.copy()
    for t, g in ((.043, .5), (.091, .38), (.163, .27), (.257, .18)): k = int(t*SR); d[k:] += filt(y, 'low', 2600)[:-k]*g*wet*2
    return d
def save(x, name, br='72k'):
    p = f'{REPO}/{name}.mp3'; os.makedirs(os.path.dirname(p), exist_ok=True); t = f'{W}/_t{os.getpid()}.wav'; sf.write(t, fade(x), SR)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', t, '-map_metadata', '-1', '-b:a', br, p], check=True)

O = lambda n: load(f'{W}/src/{n}.ogg'); E = lambda n: load(f'{W}/src/{n}.wav')
def sonidos():
    f = [O('VOXScrm_FemaleScream_OS_01'), O('VOXFem_Female01DeathScream_OS_01'), O('VOXFem_Female02DeathScream_OS_01')]
    m = [O(f'VOXScrm_MaleScream_OS_0{i}') for i in (1, 2, 3)]
    for i, x in enumerate(f): save(outdoor(norm(trim(x))), f'snd/gritof_{i}')
    for i, x in enumerate(m): save(outdoor(norm(trim(x))), f'snd/gritom_{i}')
    H = [O(f'VOXMale_Male0{a}{k}_OS_0{b}') for k in ('Hurt', 'Death') for a in (1, 2) for b in (1, 2, 3)]
    for i, x in enumerate(H): save(norm(trim(x), -19), f'snd/dolor_{i}')
    # gentío que escapa: muchas voces a distintas distancias
    pool = f+m+[O(f'VOXFem_Female0{a}{k}_OS_0{b}') for a in (1, 2) for k in ('Hurt', 'Death') for b in (1, 2, 3)]+[O('VOXEfrt_Female01Effort_OS_01'), O('VOXEfrt_Male01Effort_OS_01')]
    for j in range(2):
        L = int(SR*6.5); y = np.zeros(L+SR*3)
        for k in range(26):
            x = pitch(norm(trim(pool[R.integers(len(pool))])), R.uniform(.88, 1.14)); far = R.uniform(0, 1); x = outdoor(filt(x, 'low', 7000-4800*far), .3+.4*far)*(1-.72*far); t = int(R.uniform(0, .86)*L); x = x[:len(y)-t]; y[t:t+len(x)] += x
        y = y[:L+SR]; n = len(y); y *= np.minimum(1, np.minimum(np.arange(n)/(SR*.25), (n-np.arange(n))/(SR*1.2))); save(norm(y, -20), f'snd/gentio_{j}')
    # vidrios: 0–2 chicos (auto, bala), 3–6 grandes (vidrieras, explosión)
    G = [O('GLASBrk_WindowPaneSmallBreak_OS_01'), E('5-233605-A-39'), E('3-203377-A-39'), E('2-112213-A-39'), E('3-203371-A-39'), E('3-203373-A-39'), E('3-203375-A-39')]
    for i, x in enumerate(G): x = trim(x, -42, .25)[:int(SR*(1.6 if i < 3 else 3.2))]; save(fade(norm(x, -20), .3), f'snd/vidrio{"c" if i < 3 else "g"}_{i if i < 3 else i-3}', '96k')
    for i, x in enumerate([O('ANMLDog_DogBark_OS_01'), O('ANMLDog_DogBark_OS_02')]): save(norm(trim(x), -19), f'snd/perro_{i}')
    for i, n in enumerate(['2-117795-A-3', '4-181955-A-3']): save(fade(norm(trim(E(n))[:int(SR*3)], -20), .4), f'snd/vaca_{i}')
    for i, x in enumerate([O('ANMLFarm_Sheep_OS_01'), O('ANMLFarm_Sheep_OS_02')]): save(norm(trim(x), -20), f'snd/oveja_{i}')
    save(norm(trim(O('ANMLHors_HorseNeigh_OS_01')), -20), 'snd/caballo_0')
def ordenes():
    for name, T in ORD.items():
        for i, t in T.items():
            x = trim(load(f'{W}/{t}.ogg'))
            if name == 'us': x = outdoor(norm(trim(np.tanh(norm(x, -15)*1.3)*.85), -15), .2)
            else: x = x*min(.94/abs(x).max(), 10**(-15/20)/np.sqrt((x*x).mean()))      # solo volumen: sin eco ni saturación
            save(x, f'voz/orden/{name}_{i}')
for k in sys.argv[3:] or ['sonidos', 'ordenes']: globals()[k]()
