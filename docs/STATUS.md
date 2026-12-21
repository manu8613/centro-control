# Estado

Versión publicada: v2.22.0 (v2.23.0 y v2.24.0 en PR) · Commit de referencia: `e28baf1` · Actualizado: 2026-12-02

## Funciona (comprobado)
- v2.28.0 (PR): casilla «Avisar si las baterías tienen SOC muy distinto» en Detección de problemas para apagar el aviso «Baterías desequilibradas entre sí» (el sensor y el marcador de diferencia siguen). Probado con pytest (prueba nueva que falla sin el cambio); falta desactivarlo en la casa real.
- v2.27.0 (PR): botón ▦ Libre / ⇅ Vertical / ⇆ Horizontal por sección en Diseño y panel al 100 % del ancho (sin tope de 1800 px, huecos rellenados y secciones que se estiran hasta el borde). Probado en Chrome sin pantalla a 2560, 1735, 1340, 800 y 390 px (sin desbordes ni errores de consola); falta verlo en la tablet real.
- v2.25.2 (PR): el cambio de pestaña con el dedo ya no deja la pantalla vacía: la pestaña que se va (copia) y la nueva se mueven a la vez como un carrusel, sin fundido. Medido en un vídeo de la tablet real (vacíos de 150 a 650 ms) y en Chrome sin pantalla con toques reales (hueco entre páginas de 16 px, nunca vacío); falta ver el resultado en la tablet real.
- v2.25.1 (PR): el deslizamiento entre pestañas es dinámico (el contenido sigue al dedo, sale y entra con animación, goma en los extremos, vuelve si no se llega al umbral, vale el golpe rápido). Probado en Chrome sin pantalla con toques reales (CDP) midiendo la transición cuadro a cuadro; falta en la tablet real.
- v2.25.0 (PR): deslizar el dedo por el contenido cambia de pestaña (izquierda = siguiente, derecha = anterior), con opción para quitarlo por dispositivo en Configuración. Probado en Chrome sin pantalla con toques reales (CDP); falta en la tablet real.
- v2.24.0 (PR): SOC real opcional por batería (sensor extra, junto al del BMS con su desvío y en la gráfica de 48 h) y gráfica temporal de desfase real frente al del BMS (a retirar tras calibrar). Probado con pytest y sintaxis del panel; falta verlo en la casa real con el contador propio de ESPHome.
- v2.23.0 (PR): SiAR es opcional y viene de la integración SiAR (`manu8613/siar-ha` ≥ 0.2.0, acción `siar.get_readings`); fuera las consultas y credenciales propias. Probado con pytest y en Home Assistant 2026.11.3 con las dos integraciones y un SiAR simulado: actualización desde la 2.22.0 (borra credenciales, reconoce la estación), alta, Configurar → Solar y tarjeta del panel.
- v2.22.0 (PR): tarjeta Sol con la trayectoria real del sol (altura frente a hora, escala fija del año, referencia del 21 de junio), altura, azimut y mediodía solar; corregido el punto que no caía sobre el arco. Comprobado en Chrome sin pantalla (tarde de noviembre, noche y 21 de junio) y la posición frente al cálculo en Python (misma cifra).
- v2.21.1 (PR): SiAR lee las respuestas en Windows-1252/Latin-1 (en la casa real fallaba con `0xe1`) y muestra el mensaje real de la estación. Probado con pytest con un 403 en Latin-1; falta ver el mensaje real.
- v2.21.0 (PR): rendimiento real de cada string frente a su ficha técnica (irradiancia de sensor u Open-Meteo, temperatura exterior, NOCT y coeficiente de Pmax), sensores por string y globales, y sección en la pestaña Solar; además, rendimiento medido con la irradiancia de una estación SiAR (clave API o token de REGEUS) y fuente de irradiancia configurable (automática, Open-Meteo, SiAR o sensor). Probado con pytest (con Open-Meteo y SiAR simulados) y en Chrome sin pantalla con dos strings; falta verlo en la casa real con días despejados.
- v2.20.1 (PR): corregido el solape momentáneo de secciones en el móvil: el empaquetado se recalcula dentro del `ResizeObserver` (antes de pintar) y 700 ms después de cada refresco. Reproducido en Chrome sin pantalla con iconos que crecen tarde: de 2 fotogramas pintados con solape (236 px) a 0.
- v2.20.0 (PR): Diseño sin huecos muertos (las secciones se empaquetan en filas de 8 px), arrastrar secciones enteras por su asa ✥ a la columna elegida soltar tarjetas en cualquier espacio libre (van a la sección más cercana), crear secciones nuevas de ancho y alto elegidos, marcadores de aguja propios y los de autosuficiencia como tarjetas sueltas. Probado en Chrome sin pantalla a 1735 px con ratón real y con eventos táctiles simulados; falta en la tablet real.
- v2.19.0: Puente de mando con autosuficiencia, sol, temperaturas, persianas y estores. Falta verlo en la casa real.
- v2.19.0 (PR): Puente de mando con marcadores de autosuficiencia (ahora y hoy), salida y puesta del sol, temperatura media de casa con máxima y mínima por estancia y la exterior, y control de persianas y estores por separado. Probado con pytest y Chrome sin pantalla (escritorio y móvil, con y sin entidades, botones y deslizador); hora del sol comparada con astral; falta verlo en la casa real.
- v2.18.0: la pestaña Caldera detecta colisiones del bus eBUS con el Tado (cortes de señal y reinicios de ebusd, confirmados con la conexión del bridge del Tado), avisa por el servicio de notificación y permite hacer pruebas de convivencia por configuración de ebusd. Probado con pytest y Chrome sin pantalla; falta probarlo en la casa real.
- v2.17.1: la barra de pestañas se desliza con el dedo sin cortarse y deja llegar a Configuración (ya no se reconstruye en cada refresco ni mientras se toca). Probado en Chrome sin pantalla antes y después; falta en la tablet real.
- v2.17.0 (PR): la pestaña Caldera solo avisa de lo que se elija en Configuración (por dispositivo; por defecto, solo las averías de la caldera) y no enseña nada si no salta ninguno. Probado en Chrome sin pantalla con presión alta, estado S.41, falta de señal y avería, con selección, recarga y «Ninguno»; falta verlo en la casa real.
- v2.16.1: la pestaña Caldera aguanta lecturas que se pierden un momento (conserva el último valor 15 min), avisa de falta de señal del bus solo si dura más de 5 min y conserva el historial de la llama si falla una lectura. Probado en Chrome sin pantalla con lecturas no disponibles, cortes de señal y fallos del historial; falta verlo en la casa real.
- v2.16.0: pestaña Caldera con las entidades de ebusd (detección automática en el registro, plataforma MQTT, circuito «bai»): indicadores de aguja, estado S.xx, ciclo de quemado de 24 h con avisos y peligro, contadores y gráficas. Probada en Chrome sin pantalla con valores reales de una caldera e historial simulado; falta verla en la casa real.
- v2.15.0 (PR, sobre la rama de la v2.14.0): modo Diseño con arrastre con el dedo (asa ✥), ocultar tarjetas y títulos, y «Añadir» indicadores y gráficas de cualquier entidad en cualquier pestaña. Probado con toques simulados en Chrome sin pantalla; falta en la tablet real.
- v2.14.0 (PR): botón «Probar ventana de llamada» en Configuración, con lista en vivo (sensor, vídeo, audio, abrir, colgar). Probado con cámara simulada; falta en el videoportero real.
- v2.13.0: ventana del videoportero con botones «Activar audio» y «Colgar» además de «Abrir puerta». Probada con llamada simulada en Chrome sin pantalla; falta en el videoportero real (que el flujo de la cámara traiga sonido y qué entidad cuelga la llamada).
- Integración HACS con panel propio en JS, CI (pytest, hassfest, HACS) y release automática con ZIP.
- Detecta Gas TUR si está instalado.
- v2.6.0: botón Rotar + pestaña Configuración (rotación de pestañas por dispositivo). Falta probarla en la tablet real.
- v2.7.0: Solar con controles del Deye (carga por red, programas 1 y 2), nubosidad a 5 días y recomendación de carga nocturna. Probado con las opciones reales de un Deye (Solarman).
- v2.9.1 (PR): indicador «Hucha restante» en la pestaña Luz.
- v2.9.0: importar facturas de luz en PDF desde la pestaña Luz (necesita Factusol 0.2.0). Probado con datos simulados; falta con la casa real.
- v2.8.0: pestaña Luz junto a Gas con los datos de Factusol (detección por registro de entidades) e importación de CSV de la distribuidora, calibración, reconstrucción del historial y registro de facturas. Probada con estados simulados y pytest; falta probarla en la casa real.
- v2.7.6: la barra de pestañas va en una línea con deslizamiento y flechas ‹ › en vez de quedar tapada por Rotar/Diseño.
- v2.7.5: pestañas visibles/ocultas por dispositivo en Configuración (las ocultas no rotan).
- v2.7.4: intensidad de carga por red en vatios y limitada a la potencia contratada menos el consumo de la casa; programas 1 y 2 sin deslizador de potencia; SOC nocturno manual junto al aconsejado; tarjetas Estado/Fallo/Alarma del inversor en verde/ámbar/rojo; pestaña Enchufes y luces/enchufes dinámicos; mapas de nubes (radar) y rayos al final de Temperaturas; ventana emergente del videoportero con imagen en directo y botón de abrir puerta (opcional). Sin probar en el videoportero real.
- v2.7.3: previsión de nubes robusta (reintento cada 2 min, daily/twice_daily/hourly, hora local) y diagnóstico en el sensor y en la pestaña Solar.
- v2.7.2: controles numéricos del Deye con valor exacto en tiempo real y caja editable.
- v2.7.1: «Aplicar» actúa sobre los programas de madrugada (1 y 2 antes de las 08:00).

