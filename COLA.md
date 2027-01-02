# Cola de trabajo de TaraWar

Lo que pidieron los jugadores, para ir haciéndolo **de a uno**. Las opiniones salen de `/panel/`, solapa Opiniones.
Cómo se usa: se toma el primero que esté en **Pendiente**, se hace, se prueba, se sube y se pasa a **Hecho** con la fecha. No se empieza otro sin que Sebastián diga que siga. Al revisar opiniones nuevas, sumarlas acá (juntar las repetidas y subir el contador) y actualizar «Revisado hasta».
Este archivo es público: resumir, nunca copiar contactos ni nombres.

**Revisado hasta:** 1/1/2027 21:39 (26 opiniones; el 30/12 se les contestó a 4 jugadores y el 1/1/2027 a 3 de ellos otra vez, que lleva tiempo)

## Pendiente

**Lanzamientos con fecha (Sebastián, 2/1/2027; están en el cartel «Novedades y eventos», `js/fabrica.js`: si cambia una fecha o una etapa, actualizarla ahí):**
- **6/1:** modo todos contra todos: 30 minutos, mapa al azar, cualquier tanque, munición limitada, aviones que tiran munición y reparaciones cada 2 o 3 minutos. Reglas confirmadas el 2/1: gana el que más puntos suma (se reaparece), primero contra bots, cualquier tanque contra cualquiera. Hecho el 2/1 contra bots (`js/eras/ffa.js`): el botón del hangar aparece solo ese día; para verlo antes, `?ffa=1`. Falta: que se pueda jugar online.
- **5 y 6/1:** animación de los Reyes Magos en el hangar (hecha el 2/1, `js/eras/reyes.js`; para verla antes, `?reyes=1`).
- **6/1:** nación Israel (hecha el 2/1, `js/israel.js`; se abre sola ese día, para verla antes `?israel=1`). **18/1:** nación Ucrania, sin empezar. Regla (2/1): las naciones que arrancan alto (BR 4 o más) no regalan nada, se compran todos los tanques, como ya hacen Israel, Brasil y Latinoamérica (requisito `abre`).
- **Sin fecha:** portaaviones y buques artilleros; falta definir el alcance con él.

1. **Sumar el Panzer IV Ausf. G** — idea · 1 jugador
   - Ya estaba entre los tanques que faltan (CLAUDE.md). Va entre el F2 (BR 4.0) y el H (4.3); se puede partir del modelo `p4c` de `tanda8.js`. Chequear datos con fuentes.
2. **El juego se cierra solo en plena batalla** — error · 1 jugador (18 batallas, versión del 30/12, mapa Centro, calidad media) · contestado
   - Se le cerró con 10 minutos en el reloj y la partida sin terminar. Causa más probable (31/12): el juego juntaba unos 250 MB por batalla y el navegador cerraba la pestaña; arreglado en `limpieza.js`, falta que un jugador lo confirme. Se le pidió mapa, tanque y qué pasaba justo antes si se repite.
3. **Menos lag** — error · 1 jugador (27 batallas, placa Intel, calidad media, Prokhorovka) · contestado
   - Se le sugirió bajar la calidad y mandar la prueba de rendimiento de Ajustes. Relacionado con la pantalla borrosa (hecho el 2/1/2027).
   - Prueba de rendimiento de otro jugador (31/12, Mac con Apple M1, versión 20261231-1306): ~25 cuadros por segundo en baja, ~16 en media y ~5 en alta. Se le sugirió jugar en baja. En la rama `claude/menos-geometria` (2/1, sin publicar) Baja dibuja ~28 % menos triángulos y Media ~35 %. Falta que repita la prueba con `PRUEBA.correr({fija:1})`: enchufada, sin Modo de bajo consumo, con las otras pestañas cerradas y con WebGL en «Hardware accelerated» en chrome://gpu.
4. **Las luces de freno del Abrams no andan** — error · 1 jugador (35 batallas) · contestado
   - Dice que «no titilan». Falta comprobarlo contra los demás tanques de la Guerra Fría.
   - 31/12: aclaró que la luz quedó metida adentro de la oruga y no en los focos de atrás. Se le contestó que se va a revisar.
5. **Partidas personalizadas para usar tanques de nivel alto (como el Panther)** — idea · 2 jugadores (19 y 36 batallas) · a uno no se le puede contestar
   - El segundo (1/1) pide también un editor de mapas.
6. **Sumar el Leopard 2A8 (Alemania)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha
7. **Sumar el T-90 (Rusia)** — idea · 1 jugador (lo pidió 2 veces) · contestado, sin fecha
8. **El mapa y los modelos se ponen totalmente blancos** — error · 1 jugador (25 batallas, versión 20261231-1306, jugando sin conexión) · contestado
   - Pasa de a ratos. Causa sin investigar. Se le pidió mapa, tanque y qué pasaba justo antes.
