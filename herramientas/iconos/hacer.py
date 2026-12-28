#!/usr/bin/env python3
"""Tipografía de íconos del juego (28/12/2026, Sebastián: "todo lo que tenga emojis cámbialo por iconos").

Los textos llevan un carácter de uso privado (U+E001…) donde antes había un emoji, y la tipografía TWIco (css/iconos.css) lo dibuja del
color del texto. Así funciona igual en botones, carteles, traducciones y canvas, y no depende de los emojis de cada celular.

  hacer.py fuente CARPETA_ICONOS     arma css/iconos.css (pide fonttools y brotli; CARPETA_ICONOS tiene mdi/package/icons.json y
                                     game-icons/package/icons.json, de los paquetes de npm @iconify-json/mdi y @iconify-json/game-icons)
  hacer.py cambiar archivos…         cambia en esos archivos los emojis por el carácter de su ícono (para textos nuevos)
  hacer.py revisar                   avisa si quedó algún emoji en lo que ve el jugador
El orden de la lista NO se cambia (el carácter sale de la posición): los nuevos van al final.
"""
import base64, io, json, re, subprocess, sys
L = '''🎖 m:medal|🔒 m:lock|🔥 m:fire|☰ m:menu|🎯 m:bullseye-arrow|✔ m:check-bold|🔓 m:lock-open-variant|✈ m:airplane|🐆 g:paw-print|🔍 m:magnify-plus
⚡ m:lightning-bolt|🎄 m:pine-tree|🔧 m:wrench|▶ m:play|◎ m:crosshairs|⏭ m:skip-next|📐 m:ruler-square-compass|💥 g:bright-explosion|🔄 m:swap-horizontal-bold|★ m:star
⚙ m:cog|🟢 m:circle|👥 m:account-group|⏱ m:timer|📜 m:script-text|🎬 m:movie-open|⚠ m:alert|🚛 m:tow-truck|👤 m:account|🛠 m:hammer-wrench
🗺 m:map|🔊 m:volume-high|✸ g:bright-explosion|☢ m:radioactive|◀ m:play<|🔑 m:key|📺 m:television-play|📲 m:cellphone-arrow-down|📋 m:clipboard-text|📥 m:tray-arrow-down
🎥 m:video|🔭 m:telescope|👁 m:eye|🕹 m:gamepad|🎁 m:gift|📅 m:calendar-month|✖ m:close-thick|💬 m:message-text|☁ m:cloud|🧯 m:fire-extinguisher
◐ m:circle-half-full|⛑ m:medical-bag|✕ m:close|💀 m:skull|🎲 m:dice-5|🎨 m:palette|💰 m:cash-multiple|⬇ m:download|🚗 m:car|⭐ m:star
🧱 m:wall|🚚 m:truck|📻 m:radio-handheld|🏷 m:sticker|🎒 m:bag-personal|⏩ m:fast-forward|🌐 m:web|✨ m:creation|🛡 m:shield|🗣 m:account-voice
🔎 m:magnify|🚪 m:door-open|📖 m:book-open-variant|☀ m:white-balance-sunny|🛣 m:road-variant|📡 m:radar|🌾 m:barley|⚔ m:sword-cross|⏸ m:pause|🎮 m:controller
♠ m:cards-spade|🌞 m:white-balance-sunny|🍀 m:clover|🌿 g:oak-leaf|⛓ m:link-variant|🎰 m:slot-machine|⛬ m:chess-rook|📱 m:cellphone|↻ m:screen-rotation|❗ m:exclamation-thick
📰 m:newspaper-variant|💨 m:weather-windy|⌂ m:home|🐞 m:bug|💡 m:lightbulb-on|👍 m:thumb-up|🙌 m:hand-clap|☆ m:star-outline|✓ m:check|✗ m:close'''
ITEMS = [tuple(x.split(' ')) for x in L.replace('\n', '|').split('|')]
MAPA = {e: chr(0xE001 + i) for i, (e, _) in enumerate(ITEMS)}
EMO = re.compile('[\U0001F1E6-\U0001F1FF\U0001F300-\U0001FAFF\u231A-\u23FF\u2600-\u27BF\u2B00-\u2BFF\u25C0\u25B6\u25CE\u25D0\u21BB\u2302\uFE0F]')
LIBRES = '✚❯❮➜➤'   # cruces y flechas de texto

