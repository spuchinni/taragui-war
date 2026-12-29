# Créditos y licencias de terceros

Lo que el juego usa y no hizo su autor. Todo lo de esta lista permite uso comercial. En el juego: Ajustes → Créditos (`js/creditos.js`).

## Bibliotecas
| Qué | Uso | Licencia | ¿Uso comercial? |
|---|---|---|---|
| three.js r128 (cdnjs) | motor 3D | MIT | Sí |
| PeerJS (unpkg) | partidas online P2P | MIT | Sí |
| Firebase (gstatic) | cuentas y salas | Términos de Google Firebase | Sí |
| Saira Condensed (Google Fonts) | tipografía | SIL Open Font License | Sí |
| Logo `img/logo-tarawar.webp` | recorte de `herramientas/logo/original-gemini.webp` | hecho por Sebastián con Gemini | Sí |
| Anton (Google Fonts, vía @fontsource/anton) | letra de la chapa de `herramientas/logo/hacer.py` | SIL Open Font License | Sí |
| SDK de CrazyGames | solo en el paquete de CrazyGames | Términos de CrazyGames | Sí, dentro de CrazyGames |

## Sonidos (`snd/`)
Recortados y comprimidos para el juego.

| Archivo | Origen | Licencia | Estado |
|---|---|---|---|
| cannon_0/1, expl_0, idle_0, turret_0, sboom_0 | Freesound, qubodup | CC0 / dominio público | ✅ |
| drive_0 (tanque en marcha) | Freesound #329800: greatmganga, "t26_moving_01.wav" | CC0 | ✅ (verificado por Sebastián, 19/11/2026) |
| static_0, squelch_0 (radio) | Freesound #524204 / #524205: JovianSounds, "Radio Static" y "Radio Sign Off / Squelch" | CC0 | ✅ (verificado 19/11/2026) |
| metal_0/1 (impacto en el blindaje) | Freesound #264889 / #267284: EpicWizard, "Metal Shed Door" | CC0 | ✅ (verificado 19/11/2026) |
| ric_0 / ric_1 (rebote) | Freesound #148840 / #148827: cedarstudios, "ricochet.mp3" / ".22 ricochet.mp3" | CC0 | ✅ (verificado 19/11/2026) |
| thump_0–3 (cañonazos lejanos de la artillería) | Freesound #517747 danlucaz, #879283 qvantor, #320788 kostrava ("distant explosion(s)") | CC0 | ✅ (verificado 19/11/2026) |
| prop_0 (avioneta, bucle de 3,7 s) | Freesound #648720: itinerantmonk108, "bi-plane flyby" | CC0 | ✅ (verificado 19/11/2026; también se probaron #431206 oscaraudiogeek y #251971 clif_creates) |
| jettaxi_0 / jetroar_0 / jetfar_0 (aviones de línea del aeropuerto: rodaje, plena potencia de cerca y despegue lejano, bucles de 6–7 s) | Freesound #843280 joeffl "Airport, Exterior, Orlando International (MCO)", #436511 Sonicwave32 "Airbus A330 takeoff", #251973 clif_creates "Takeoff 1 (Distant)" | CC0 | ✅ (verificado en Freesound, 22/11/2026) |
| m2quad_0 / m2tail_0 (ráfaga de las 4 M2 del M16 MGMC armada con los tiros de una .50 real, y el eco al soltar) | Freesound #160355 qubodup "Air Defense Artillery Avenger Training .50cal" | CC0 | ✅ (verificado en Freesound, 22/11/2026) |
| mgburst_0, mgshot_0, siren_0, flyover_0 | Pixabay (freesound_community) | Licencia de contenido de Pixabay (uso comercial permitido dentro del juego; no se puede revender el sonido suelto) | ✅ |
| fighter_0 (aviones de apoyo de la 2ª Guerra: tramo a plena potencia en bucle de 3,15 s) | Pixabay: "Sound Effect WW2 Fighter Plane Takeoff" de scottishperson (n.º 333260) | Licencia de contenido de Pixabay | ✅ |
| menu_0 (tema del menú, 12,3 s del medio en bucle) | Pixabay: "Military War" de mfcc (n.º 620908) | Licencia de contenido de Pixabay | ✅ |
| smg_0 (subfusil Sterling), hatcho_0 / hatchc_0 (escotilla), pass_0 (tanque que pasa), mag_0 / magshot_0 (MAG del TAM: grabación de una M240B), tool_0 / chain_0 (herramientas del mecánico: clavadora y cadenas), truck_0 (motor de las semiorugas: grabación de un camión grúa) | GFXSounds (cuenta gratis) | Licencia estándar de GFXSounds: uso permitido con crédito y link a https://gfxsounds.com; no se pueden repartir los sonidos sueltos | ✅ (crédito en el juego: Ajustes → Créditos) |
| video/intro.mp4 e intro-en.mp4 (música) | Pixabay: "War Horn and Drums" de soundmarker33 (n.º 512545) | Licencia de contenido de Pixabay | ✅ |
| plane_0, ric_2/3, shellin_0–3, bombw_0, nukew_0, nukeb_0, gau8_0 | **Hechos por código** para el juego (`herramientas/sonidos/sintetizar.py`, ruido y osciladores) | Propios | ✅ |
| taller_0, obra_0–6 (taller del garaje) | Mezcla con `herramientas/sonidos/taller.py` de "Oculus Audio Pack 01" by Oculus VR, LLC (obra en marcha, sala de máquinas, yunque, golpes, herramientas, sierra y pasos); con eco de galpón | **CC BY 4.0** (nombrado en Ajustes → Créditos) | ✅ |
| murmullo_0 (charla de la gente del garaje) | Voces de Kenney "Voiceover Pack" cortadas y superpuestas hasta que no se entiende ninguna palabra, más dos risas de "Oculus Audio Pack 01" | CC0 + CC BY 4.0 | ✅ |
| gritof_0–2, gritom_0–2, dolor_0–11, gentio_0/1 (mezcla de varios), vidrioc_0, perro_0/1, oveja_0/1, caballo_0 | "Oculus Audio Pack 01" by Oculus VR, LLC (https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/), bajado de github.com/facebookincubator/Meta-open-sound; recortado, nivelado y con eco | **CC BY 4.0** (uso comercial permitido; obliga a nombrarlo y decir que se modificó: está en Ajustes → Créditos) | ✅ |
| vidrioc_1, vidriog_2/3 y vidriog_1, vidrioc_2, vidriog_0 (vidrios); vaca_0/1 | Freesound por medio de ESC-50: #233605 Agaxly; #203373, #203375, #203371 y #203377 C_Rogers; #112213 m1a2t3z4; vacas #117795 felix.blume y #181955 qubodup | CC0 según la lista de licencias de ESC-50, clip por clip | ✅ (falta mirarlo en Freesound) |
| infamb_0, intro_0 | Mezcla hecha por código con las grabaciones CC0 de qubodup + ráfagas y viento sintéticos | Propios + CC0 | ✅ |

