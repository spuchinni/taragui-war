# Cola de trabajo de TaraWar

Lo que pidieron los jugadores, para ir haciéndolo **de a uno**. Las opiniones salen de `/panel/`, solapa Opiniones.
Cómo se usa: se toma el primero que esté en **Pendiente**, se hace, se prueba, se sube y se pasa a **Hecho** con la fecha. No se empieza otro sin que Sebastián diga que siga. Al revisar opiniones nuevas, sumarlas acá (juntar las repetidas y subir el contador) y actualizar «Revisado hasta».
Este archivo es público: resumir, nunca copiar contactos ni nombres.

**Revisado hasta:** 30/12/2026 19:21 (13 opiniones; a 4 jugadores se les contestó desde el panel que lleva tiempo)

## Pendiente

1. **La pantalla se ve borrosa o pixelada en batalla** — error · 2 jugadores (18 y 21 batallas, versiones del 27 y 28/12, Normandía)
   - Causa casi segura: el ajuste automático de `js/eras/fluidez.js` (desde el 27/12). Si no llega a 48 cuadros por segundo baja la resolución hasta el 52 % (`RES`), y solo la vuelve a subir si pasa de 57.
   - Idea: piso más alto (cerca de 75 %), bajar antes el detalle de lejos y las sombras, y avisar la primera vez dónde se apaga. Mirar también si el rendimiento del 30/12 ya lo mejora.
2. **Poder salir con el Abrams desde el principio de la batalla** — idea · 2 jugadores (31 y 35 batallas; al segundo se le contestó que se va a revisar)
   - La primera salida de cada batalla es gratis con todos los tanques menos los «de élite» (los que tienen `uses` en `VEH`): esos siempre cuestan puntos de la partida, que se juntan con otro tanque (`costOf` en `08-progresion.js`). Está hecho a propósito, así que es una decisión de diseño.
   - Para decidir con Sebastián: a) primera salida gratis también para los de élite, que siguen saliendo una sola vez; b) más baratos, pero no gratis; c) dejarlo y explicarlo mejor en el despliegue.
3. **Sumar el Panzer IV Ausf. G** — idea · 1 jugador
   - Ya estaba entre los tanques que faltan (CLAUDE.md). Va entre el F2 (BR 4.0) y el H (4.3); se puede partir del modelo `p4c` de `tanda8.js`. Chequear datos con fuentes.
4. **El juego se cierra solo en plena batalla** — error · 1 jugador (18 batallas, versión del 30/12, mapa Centro, calidad media) · contestado
   - Se le cerró con 10 minutos en el reloj y la partida sin terminar. Causa más probable (31/12): el juego juntaba unos 250 MB por batalla y el navegador cerraba la pestaña; arreglado en `limpieza.js`, falta que un jugador lo confirme. Se le pidió mapa, tanque y qué pasaba justo antes si se repite.
5. **Menos lag** — error · 1 jugador (27 batallas, placa Intel, calidad media, Prokhorovka) · contestado
   - Se le sugirió bajar la calidad y mandar la prueba de rendimiento de Ajustes. Relacionado con el 1.
6. **Las luces de freno del Abrams no andan** — error · 1 jugador (35 batallas) · contestado
   - Dice que «no titilan». Falta comprobarlo contra los demás tanques de la Guerra Fría.
7. **Partidas personalizadas para usar tanques de nivel alto (como el Panther)** — idea · 1 jugador (19 batallas) · no se le puede contestar
8. **Sumar el Leopard 2A8 (Alemania)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha
9. **Sumar el T-90 (Rusia)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha

## Para confirmar

- **«Entré a una batalla y no me deja jugar porque no tengo tanques»** — error · 1 jugador nuevo (0 batallas, versión del 16/11)
  - Parece arreglado el 17/11 (`fixNation` en `rapida.js`), un día después de esa versión, y la prueba automática «jugador nuevo» pasa. Si vuelve a aparecer en una versión nueva, sube al primer lugar.

## Hecho

- 30/12/2026 · Las opiniones no llegaban al panel (`window.nube` en `opinion.js`).
