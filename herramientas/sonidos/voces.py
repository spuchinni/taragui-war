#!/usr/bin/env python3
"""Gritos, órdenes, vidrios y animales (27/12/2026, pedido de Sebastián).
Uso: voces.py <carpeta de trabajo> <repo>. En la carpeta: src/ (Oculus Audio Pack 01 en .ogg y ESC-50 en .wav) y tts/ (Kokoro y Supertonic 3 de sherpa-onnx).
Fuentes y licencias en CREDITOS.md. Necesita: pip install "sherpa-onnx<2" soundfile numpy scipy, y ffmpeg."""
import sys, os, glob, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
W, REPO = sys.argv[1], sys.argv[2]; SR = 32000; R = np.random.default_rng(7)
# mismo orden en todos: avancen, cúbranse, tanque enemigo, fuego, médico, al suelo, vamos.  (motor, idioma, n.º de voz, frases)
# k = Kokoro 82M (Apache 2.0) · s = Supertonic 3 (OpenRAIL-M). Las voces Piper NO: derivan de "lessac", solo para investigación.
ORD = {
 'es': ('k', 'es', 29, ['¡Avancen! ¡Avancen!', '¡Cúbranse!', '¡Tanque enemigo!', '¡Abran fuego!', '¡Médico! ¡Médico!', '¡Al suelo!', '¡Vamos, vamos, vamos!']),
 'es2': ('s', 'es', 5, ['¡Adelante! ¡Adelante!', '¡Cúbranse todos!', '¡Tanque! ¡Tanque!', '¡Fuego! ¡Fuego!', '¡Un médico, rápido!', '¡Cuerpo a tierra!', '¡Muévanse, rápido!']),
 'de': ('s', 'de', 8, ['Vorwärts! Vorwärts!', 'In Deckung!', 'Feindlicher Panzer!', 'Feuer frei!', 'Sanitäter! Sanitäter!', 'Alle runter!', 'Los, los, los!']),
 'ru': ('s', 'ru', 5, ['Вперёд! Вперёд!', 'В укрытие!', 'Танк противника!', 'Огонь! Огонь!', 'Санитар! Санитар!', 'Ложись!', 'Давай, давай, давай!']),
 'us': ('k', 'en-us', 16, ['Move up! Move up!', 'Take cover!', 'Enemy tank!', 'Open fire!', 'Medic! Medic!', 'Get down!', 'Go, go, go!']),
 'uk': ('k', 'en-gb', 26, ['Forward! Forward!', 'Take cover!', 'Enemy tank!', 'Open fire!', 'Medic! Medic!', 'Get down!', 'Move, move, move!']),
 'pt': ('k', 'pt-br', 43, ['Avancem! Avancem!', 'Protejam-se!', 'Tanque inimigo!', 'Abram fogo!', 'Médico! Médico!', 'Todos no chão!', 'Vamos, vamos, vamos!']),
 'it': ('k', 'it', 36, ['Avanti! Avanti!', 'Al riparo!', 'Carro nemico!', 'Aprite il fuoco!', 'Un medico! Un medico!', 'Tutti a terra!', 'Forza, forza, forza!']),
 'fr': ('s', 'fr', 8, ['En avant ! En avant !', 'À couvert !', 'Char ennemi !', 'Ouvrez le feu !', 'Infirmier ! Infirmier !', 'Tous à terre !', 'Allez, allez, allez !']),
 'ja': ('s', 'ja', 5, ['前進！前進！', '隠れろ！', '敵の戦車だ！', '撃て！撃て！', '衛生兵！衛生兵！', '伏せろ！', '急げ！急げ！']),
 'zh': ('k', 'cmn', 49, ['前进！前进！', '快隐蔽！', '敌人的坦克！', '开火！开火！', '卫生员！卫生员！', '快趴下！', '快！快！快！'])}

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
        d = f'{W}/tts/kokoro-int8-multi-lang-v1_0/'; lex = {'en-gb': 'lexicon-gb-en.txt', 'cmn': 'lexicon-us-en.txt,lexicon-zh.txt'}.get(lang, 'lexicon-us-en.txt')
        m = so.OfflineTtsModelConfig(num_threads=2, kokoro=so.OfflineTtsKokoroModelConfig(model=d+'model.int8.onnx', voices=d+'voices.bin', tokens=d+'tokens.txt', data_dir=d+'espeak-ng-data', dict_dir=d+'dict',
            lexicon='' if lang in ('es', 'pt-br', 'it') else ','.join(d+x for x in lex.split(',')), lang='en-us' if lang == 'en-gb' else lang))   # el acento británico sale del diccionario gb y de la voz
        t = so.OfflineTts(so.OfflineTtsConfig(model=m)); return lambda txt, sid: t.generate(txt, sid=sid, speed=.9)
    d = glob.glob(f'{W}/tts/sherpa-onnx-supertonic-3*')[0]+'/'
    m = so.OfflineTtsModelConfig(num_threads=2, supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx', text_encoder=d+'text_encoder.int8.onnx',
        vector_estimator=d+'vector_estimator.int8.onnx', vocoder=d+'vocoder.int8.onnx', tts_json=d+'tts.json', unicode_indexer=d+'unicode_indexer.bin', voice_style=d+'voice.bin'))
    t = so.OfflineTts(so.OfflineTtsConfig(model=m))
    def gen(txt, sid): g = so.GenerationConfig(); g.sid = sid; g.speed = 1.0; g.num_steps = 12; g.extra = {'lang': lang}; return t.generate(txt, g)
    return gen
def ordenes():
    for name in os.environ.get('ORD', ','.join(ORD)).split(','):
        cual, lang, sid, T = ORD[name]; gen = motor(cual, lang)
        for i, t in enumerate(T):
            a = gen(t, sid); x = trim(resample_poly(np.array(a.samples), SR, a.sample_rate), -44, .09)
            x = pitch(x, 1.1)                                             # más agudo: la garganta apretada del que grita
            x = filt(x, 'high', 140); x = x+.7*filt(filt(x, 'high', 1100), 'low', 4200)   # presencia de grito
            x = np.tanh(norm(x, -15)*1.5)*.85                             # apenas saturada
            save(outdoor(norm(x, -16), .13), f'voz/orden/{name}_{i}')
for k in sys.argv[3:] or ['sonidos', 'ordenes']: globals()[k]()