Hasta noviembre de 2026 varios de esos eran grabaciones de Freesound/Pixabay (greatmganga, JovianSounds, PWLPL, TommyLynn,
EpicWizard, cedarstudios y otros) cuya licencia no se pudo confirmar; se reemplazaron para poder publicar y cobrar sin dudas. El 19/11/2026 Sebastián confirmó en Freesound que greatmganga, JovianSounds, EpicWizard y cedarstudios son CC0 y esas grabaciones volvieron (el ric_1 que había en el repo estaba roto; Sebastián pasó el original). La avioneta y los cañonazos lejanos pasaron a grabaciones CC0 nuevas que eligió él (thump_0–3, prop_0).
Si se agrega un sonido nuevo, anotarlo acá con su página y licencia (solo CC0 o licencias que permitan uso comercial).

## Voces de radio (`voz/`)
Generadas con **TTSMaker** (es, en-gb, en-us, de, ru; 14 frases por idioma). ✅ El sitio oficial (ttsmaker.com) dice que el audio generado se puede usar
comercialmente gratis y que el usuario tiene todos los derechos de uso. Guardar una captura de esa página por si cambian la política.

Voz de radio en castellano (`voz/radio/`: coordenadas, números, "¡Fuego!", Alfa/Bravo/Charlie, capturamos, perdimos, bombarderos en camino): grabada por Sebastián Puchinni, autor del juego. ✅ Propia.

