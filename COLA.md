# Cola de trabajo de TaraWar

Lo que pidieron los jugadores, para ir haciéndolo **de a uno**. Las opiniones salen de `/panel/`, solapa Opiniones.
Cómo se usa: se toma el primero que esté en **Pendiente**, se hace, se prueba, se sube y se pasa a **Hecho** con la fecha. No se empieza otro sin que Sebastián diga que siga. Al revisar opiniones nuevas, sumarlas acá (juntar las repetidas y subir el contador) y actualizar «Revisado hasta».
Este archivo es público: resumir, nunca copiar contactos ni nombres.

**Revisado hasta:** 31/12/2026 16:19 (21 opiniones; el 30/12 se les contestó a 4 jugadores y el 1/1/2027 a 3 de ellos otra vez, que lleva tiempo)

## Pendiente

1. **Poder salir con el Abrams desde el principio de la batalla** — idea · 2 jugadores (31 y 35 batallas; al segundo se le contestó que se va a revisar)
   - La primera salida de cada batalla es gratis con todos los tanques menos los «de élite» (los que tienen `uses` en `VEH`): esos siempre cuestan puntos de la partida, que se juntan con otro tanque (`costOf` en `08-progresion.js`). Está hecho a propósito, así que es una decisión de diseño.
   - Para decidir con Sebastián: a) primera salida gratis también para los de élite, que siguen saliendo una sola vez; b) más baratos, pero no gratis; c) dejarlo y explicarlo mejor en el despliegue.
2. **Sumar el Panzer IV Ausf. G** — idea · 1 jugador
   - Ya estaba entre los tanques que faltan (CLAUDE.md). Va entre el F2 (BR 4.0) y el H (4.3); se puede partir del modelo `p4c` de `tanda8.js`. Chequear datos con fuentes.
3. **El juego se cierra solo en plena batalla** — error · 1 jugador (18 batallas, versión del 30/12, mapa Centro, calidad media) · contestado
   - Se le cerró con 10 minutos en el reloj y la partida sin terminar. Causa más probable (31/12): el juego juntaba unos 250 MB por batalla y el navegador cerraba la pestaña; arreglado en `limpieza.js`, falta que un jugador lo confirme. Se le pidió mapa, tanque y qué pasaba justo antes si se repite.
4. **Menos lag** — error · 1 jugador (27 batallas, placa Intel, calidad media, Prokhorovka) · contestado
   - Se le sugirió bajar la calidad y mandar la prueba de rendimiento de Ajustes. Relacionado con la pantalla borrosa (hecho el 2/1/2027).
   - Prueba de rendimiento de otro jugador (31/12, Mac con Apple M1, versión 20261231-1306): ~25 cuadros por segundo en baja, ~16 en media y ~5 en alta. Se le sugirió jugar en baja.
5. **Las luces de freno del Abrams no andan** — error · 1 jugador (35 batallas) · contestado
   - Dice que «no titilan». Falta comprobarlo contra los demás tanques de la Guerra Fría.
   - 31/12: aclaró que la luz quedó metida adentro de la oruga y no en los focos de atrás. Se le contestó que se va a revisar.
6. **Partidas personalizadas para usar tanques de nivel alto (como el Panther)** — idea · 1 jugador (19 batallas) · no se le puede contestar
7. **Sumar el Leopard 2A8 (Alemania)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha
8. **Sumar el T-90 (Rusia)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha
9. **El mapa y los modelos se ponen totalmente blancos** — error · 1 jugador (25 batallas, versión 20261231-1306, jugando sin conexión) · contestado
   - Pasa de a ratos. Causa sin investigar. Se le pidió mapa, tanque y qué pasaba justo antes.
10. **Opción para apagar las cinemáticas de la artillería y los demás apoyos** — idea · 1 jugador (25 batallas) · contestado, sin fecha
11. **Blindaje adicional para el tanque (placas laterales)** — idea · 1 jugador (25 batallas) · contestado, sin fecha
12. **Sumar el M2A3 Bradley (EE. UU.)** — idea · 1 jugador (41 batallas) · contestado, sin fecha
13. **Sumar el M1A1 o el M1A2 Abrams (EE. UU.)** — idea · 1 jugador (41 batallas; cualquiera de los dos) · contestado, sin fecha

## Para confirmar

- **«Entré a una batalla y no me deja jugar porque no tengo tanques»** — error · 1 jugador nuevo (0 batallas, versión del 16/11)
  - Parece arreglado el 17/11 (`fixNation` en `rapida.js`), un día después de esa versión, y la prueba automática «jugador nuevo» pasa. Si vuelve a aparecer en una versión nueva, sube al primer lugar.

## Hecho

- 2/1/2027 · **La pantalla se ve borrosa o pixelada en batalla** (2 jugadores; falta que lo confirmen). El ajuste automático bajaba la resolución primero y hasta el 52 % (39 % de la pantalla en calidad baja), y casi no la recuperaba.
  - Ahora baja antes el detalle de lejos y las sombras; la resolución no pasa del 76 % (66 % de la pantalla en calidad baja), vuelve a subir desde 54 cuadros por segundo y la primera vez avisa dónde se apaga. En una compu muy justa puede ir algo más lento que antes.
- 2/1/2027 · Los aviones de la 2ª Guerra sonaban a gatling al ametrallar (pedido de Sebastián): ahora suenan con tiros grabados, según las armas de cada uno; también el Pucará.
- 1/1/2027 · **Los sacan de la partida sin motivo** (1 jugador, dice que también a sus amigos; contestado, falta que lo confirme). Armar un mapa pesado trababa la compu más que los 10 s del latido y se la daba por desconectada.
  - Medido sin dibujar (Aeropuerto, Cordillera y Paso de la Patria son los peores): 3,5–4 s en la máquina de pruebas, 14–17 s con el procesador frenado 4 veces y 22–28 s frenado 6 veces.
  - Ahora el que arma el mapa avisa y se lo espera 45 s; si no avisó pero el enlace sigue vivo, 30 s; la traba propia no se le cuenta al otro; si igual se corta, el invitado vuelve a la misma sala y recupera su lugar antes de pasar a ser anfitrión. Si alguien se va de verdad, el relevo tarda lo mismo que antes (unos 10 s) o menos (1 s si sale al menú o recarga).
- 30/12/2026 · Las opiniones no llegaban al panel (`window.nube` en `opinion.js`).
