# Cola de trabajo de TaraWar

Lo que pidieron los jugadores, para ir haciéndolo **de a uno**. Las opiniones salen de `/panel/`, solapa Opiniones.
Cómo se usa: se toma el primero que esté en **Pendiente**, se hace, se prueba, se sube y se pasa a **Hecho** con la fecha. No se empieza otro sin que Sebastián diga que siga. Al revisar opiniones nuevas, sumarlas acá (juntar las repetidas y subir el contador) y actualizar «Revisado hasta».
Este archivo es público: resumir, nunca copiar contactos ni nombres.

**Revisado hasta:** 31/12/2026 16:19 (21 opiniones; el 30/12 se les contestó a 4 jugadores y el 1/1/2027 a 3 de ellos otra vez, que lleva tiempo)

## Pendiente

1. **Los sacan de la partida sin motivo** — error · 1 jugador, dice que también a sus amigos (21 batallas, versión 20261231-1306) · contestado
   - Jugaban batallas por separado y charlaban. Se le preguntó si sale algún mensaje, si les pasa a todos a la vez y cuánto llevaban jugando.
   - Causa muy probable (1/1/2027, reproducida con dos jugadores simulados): si la compu de uno se traba más de 10 s, el latido del final de `16-online.js` lo da por desconectado. Con 6 s no pasa; con 13 s, sí. Si se traba el anfitrión, los invitados se van; si se traba un invitado, el anfitrión lo echa. Los dos quedan como anfitriones de batallas separadas (`asumir` en `relevo.js`). Falta medir cuánto se traba una compu lenta al armar el mapa.
   - Arreglo propuesto: avisar antes de armar el mapa, esperar más (30–45 s) mientras carga, no contar el tiempo en que la propia compu estuvo trabada y volver solo a la misma sala.
2. **La pantalla se ve borrosa o pixelada en batalla** — error · 2 jugadores (18 y 21 batallas, versiones del 27 y 28/12, Normandía)
   - Causa casi segura: el ajuste automático de `js/eras/fluidez.js` (desde el 27/12). Si no llega a 48 cuadros por segundo baja la resolución hasta el 52 % (`RES`), y solo la vuelve a subir si pasa de 57.
   - Idea: piso más alto (cerca de 75 %), bajar antes el detalle de lejos y las sombras, y avisar la primera vez dónde se apaga. Mirar también si el rendimiento del 30/12 ya lo mejora.
3. **Poder salir con el Abrams desde el principio de la batalla** — idea · 2 jugadores (31 y 35 batallas; al segundo se le contestó que se va a revisar)
   - La primera salida de cada batalla es gratis con todos los tanques menos los «de élite» (los que tienen `uses` en `VEH`): esos siempre cuestan puntos de la partida, que se juntan con otro tanque (`costOf` en `08-progresion.js`). Está hecho a propósito, así que es una decisión de diseño.
   - Para decidir con Sebastián: a) primera salida gratis también para los de élite, que siguen saliendo una sola vez; b) más baratos, pero no gratis; c) dejarlo y explicarlo mejor en el despliegue.
4. **Sumar el Panzer IV Ausf. G** — idea · 1 jugador
   - Ya estaba entre los tanques que faltan (CLAUDE.md). Va entre el F2 (BR 4.0) y el H (4.3); se puede partir del modelo `p4c` de `tanda8.js`. Chequear datos con fuentes.
5. **El juego se cierra solo en plena batalla** — error · 1 jugador (18 batallas, versión del 30/12, mapa Centro, calidad media) · contestado
   - Se le cerró con 10 minutos en el reloj y la partida sin terminar. Causa más probable (31/12): el juego juntaba unos 250 MB por batalla y el navegador cerraba la pestaña; arreglado en `limpieza.js`, falta que un jugador lo confirme. Se le pidió mapa, tanque y qué pasaba justo antes si se repite.
6. **Menos lag** — error · 1 jugador (27 batallas, placa Intel, calidad media, Prokhorovka) · contestado
   - Se le sugirió bajar la calidad y mandar la prueba de rendimiento de Ajustes. Relacionado con el 2.
   - Prueba de rendimiento de otro jugador (31/12, Mac con Apple M1, versión 20261231-1306): ~25 cuadros por segundo en baja, ~16 en media y ~5 en alta. Se le sugirió jugar en baja.
7. **Las luces de freno del Abrams no andan** — error · 1 jugador (35 batallas) · contestado
   - Dice que «no titilan». Falta comprobarlo contra los demás tanques de la Guerra Fría.
   - 31/12: aclaró que la luz quedó metida adentro de la oruga y no en los focos de atrás. Se le contestó que se va a revisar.
8. **Partidas personalizadas para usar tanques de nivel alto (como el Panther)** — idea · 1 jugador (19 batallas) · no se le puede contestar
9. **Sumar el Leopard 2A8 (Alemania)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha
10. **Sumar el T-90 (Rusia)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha
11. **El mapa y los modelos se ponen totalmente blancos** — error · 1 jugador (25 batallas, versión 20261231-1306, jugando sin conexión) · contestado
   - Pasa de a ratos. Causa sin investigar. Se le pidió mapa, tanque y qué pasaba justo antes.
12. **Opción para apagar las cinemáticas de la artillería y los demás apoyos** — idea · 1 jugador (25 batallas) · contestado, sin fecha
13. **Blindaje adicional para el tanque (placas laterales)** — idea · 1 jugador (25 batallas) · contestado, sin fecha
14. **Sumar el M2A3 Bradley (EE. UU.)** — idea · 1 jugador (41 batallas) · contestado, sin fecha
15. **Sumar el M1A1 o el M1A2 Abrams (EE. UU.)** — idea · 1 jugador (41 batallas; cualquiera de los dos) · contestado, sin fecha

## Para confirmar

- **«Entré a una batalla y no me deja jugar porque no tengo tanques»** — error · 1 jugador nuevo (0 batallas, versión del 16/11)
  - Parece arreglado el 17/11 (`fixNation` en `rapida.js`), un día después de esa versión, y la prueba automática «jugador nuevo» pasa. Si vuelve a aparecer en una versión nueva, sube al primer lugar.

## Hecho

- 30/12/2026 · Las opiniones no llegaban al panel (`window.nube` en `opinion.js`).
