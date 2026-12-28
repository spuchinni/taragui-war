#!/usr/bin/env python3
"""Ambiente del hangar (28/12/2026, pedido de Sebastián: "más ruido de gentío y taller y trabajo de taller").
Uso: taller.py <carpeta de trabajo> <repo>. En la carpeta: src/ (Oculus Audio Pack 01 en .ogg) y voces/ (Kenney Voiceover Pack en .ogg).
Arma snd/taller_0 y snd/murmullo_0 (ciclos con 1 s de margen: se repiten desde 0,5 s, largo en LOOP_LEN) y golpes sueltos con eco de galpón.
El murmullo son voces de personas cortadas en pedazos, superpuestas y apagadas: no se entiende ninguna palabra. Licencias en CREDITOS.md."""
import sys, os, glob, subprocess, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
W, REPO = sys.argv[1], sys.argv[2]; SR = 32000; R = np.random.default_rng(12)
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32).astype(float)
O = lambda n: load(f'{W}/src/{n}.ogg')
def filt(x, k, f): return sosfilt(butter(2, f, k, fs=SR, output='sos'), x)
def rms(x, db): return x*10**(db/20)/np.sqrt((x*x).mean()+1e-12)
def pitch(x, k): return resample_poly(x, 1000, int(1000*k))
# eco de galpón de chapa: 1,5 s, más opaco hacia la cola
n = int(SR*1.5); t = np.arange(n)/SR; IR = R.standard_normal(n)*np.exp(-t*4.2); IR = filt(IR, 'low', 3000); IR[:int(SR*.018)] = 0; IR /= np.sqrt((IR*IR).sum())
def eco(x, wet): x = np.concatenate([x, np.zeros(n)]); return x+fftconvolve(x, IR)[:len(x)]*wet
def ciclo(x, L):   # empalma el final con el principio y deja medio segundo de margen de cada lado
    N, F = int(L*SR), int(1.5*SR); a = x[:N].copy(); r = np.sin(np.linspace(0, np.pi/2, F)); a[:F] = a[:F]*r+x[N:N+F]*np.cos(np.linspace(0, np.pi/2, F)); h = SR//2; return np.concatenate([a[-h:], a, a[:h]])
def save(x, name, br):
    x = x*min(1, .93/abs(x).max()); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', br, f'{REPO}/snd/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
def suma(y, x, at, g): i = int(at*SR); x = x[:len(y)-i]; y[i:i+len(x)] += x*g
norm = lambda x: x/abs(x).max()
YUN, SOLO = O('METLImpt_HammerAnvilAmbient_OS_01'), O('METLImpt_HammerAnvil_OS_01'); HIT = [O(f'METLImpt_MetalHitSurface_OS_0{i}') for i in range(1, 6)]; DROP = [O(f'METLImpt_MetalObjDrop_OS_0{i}') for i in range(1, 5)]+[O('OBJBag_ToolBagDrop_OS_01')]
PT = [O(f'TOOLPowr_PowerTool_OS_0{i}') for i in range(1, 6)]; SAW = O('TOOLPowr_CircularSaw_OS_01'); WALK = [O(f'FEETHmn_ShoeConcreteWalk_OS_0{i}') for i in range(1, 6)]
def taller(L=46):
    T = L+2; N = int(T*SR); y = np.zeros(N+SR*4); suma(y, rms(filt(O('AMBCnst_ConstructionSiteMedium_LOOP_01'), 'low', 6500), -27), 0, 1); suma(y, rms(O('AMBInd_RoomToneMachineRoom_LOOP_01'), -34), 0, 1)
    w = np.zeros(len(y)); suma(w, norm(YUN), 3, .22); suma(w, norm(filt(YUN, 'low', 3500)), 27, .13)
    for a in (9, 24, 38.5): suma(w, norm(pitch(PT[int(R.integers(5))], R.uniform(.9, 1.1))), a, .1)
    suma(w, norm(filt(SAW, 'low', 3800))[:int(SR*6)]*np.hanning(int(SR*6))**.4, 17, .07)
    for k in range(34): suma(w, norm(pitch(HIT[int(R.integers(5))], R.uniform(.8, 1.25))), R.uniform(0, T-1), R.uniform(.03, .15))
    for a in (6.5, 21, 33, 43): suma(w, norm(DROP[int(R.integers(5))]), a, .16)
    for a, m in ((12, 14), (30, 12)):    # alguien que cruza caminando
        for i in range(m): suma(w, norm(WALK[int(R.integers(5))]), a+i*.56, .1*np.sin(np.pi*(i+.5)/m))
    save(ciclo(rms(y+eco(w, 1.0)[:len(y)], -22), L), 'taller_0', '64k')
def murmullo(L=31):
    V = [load(p) for p in sorted(glob.glob(f'{W}/voces/*.ogg'))]; P = []
    for x in V:
        for i in range(0, len(x)-SR//4, int(SR*.32)):
            c = x[i:i+int(SR*R.uniform(.25, .6))].copy(); k = min(len(c)//3, SR//20); c[:k] *= np.linspace(0, 1, k); c[-k:] *= np.linspace(1, 0, k)
            if np.sqrt((c*c).mean()) > .02: P.append(rms(c, -20))
    T = L+2; y = np.zeros(int((T+4)*SR))
    for g in range(11):                  # once charlas: frases de 2 a 5 s con pausas, cada una con su tono y a su distancia
        k, far, a = R.uniform(.72, 1.08), R.uniform(.2, 1), R.uniform(0, 3); v = np.zeros(len(y))
        while a < T-1:
            fin = a+R.uniform(1.4, 4.5)
            while a < min(fin, T-1): c = pitch(P[int(R.integers(len(P)))], k*R.uniform(.94, 1.06)); suma(v, c, a, R.uniform(.5, 1)); a += len(c)/SR*R.uniform(.7, .95)
            a += R.uniform(.6, 3.2)
        y += filt(v, 'low', 2900-1700*far)*(1.15-.8*far)
    y = filt(eco(y, 1.3)[:len(y)], 'high', 130)
    for f, a in (('VOXLaff_Male01Laugh_OS_02', 8), ('VOXLaff_Male02Laugh_OS_02', 22)): suma(y, filt(rms(eco(O(f), 1.2), -30), 'low', 2200), a, 1)
    save(ciclo(rms(y, -23), L), 'murmullo_0', '56k')
def golpes():
    for i, x in enumerate([SOLO, HIT[2], HIT[4], DROP[0], DROP[3], PT[0], PT[4]]): y = eco(norm(x)*.8, .8); k = int(SR*.4); y[-k:] *= np.linspace(1, 0, k); save(y, f'obra_{i}', '64k')
taller(); murmullo(); golpes()