## En curso
- Nada.

## Pendiente / por verificar
- SiAR (v2.23.0): fusionar antes el PR de la 0.2.0 de `siar-ha`; falta verlo en la casa real con datos de la estación.
- Aviso de Home Assistant 2026.11: `entity.py` usa el parámetro `via_device`, que deja de funcionar en la 2027.8 (cambiar a `via_device_id`; teniendo en cuenta el mínimo de `hacs.json`).
- Rendimiento real (v2.21.0): comparar unos días despejados con la producción real; si Open-Meteo se queda corto o largo en esta zona, valorar un sensor de irradiancia propio.
- Dependabot añadido en este cambio: revisar los primeros PR que abra.

## Últimos cierres
<!-- Pegar aquí el bloque CIERRE de cada tarea (ver CLAUDE.md). Conservar solo los 5 últimos. -->

**Centro de Control · feat/disposicion-tarjetas · v2.27.0**
- Objetivo: poder colocar las tarjetas de una sección en vertical u horizontal y que el panel aproveche siempre toda la ventana.
- Cambios: `L.o` por sección y botón `sec-o` (clases `ov`/`oh`, vuelta a una columna en ≤ 690 px); `_fill()` (estira secciones hacia columnas libres, se rehace al cambiar el número de columnas); `main` sin `max-width`, cuadrícula `row dense` y `minmax(min(320px,100%),1fr)`; botones de sección que saltan de línea con el `padding-top` calculado en `_pack()`.
- Pruebas: pytest; Chrome sin pantalla con persianas y estores simulados en las tres colocaciones y a cinco anchos.
- Pendientes: verlo en la tablet real.

