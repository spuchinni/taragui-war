#!/usr/bin/env python3
"""Gritos, órdenes, vidrios y animales (27/12/2026, pedido de Sebastián).
Uso: voces.py <carpeta de trabajo> <repo>. En la carpeta: src/ (Oculus Audio Pack 01 en .ogg y ESC-50 en .wav) y tts/ (Kokoro y Supertonic 3 de sherpa-onnx).
Fuentes y licencias en CREDITOS.md. Necesita: pip install "sherpa-onnx<2" soundfile numpy scipy pyworld, y ffmpeg."""
import sys, os, glob, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
W, REPO = sys.argv[1], sys.argv[2]; SR = 32000; R = np.random.default_rng(7)
# Órdenes, mismo orden en todos: avancen, cúbranse, tanque enemigo, fuego, médico, al suelo, vamos.
# Una ruta 'ken2/…' o 'hum2/…' es un actor real (Kenney, boomerangquest, qubodup: ver CREDITOS.md); un texto se genera y se convierte en grito.
# (motor, idioma, n.º de voz, tono del grito en Hz, frases)   k = Kokoro 82M (Apache 2.0) · s = Supertonic 3 (OpenRAIL-M). Las voces Piper NO: derivan de "lessac", solo para investigación.
KEN = ['ken2/go_go_go', 'ken2/look_out', 'ken2/target_engaged', 'ken2/suppressing_fire', 'ken2/medic', 'ken2/get_down', 'ken2/go_go_go']
ORD = {
 'es': ('k', 'es', 29, 285, ['¡Adelante!', '¡A cubierto!', '¡Tanque enemigo!', '¡Fuego!', '¡Enfermero!', '¡Cuerpo a tierra!', '¡Vamos, vamos!']),
 'es2': ('s', 'es', 5, 262, ['¡Avancen!', '¡Cúbranse!', '¡Tanque al frente!', '¡Abran fuego!', '¡Médico!', '¡Al suelo!', '¡Muévanse!']),
 'de': ('s', 'de', 8, 280, ['hum2/de_move_03', 'In Deckung!', 'Feindpanzer!', 'Feuer frei!', 'Sanitäter!', 'Hinlegen!', 'hum2/de_move_01']),
 'ru': ('s', 'ru', 5, 262, ['Вперёд!', 'В укрытие!', 'Танки!', 'hum2/ru_attack_01', 'Санитар!', 'Ложись!', 'hum2/ru_move_01']),
 'us': ('k', 'en-us', 16, 280, KEN),
 'uk': ('k', 'en-us', 26, 285, ['Forward!', 'Take cover!', 'Enemy tank!', 'Open fire!', 'Medic!', 'Get down!', 'Move, move!']),
 'pt': ('k', 'pt-br', 43, 280, ['Avançar!', 'Protejam-se!', 'Tanque inimigo!', 'Fogo!', 'Médico!', 'Deita! Deita!', 'Vamos, vamos!']),
 'it': ('k', 'it', 36, 285, ['Avanti!', 'Al riparo!', 'Carro nemico!', 'Fuoco!', 'Medico!', 'A terra!', 'Forza, forza!']),
 'fr': ('s', 'fr', 8, 280, ['En avant !', 'À couvert !', 'Char ennemi !', 'Feu !', 'Infirmier !', 'À terre !', 'Allez, allez !']),
 'ja': ('s', 'ja', 5, 270, ['突撃！', '隠れろ！', '敵戦車！', '撃て！', '衛生兵！', '伏せろ！', '急げ！']),
 'zh': ('k', 'cmn', 49, 285, ['冲啊！', '快隐蔽！', '敌人坦克！', '开火！', '卫生员！', '快趴下！', '快！快！快！'])}