def fuente(car):
    from fontTools.fontBuilder import FontBuilder
    from fontTools.pens.cu2quPen import Cu2QuPen
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.pens.reverseContourPen import ReverseContourPen
    from fontTools.svgLib.path import parse_path
    D = {'m': json.load(open(f'{car}/mdi/package/icons.json')), 'g': json.load(open(f'{car}/game-icons/package/icons.json'))}
    G, M, C = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (500, 0)}, {}
    for e, k in ITEMS:
        esp = k.endswith('<'); s, n = k.rstrip('<').split(':'); d = D[s]; w = d.get('width', 24); b = d['icons'][n]['body']
        z = 1060 / w; name = 'i%X' % ord(MAPA[e]); pen = TTGlyphPen(None); q = Cu2QuPen(pen, 1.0, reverse_direction=False)
        t = TransformPen(q, (-z if esp else z, 0, 0, -z, 1090 if esp else 30, 890))   # baja un poco de la línea: queda centrado con las mayúsculas
        for p in re.findall(r'\sd="([^"]+)"', b): parse_path(p, t)
        G[name] = pen.glyph(); M[name] = (1120, 0); C[ord(MAPA[e])] = name
    f = FontBuilder(1000, isTTF=True); f.setupGlyphOrder(list(G)); f.setupCharacterMap(C); f.setupGlyf(G)
    f.setupHorizontalMetrics({k: (M[k][0], getattr(G[k], 'xMin', 0) or 0) for k in G}); f.setupHorizontalHeader(ascent=900, descent=-250)
    f.setupNameTable({'familyName': 'TWIco', 'styleName': 'Regular'}); f.setupOS2(sTypoAscender=900, sTypoDescender=-250, usWinAscent=900, usWinDescent=250); f.setupPost()
    f.font.flavor = 'woff2'; o = io.BytesIO(); f.save(o); b = base64.b64encode(o.getvalue()).decode(); u = f"src:url(data:font/woff2;base64,{b}) format('woff2');font-weight:100 900;font-display:block"
    # 'Saira Condensed' también: es la letra del juego, así los íconos salen en todo lo que la usa; system-ui va siempre como TWIco,system-ui
    open('css/iconos.css', 'w').write("/* Íconos del juego: lo arma herramientas/iconos/hacer.py. Dibujos de Material Design Icons (Apache 2.0) y game-icons.net (CC BY 3.0). */\n"
        + f"@font-face{{font-family:TWIco;{u}}}\n@font-face{{font-family:'Saira Condensed';{u};unicode-range:U+E001-E0FF}}\nbutton,input,select,textarea{{font-family:TWIco,system-ui,sans-serif}}\n")
    print(len(ITEMS), 'íconos')

def cambiar(fs):
    for f in fs:
        o = open(f).read()
        s = re.sub(r'/\*.*?\*/|(?<![^\s])//\s[^\n]*|.[^/\n]*', lambda m: m[0] if m[0][:2] in ('/*', '//') else uno(m[0]), o, flags=re.S)   # los comentarios quedan como están
        if s != o: open(f, 'w').write(s); print(f)

def uno(s):
        s = re.sub('(?:[\U0001F1E6-\U0001F1FF]{2})+ ?', '', s)          # banderitas: en Windows salían como letras
        s = s.replace('\uFE0F', '')
        for e, c in MAPA.items(): s = s.replace(e, c)
        return s

def revisar():
    mal = 0
    for f in subprocess.check_output(['git', 'ls-files'], text=True).split('\n'):
        if not re.match(r'(js/.*\.js|css/.*|index\.html)$', f) or '/lib/' in f: continue
        s = re.sub(r'/\*.*?\*/', lambda m: '\n' * m[0].count('\n'), open(f, errors='ignore').read(), flags=re.S)
        for i, l in enumerate(s.split('\n'), 1):
            l = re.sub(r'(^|\s)//\s.*', '', l)
            for m in EMO.finditer(l):
                if m[0] not in LIBRES: mal += 1; print(f'{f}:{i}', m[0], l[max(0, m.start() - 30):m.end() + 30])
    print('quedan', mal); return mal

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['fuente']: fuente(a[1])
    elif a[:1] == ['cambiar']: cambiar(a[1:])
    elif a[:1] == ['revisar']: sys.exit(1 if revisar() else 0)
    else: print(__doc__)