**Centro de Control · fix/caldera-cortes-breves · v2.16.1**
- Objetivo: que la pestaña Caldera no vaya y venga entre «con datos» y «sin datos».
- Cambios: `_bs`/`_bn` (conservan la última lectura buena `BOILER_GRACE` = 15 min) y `_boilerStale` en el JS; aviso de falta de señal solo tras `BOILER_SIGNAL_GRACE` = 5 min según `last_changed`; si falla la lectura del historial se conserva el anterior y se reintenta a los 30 s; prueba que impide volver a leer estados sin pasar por `_bs`.
- Pruebas: pytest en verde; Chrome sin pantalla, antes y después, con presión e ida no disponibles (1, 3 y 17 min), señal del bus en off 8 s y 10 min, y fallo del historial.
- Pendientes: verlo en la casa real; si siguen los cortes de señal de verdad, el fondo está en el bus (colisiones por el sondeo de ebusd), no en el panel.

**Centro de Control · feat/caldera-convivencia-tado · v2.18.0**
- Objetivo: detectar colisiones ebusd ↔ Tado y avisar, para saber qué parámetros de ebusd permiten que convivan.
- Cambios: `convivencia.py` (monitor de cortes de señal y reinicios, veredictos), enganche en `manager.py` (listeners, guardado, problemas y notificación), sensor `convivencia_ebus`, servicios `prueba_convivencia_*`, sección en la pestaña Caldera.
- Pruebas: pytest 101 OK; Chrome sin pantalla con cortes, corte largo, prueba en curso e historial.
- Pendientes: probar en la casa real; HA no ve los choques ni los reintentos del Tado, solo la señal de ebusd.