# Reparto de energía medido en gritos militares reales (media de 16 tomas), en dB por banda
REF = [((100, 300), -14), ((300, 600), -5), ((600, 1000), 0), ((1000, 1800), -4), ((1800, 3000), -9), ((3000, 4500), -13), ((4500, 8000), -17)]
def grito(x, hz):
    """De voz normal a grito, con WORLD: tono al doble y casi plano, boca más abierta, energía en 0,6–1,8 kHz, sílabas marcadas y garganta áspera."""
    import pyworld as pw
    f0, t = pw.harvest(x, SR, f0_floor=65, f0_ceil=420); f0 = pw.stonemask(x, f0, t, SR); sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR); n = len(f0); v = f0 > 0
    med = np.median(f0[v]); e = np.sqrt(sp.mean(1)); e /= e.max(); i = np.where(v)[0]; k = (np.arange(n)-i[0])/max(1, i[-1]-i[0])
    arc = np.interp(k, [0, .12, .6, .85, 1], [.9, 1.04, 1.05, 1.0, .84])          # entra de golpe, sostiene y cae al final
    r = R.normal(0, 1, n); r = np.convolve(r, np.ones(3)/3, 'same')
    g = np.where(v, hz*np.clip(f0/med, .6, 1.7)**.45*arc*(.93+.12*e)*(1+.014*r), 0)
    fr = np.arange(sp.shape[1])*SR/2/(sp.shape[1]-1); w = np.interp(fr, [0, 300, 1100, 3000, SR/2], [0, 255, 960, 2800, SR/2])   # la 1.ª resonancia sube: boca abierta
    sp = np.exp(np.array([np.interp(w, fr, np.log(q)) for q in sp])); ap = np.clip(ap+np.interp(fr, [0, 1500, 5000], [.02, .06, .2]), 0, 1)
    d = np.where(e > .35, 1.22, .86); d[e < .02] = .6; pos = np.concatenate([[0], np.cumsum(d)]); m = int(pos[-1]); src = np.clip(np.interp(np.arange(m), pos, np.arange(n+1)), 0, n-1).astype(int)   # vocales largas, consonantes cortas
    y = pw.synthesize(g[src].copy(order='C'), sp[src].copy(order='C'), ap[src].copy(order='C'), SR)
    P = np.fft.rfft(y); q = np.fft.rfftfreq(len(y), 1/SR); L = [10*np.log10((np.abs(P[(q >= a) & (q < b)])**2).sum()+1e-9) for (a, b), _ in REF]
    c = [(a*b)**.5 for (a, b), _ in REF]; dif = np.clip(np.array([z for _, z in REF])-(np.array(L)-max(L)), -14, 14); y = np.fft.irfft(P*10**(np.interp(np.log(q+1), np.log(c), dif)/20), len(y))
    ph = np.cumsum(np.interp(np.arange(len(y)), np.arange(m)*len(y)/m, g[src]))/SR; ev = np.convolve(np.abs(y), np.ones(640)/640, 'same'); ev /= ev.max()
    y = y*(1+.22*ev*np.sin(np.pi*ph))                                             # aspereza: medio tono por debajo, más cuanto más fuerte
    return np.tanh(norm(y, -14)*1.7)*.8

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
def motor(cual, lang):
    import sherpa_onnx as so
    if cual == 'k':
        d = f'{W}/tts/kokoro-int8-multi-lang-v1_0/'; lex = {'cmn': 'lexicon-us-en.txt,lexicon-zh.txt'}.get(lang, 'lexicon-us-en.txt')
        m = so.OfflineTtsModelConfig(num_threads=2, kokoro=so.OfflineTtsKokoroModelConfig(model=d+'model.int8.onnx', voices=d+'voices.bin', tokens=d+'tokens.txt', data_dir=d+'espeak-ng-data', dict_dir=d+'dict',
            lexicon='' if lang in ('es', 'pt-br', 'it') else ','.join(d+x for x in lex.split(',')), lang=lang))
        t = so.OfflineTts(so.OfflineTtsConfig(model=m)); return lambda txt, sid: t.generate(txt, sid=sid, speed=.9)
    d = glob.glob(f'{W}/tts/sherpa-onnx-supertonic-3*')[0]+'/'
    m = so.OfflineTtsModelConfig(num_threads=2, supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx', text_encoder=d+'text_encoder.int8.onnx',
        vector_estimator=d+'vector_estimator.int8.onnx', vocoder=d+'vocoder.int8.onnx', tts_json=d+'tts.json', unicode_indexer=d+'unicode_indexer.bin', voice_style=d+'voice.bin'))
    t = so.OfflineTts(so.OfflineTtsConfig(model=m))
    def gen(txt, sid): g = so.GenerationConfig(); g.sid = sid; g.speed = 1.0; g.num_steps = 12; g.extra = {'lang': lang}; return t.generate(txt, g)
    return gen
def ordenes():
    for name in os.environ.get('ORD', ','.join(ORD)).split(','):
        cual, lang, sid, hz, T = ORD[name]; gen = None
        for i, t in enumerate(T):
            if t[:4] in ('ken2', 'hum2'): x = np.tanh(norm(trim(load(f'{W}/{t}.ogg')), -15)*1.3)*.85
            else:
                gen = gen or motor(cual, lang); a = gen(t, sid); x = grito(trim(resample_poly(np.array(a.samples), SR, a.sample_rate), -44, .09), hz)
            save(outdoor(norm(trim(x), -15), .2), f'voz/orden/{name}_{i}')
for k in sys.argv[3:] or ['sonidos', 'ordenes']: globals()[k]()