9. **Opción para apagar las cinemáticas de la artillería y los demás apoyos** — idea · 1 jugador (25 batallas) · contestado, sin fecha
10. **Blindaje adicional para el tanque (placas laterales)** — idea · 1 jugador (25 batallas) · contestado, sin fecha
11. **Sumar el M2A3 Bradley (EE. UU.)** — idea · 1 jugador (41 batallas) · contestado, sin fecha
12. **Sumar el M1A1 o el M1A2 Abrams (EE. UU.)** — idea · 1 jugador (41 batallas; cualquiera de los dos) · contestado, sin fecha
13. **El King Tiger se siente flojo** — balance · 1 jugador (35 batallas; no sabe si es él o el tanque)
   - Revisar datos contra las fuentes: blindaje, perforación, recarga y contra quién sale.
14. **Que exploten los tanques de combustible del SU-100 y el T-34, y que el tanque se frene mientras arde** — idea · 1 jugador (38 batallas)
15. **Mover, agrandar y achicar las calcomanías** — idea · 1 jugador (38 batallas)

## Para confirmar

- **«Entré a una batalla y no me deja jugar porque no tengo tanques»** — error · 1 jugador nuevo (0 batallas, versión del 16/11)
  - Parece arreglado el 17/11 (`fixNation` en `rapida.js`), un día después de esa versión, y la prueba automática «jugador nuevo» pasa. Si vuelve a aparecer en una versión nueva, sube al primer lugar.

## Hecho

- 2/1/2027 · **«Se me reinició la cuenta y perdí todo el progreso»** (1 jugador; no lo había perdido, falta que lo confirme). Mientras la nube no contestaba se abría `tw2_progress`, que con la cuenta invisible queda congelado en las primeras batallas.
  - Ahora se abre el último progreso de la cuenta guardado en ese navegador (`nubePrevia`, `nube.js`), y si otro aparato guardó mientras tanto, se juntan. Prueba automática: «cuenta: al abrir se ve su progreso».
- 2/1/2027 · Entrenamiento más claro (pedido de Sebastián): lista de pasos siempre a la vista, tecla O para volver a ver qué hacer (en batalla, objetivo y secundarios), dos cajas con dos tanques que llegan en camión y no se pierden, y cartel «En fábrica» en el hangar.
- 2/1/2027 · El Abrams «AJRM» ya no se regala: sale al azar en la ruleta diaria, y al que lo tenía regalado se le saca (pedido de Sebastián).
- 2/1/2027 · La prueba de rendimiento mostraba siempre la misma animación: ahora sortea mapa, tanques y cámara en cada corrida (pedido de Sebastián).
- 2/1/2027 · **Poder salir con el Abrams desde el principio de la batalla** (2 jugadores). Decisión de Sebastián: ya no hay tanques «de élite». El M1 Abrams, el «AJRM» y el Leopard 2A4 son principales comunes: se investigan en su BR después del principal anterior, la primera salida es gratis y pueden volver a salir.
- 2/1/2027 · **La pantalla se ve borrosa o pixelada en batalla** (2 jugadores; falta que lo confirmen). El ajuste automático bajaba la resolución primero y hasta el 52 % (39 % de la pantalla en calidad baja), y casi no la recuperaba.
  - Ahora baja antes el detalle de lejos y las sombras; la resolución no pasa del 76 % (66 % de la pantalla en calidad baja), vuelve a subir desde 54 cuadros por segundo y la primera vez avisa dónde se apaga. En una compu muy justa puede ir algo más lento que antes.
- 2/1/2027 · Los aviones de la 2ª Guerra sonaban a gatling al ametrallar (pedido de Sebastián): ahora suenan con tiros grabados, según las armas de cada uno; también el Pucará.
- 1/1/2027 · **Los sacan de la partida sin motivo** (1 jugador, dice que también a sus amigos; contestado, falta que lo confirme). Armar un mapa pesado trababa la compu más que los 10 s del latido y se la daba por desconectada.
  - Medido sin dibujar (Aeropuerto, Cordillera y Paso de la Patria son los peores): 3,5–4 s en la máquina de pruebas, 14–17 s con el procesador frenado 4 veces y 22–28 s frenado 6 veces.
  - Ahora el que arma el mapa avisa y se lo espera 45 s; si no avisó pero el enlace sigue vivo, 30 s; la traba propia no se le cuenta al otro; si igual se corta, el invitado vuelve a la misma sala y recupera su lugar antes de pasar a ser anfitrión. Si alguien se va de verdad, el relevo tarda lo mismo que antes (unos 10 s) o menos (1 s si sale al menú o recarga).
- 30/12/2026 · Las opiniones no llegaban al panel (`window.nube` en `opinion.js`).