**Centro de Control · feat/puente-sol-temperaturas-persianas · v2.19.0**
- Objetivo: en el Puente de mando, salida y puesta del sol, temperatura media de casa con la máxima y mínima por estancia y la exterior, control de persianas y estores por separado, y marcadores de autosuficiencia de ahora y de hoy.
- Cambios: `sunTimes()` y `_sunToday()`/`sunCard()`, `_outdoorTemp()`/`tempCard()`, `_coverGroups()`/`coverCard()` (servicios `cover.*` y `data-coverpos`), `selfColor()` y marcadores en la cabecera; opciones `persianas`, `estores` y `persianas_excluir`; README, CHANGELOG y traducciones.
- Pruebas: pytest 101 OK; Chrome sin pantalla en escritorio y móvil con persianas, estores, garaje y toldo (excluidos), sin entidades opcionales; llamadas a `cover.open_cover`, `close_cover` y `set_cover_position` comprobadas; sol frente a astral (< 1 min).
- Pendientes: verlo en la casa real; `scripts/make_translations.py` está desfasado frente a los JSON (no incluye lo de la v2.18.0), por eso las traducciones se han tocado a mano; el panel clásico (Lovelace) no tiene estas tarjetas.

**Centro de Control · feat/diseno-libre · v2.20.0**
- Objetivo: poder mover secciones y tarjetas del modo Diseño a cualquier hueco para aprovechar el espacio (ejemplo: la sección de Persianas/Estores bajo la S1 y la tarjeta HOY bajo la S3).
- Cambios: cuadrícula con filas de 8 px y `_pack()` (cada sección ocupa su alto, con `ResizeObserver`); `--sp`/`--cs` para ancho y columna fija de sección; asa ✥ de sección (`_grabStart/_grabMove/_grabEnd`), guía `.secghost`, `_snapCol`, `_dropSec`; `_nearSec` como destino de soltado de tarjetas; `col` en `centro_control_diseno`; README y CHANGELOG.
- Pruebas: pytest 101 OK; Chrome sin pantalla a 1735 px: sin solapes, arrastre de sección con ratón real (columna y hueco), tarjeta soltada en espacio libre con ratón (HTML5) y con el asa en táctil simulado; sección nueva (ancho, alto, borrar) y marcador propio.
- Pendientes: probar en la tablet real con el dedo; la sección cae en el primer hueco libre de su columna (si hay sitio más arriba, sube); lo que se coloca es por dispositivo y no se comparte entre tablet y PC.

## Último cierre
**Centro de Control · feat/rendimiento-real-strings · v2.21.0**
- Objetivo: indicador del % de rendimiento real de los paneles por string cruzando su producción, la temperatura exterior y la ficha técnica, en el panel y como entidades de HA.
- Cambios: `efficiency.py` (modelo NOCT, potencia esperada, eficiencia de conversión, Open-Meteo `minutely_15` con `global_tilted_irradiance_instant`); campos nuevos del string (`inclinacion`, `orientacion`, `coef_temp_pmax`, `noct`, `eficiencia_modulo`, `degradacion`, `irradiancia`); `_update_efficiency`/`_fetch_irradiance` en `manager.py` con contadores `fv_real_*`/`fv_esp_*`; sensores `rendimiento_string`, `rendimiento_solar`, `rendimiento_solar_hoy`; `effCards()` en la pestaña Solar; `siar.py` (lectura de la API, hora de la estación, sol y transposición Erbs + Hay-Davies), tramos de 30 min por string y `rendimiento_solar_siar`; credenciales fuera del panel y ocultas en exportaciones; opción `irradiancia_fuente` y modo `ClaveAPI` (`_siar_by_key`).
- Pruebas: pytest 138 OK (37 nuevas, con Open-Meteo y SiAR simulados, clave API y las cuatro fuentes de irradiancia); Chrome sin pantalla en escritorio y móvil con dos strings, sin errores de consola.
- Pendientes: verlo en la casa real; con Open-Meteo el valor instantáneo con nubes es orientativo; el recorte del inversor se deduce (batería ≥ 97 %, sin cargar ni verter), no se lee.

**Centro de Control · claude/siar-integracion · v2.23.0**
- Objetivo: quitar el SiAR propio de Centro de Control y dejar la estación como opción (al añadirlo y en Configurar → Solar), leyendo de la integración SiAR.
- Cambios: `siar_source.py` (lectura con `siar.get_readings`); fuera usuario, contraseña, clave y peticiones; migración de la entrada a 1.2; exportar/importar sin credenciales; `siar.py` solo calcula; selector de estación en el alta; README, CHANGELOG, traducciones y pruebas.
- Pruebas: pytest 135 OK (Home Assistant 2026.2.3 y 2026.10.4); recorrido en 2026.11.3 con las dos integraciones.
- Pendientes: casa real; `via_device` antes de Home Assistant 2027.8.