Órdenes gritadas (`voz/orden/<idioma>_<número>.mp3`, 27/12/2026), todas de personas, armadas con `herramientas/sonidos/voces.py`:
- us (también Reino Unido): Kenney "Voiceover Pack" (actor Jeffrey M. Smith), CC0 ✅. de: boomerangquest, "German Orders" (Freesound #237294 y #237290), CC0 ✅.
- ru: qubodup, "Russian Cheeky Soldier Voice" (Freesound #212429), **CC BY 4.0** (hay que nombrarlo: está en Ajustes → Créditos) ✅. Alemán y ruso se tomaron, ya recortados, de github.com/GusHRSGH/frente-leste.
- Las demás naciones no tienen: falta grabarlas con una persona.

## Imágenes
- `img/portada-nueva.jpg` y el logo: ilustración del autor hecha con herramientas de IA (Gemini / ChatGPT). Se pueden usar; la protección legal de imágenes hechas con IA todavía no está clara.
- Texturas del hangar (`img/hangar/`): **Poly Haven, CC0** ✅ (https://polyhaven.com/license): concrete_floor_worn_001, garage_floor, factory_brick, corrugated_iron, brown_planks_09 y green_metal_rust, bajadas del espejo github.com/zuujis-cc0 (28/12/2026) y compactadas con `herramientas/hangar/texturas.py`.
- Texturas del suelo (`img/suelo/capas.webp` y `capas_n.webp`): **CC0** ✅. Poly Haven (https://polyhaven.com/license): brown_mud_dry, dense_sand y brown_mud_03; ambientCG (https://docs.ambientcg.com/license/): Grass004 y Rock030. Bajadas del espejo github.com/zuujis-cc0 (29/12/2026) y compactadas con `herramientas/suelo/fotos.py`.
- Texturas de casas y árboles (`img/casas/capas.webp` y `capas_n.webp`): **ambientCG, CC0** ✅ (https://docs.ambientcg.com/license/): PaintedPlaster017, Bricks090, RoofingTiles007, Bark001, Planks012 y Bricks076A. Bajadas del espejo github.com/zuujis-cc0 (29/12/2026) y compactadas con `herramientas/casas/fotos.py`.
- Texturas del suelo y del acero: hechas por código (`herramientas/suelo/`).
- Mapas reales de Corrientes: datos de © colaboradores de OpenStreetMap (ODbL, **pide mencionarlo**: el juego muestra "© colaboradores de OpenStreetMap" junto al minimapa en esos mapas y en Ajustes → Créditos) y relieve de las teselas Terrarium (Mapzen/AWS, datos públicos).

## Íconos
- Tipografía TWIco (`css/iconos.css`, la arma `herramientas/iconos/hacer.py`): dibujos de **Material Design Icons** (Pictogrammers, Apache 2.0) ✅ y tres de **game-icons.net** (huella, explosión y hoja de roble; Lorc, Delapouite y colaboradores, **CC BY 3.0**: hay que nombrarlos, están en Ajustes → Créditos) ✅.
- Calcomanías y accesorios del tanque (`js/adornos.js`): dibujados por código.

## Datos históricos
Medidas y datos de los tanques: Tank Encyclopedia y manuales de época (los datos no tienen derechos; no se copian textos ni imágenes).


## Modelos 3D de personas
- **Ultimate Modular Men Pack** y **Ultimate Modular Women Pack**, de Quaternius (https://quaternius.com) — licencia **CC0 1.0** (dominio público). Convertidos para el juego en `modelos/gente.json` (civiles detallados).
