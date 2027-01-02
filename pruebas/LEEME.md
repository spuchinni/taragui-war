# Pruebas automáticas

Abren el juego en Chromium (sin pantalla, con WebGL por software) y juegan solas. Fallan si aparece un error de
JavaScript, un error en la consola o un archivo del juego que no carga. Internet se corta (Firebase, PeerJS, fuentes):
el juego anda sin conexión, con bots.

| Prueba | Qué hace |
|---|---|
| abre y llega al menú (español / inglés) | Carga el juego, saltea la intro y espera el menú |
| jugador nuevo | Partida guardada vacía → "Jugar ahora" → "Elegí tu tanque" → 20 s de batalla con el entrenador |
| época 1, 2, 3 y 5 | Batalla de bots (modo espectador) en el primer mapa de cada época, 15 s (`?evento=1` abre las épocas de eventos) |
| campaña | Misión Alam Halfa: briefing → despliegue → 15 s con el objetivo en pantalla → se da por cumplida y sale el resumen |
| tanque destruido | Destruye 4 tanques (con y sin fuego): todos quedan con escotilla abierta y los tripulantes salen sin errores |
| cámara de muerte | Te destruye un tanque enemigo: la cámara vuela hasta él con el cartel "Te destruyó…" y Espacio la saltea |
| cámara de muerte, casos que fallaban | Recuadro de otro tiro, tecla apretada, pausa, casa baja en el medio y final limpio |
| munición recomendada | Botón del despliegue y ventana con la animación y los ángulos |
| radio | Con 30 s de fuego continuo la frase sale 2 veces, los tiros propios se siguen anunciando y dos urgentes no se pisan |
| AJRM | No se regala, se le saca al que lo tenía, y sale una sola vez en la ruleta |
| Abrams y Leopard 2A4 | Piden el principal anterior, primera salida gratis y pueden volver |
| fluidez automática | Baja primero el detalle, respeta el piso de resolución y la recupera |
| armas de los aviones | La gatling es solo del A-10; cada avión de la 2ª Guerra y el Pucará con sus tiros |
| latido | En línea se espera al que arma el mapa o está trabado, no se cuenta la traba propia, y el que se corta recupera su lugar al volver |
| fin del entrenamiento | Las dos cajas esperan aunque se recargue, no salen arriba de una batalla y los dos tanques quedan en camino |
| ayuda (tecla O) | Pasos del entrenamiento y lo ya explicado; en batalla, objetivo y secundarios sin frenar |
| cartel de fábrica | Novedades por llegar, etapas y fabricación en 3D |
| Reyes Magos | Son personas del juego (malla con huesos); la animación pasa por los tres regalos, lleva al cartel de fábrica y el hangar vuelve |
| Rendimiento | En Baja, árboles livianos de lejos, terreno de afuera en sectores y aves simples; en Alta, todo igual que antes |
| Israel (`?israel=1`) | Los ocho tanques, el requisito de la nación, que al abrirla no regale ninguno y una batalla con el Merkava |
| Todos contra todos (`?ffa=1`) | El botón, elegir tanque, bots cada uno por su cuenta, las cajas, el final con premio y que después una batalla normal ande igual |

## Correrlas

En GitHub corren solas en cada subida a `main` (`.github/workflows/pruebas.yml`); el resultado está en la pestaña
**Actions** y GitHub avisa por mail si fallan. El informe con capturas queda para bajar como `informe-pruebas`.

En la compu (hace falta Node y Python 3):

```bash
cd pruebas
npm install
npx playwright install chromium
npx playwright test
```

Tardan unos 5 minutos. Para correr una sola: `npx playwright test -g "época 3"`.

## Agregar pruebas

En `juego.spec.js`. `abrir(page, params)` abre el juego y devuelve la lista de errores, `jugar(page, s)` deja correr
la batalla `s` segundos y comprueba que avance, y `sinErrores(errores)` falla si hubo alguno (todo en `ayuda.js`).
