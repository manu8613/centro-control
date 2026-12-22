# Registro de cambios

Todas las versiones publicadas están en
[Releases](https://github.com/manu8613/centro-control/releases). Para volver a
una anterior: HACS → Centro de Control → ⋮ → **Volver a descargar** → elige la
versión → reinicia Home Assistant.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
las versiones [SemVer](https://semver.org/lang/es/): `MAYOR.MENOR.PARCHE`.

## [2.28.0] - 2026-12-21

### Añadido
- **Aviso de baterías desequilibradas entre sí, opcional**: casilla nueva «Avisar si las baterías tienen SOC muy distinto» en *Configurar → Detección de problemas* (activada por defecto). Desactivada, el aviso «Baterías desequilibradas entre sí» deja de salir; el sensor «Diferencia de SOC entre baterías» y su marcador siguen igual. El aviso de celdas desequilibradas dentro de cada batería no cambia.

### Corregido
- Pruebas: se fija `habluetooth<10` (la 10 quitó `recover_adapter` y rompía el arranque de todas las pruebas en CI).

## [2.27.0] - 2026-12-15

### Añadido
- **Tarjetas en vertical o en horizontal** (modo Diseño): cada sección tiene un botón nuevo que alterna **▦ Libre** (como hasta ahora, según el ancho de cada tarjeta), **⇅ Vertical** (una tarjeta debajo de otra, a todo el ancho de la sección) y **⇆ Horizontal** (todas en una fila, con el mismo ancho). La etiqueta de la sección lo indica. En pantallas estrechas (móvil) la horizontal pasa a una debajo de otra para que se pueda leer. Se guarda por pestaña y dispositivo.

### Cambiado
- **El panel aprovecha siempre el 100 % de la ventana**: se quita el tope de 1800 px (en pantallas grandes quedaban franjas vacías a los lados), los huecos se rellenan con las secciones siguientes que caben y, si a la derecha de una sección queda una columna libre en todo su alto, la sección se ensancha sola hasta el borde. Se recalcula al girar la tablet o cambiar el tamaño de la ventana.
- En secciones estrechas los botones de Diseño pasan a otra línea en vez de tapar la etiqueta de la sección.

## [2.26.1] - 2026-12-10

### Cambiado
- **Previsión de carga hasta el ocaso, como en la maqueta**: los consumos por circuito vuelven a ir bajo el gráfico como antes. La previsión pasa a ser un indicador pequeño junto a la batería, con un anillo alrededor de ella (carga actual y lo que se sumará hasta el ocaso). **Al tocar la batería** se abre el detalle: estado del banco, porcentaje esperado, barra con la reserva y la ganancia prevista, curva de las próximas horas, kWh que faltan, horas de sol, energía disponible hasta el ocaso y hueco en la batería. Se actualiza en vivo y tiene un acceso a la pestaña Batería. (La 2.26.0 llevaba una primera versión con lista de consumos y tarjeta fija.)
- El sensor **Previsión de carga hasta el ocaso** añade los atributos `disponible_kwh`, `hueco_kwh`, `ganancia_kwh` y `reserva_pct`.

## [2.26.0] - 2026-12-10

### Añadido
- **Previsión de carga hasta el ocaso** en el flujo de energía del Puente de mando: según la producción solar de ahora, el consumo y la hora estimada de la puesta del sol, indica si la batería llegará al 100 % (y a qué hora) o hasta qué porcentaje. En el gráfico aparece un indicador pequeño junto a la batería y un anillo alrededor de ella con la carga actual y lo que se sumará hasta el ocaso; los consumos por circuito siguen bajo el gráfico como estaban.
- **Detalle al tocar la batería**: abre una ventana con el estado del banco y la previsión completa (porcentaje esperado, barra con la reserva y la ganancia prevista, curva de las próximas horas, kWh que faltan, horas de sol, energía disponible hasta el ocaso y hueco en la batería). Se actualiza en vivo y tiene un acceso a la pestaña Batería.
- Nuevo sensor **Previsión de carga hasta el ocaso** (`prevision_soc_ocaso`, en %) con los atributos `estado`, `soc_final`, `llena_a_las`, `faltan_kwh`, `sobrante_kwh`, `pv_kwh`, `disponible_kwh`, `hueco_kwh`, `ganancia_kwh`, `reserva_pct`, `sol_min`, `ocaso` y `curva`. Queda en «desconocido» de noche o si faltan datos. Parte de que el cielo seguirá como ahora hasta el ocaso, así que es una estimación que se recalcula cada pocos segundos.

## [2.25.2] - 2026-12-05

### Corregido
- **Deslizar entre pestañas sin el «vacío»**: antes la pestaña actual se desvanecía del todo y la nueva tardaba en aparecer, dejando la pantalla vacía un momento (de 150 a 650 ms en la tablet). Ahora, al soltar, la pestaña que se va (una copia) y la nueva se mueven a la vez, pegadas como un carrusel, sin fundido: mientras la nueva se dibuja se sigue viendo la anterior. Al arrastrar ya no se atenúa el contenido.

## [2.25.1] - 2026-12-05

### Cambiado
- **Deslizar entre pestañas, ahora dinámico**: el contenido sigue al dedo mientras arrastras (con goma en la primera y la última pestaña); al soltar, la pestaña actual sale deslizando y entra la nueva por el lado contrario, en vez de cambiar de golpe. Si no llegas al umbral, vuelve a su sitio con un pequeño rebote. Vale también un golpe rápido (flick) corto. Con «reducir movimiento» activado en el dispositivo cambia al instante.

## [2.25.0] - 2026-12-05

### Añadido
- **Deslizar el dedo para cambiar de pestaña**: en la tablet o el móvil, desliza el contenido a la izquierda para pasar a la pestaña siguiente y a la derecha para volver a la anterior (siguen el orden y las pestañas visibles de la barra, sin dar la vuelta en los extremos). No actúa con gestos verticales o cortos, sobre deslizadores y campos, en el modo Diseño ni con la ventana del videoportero abierta. Se puede desactivar por dispositivo en Configuración → Cambio automático de pestañas.

## [2.24.0] - 2026-12-02

### Añadido
- **SOC real de cada batería (opcional)**: un sensor extra por batería con el SOC calculado fuera del BMS (por ejemplo, contando amperios). La pestaña Batería lo muestra junto al SOC del BMS, con el desvío entre ambos, y lo añade a la gráfica de carga de 48 h. El SOC del BMS sigue siendo el que cuenta para los avisos y los totales.
- Gráfica **temporal** «Diferencia de SOC real 48 h» con el desfase real y el del BMS, para comprobar la calibración. Se retirará cuando el BMS esté calibrado.

## [2.23.0] - 2026-11-30

### Cambiado
- **SiAR pasa a ser opcional y viene de la [integración SiAR](https://github.com/manu8613/siar-ha)** (0.2.0 o posterior). Se elige su estación al añadir Centro de Control o en **Configurar → Solar**; se puede dejar vacío. La radiación y la temperatura medidas se leen de lo que esa integración ya tiene descargado.

### Eliminado
- Las consultas propias a SiAR y sus campos (usuario, contraseña y clave API). **Al actualizar se borran las credenciales guardadas** y tampoco se admiten al importar una configuración antigua. El código de estación y el histórico del rendimiento medido se conservan.
- El atributo `hora_estacion` del sensor «Rendimiento medido ayer (SiAR)»: la integración SiAR ya entrega las horas en UTC.

## [2.22.0] - 2026-11-26

### Añadido
- Tarjeta **Sol** del Puente de mando: la **posición real del sol**, con su altura sobre el horizonte y su azimut (con el punto cardinal), y el mediodía solar con la altura máxima del día. El arco es ahora la trayectoria real del sol a lo largo del día (hora en horizontal, altura en vertical) con la escala fija del año, así que en invierno se ve bajo y corto y en verano alto y largo; en gris, la del 21 de junio como referencia.

### Corregido
- En la tarjeta Sol el punto no caía sobre el arco y el tramo recorrido se dibujaba con otra curva: el sol parecía más alto de lo que estaba (a media tarde de noviembre salía cerca de lo más alto).

## [2.21.1] - 2026-11-26

### Corregido
- SiAR: el rendimiento medido daba el error `'utf-8' codec can't decode byte 0xe1`. La API de SiAR responde en Windows-1252/Latin-1 (con tildes en sus mensajes) y ahora se lee bien; el mensaje que da SiAR (por ejemplo, si la clave no vale o no tiene permiso para la estación) se muestra tal cual. Si el servidor nuevo del ministerio responde, ya no se prueba el antiguo.

## [2.21.0] - 2026-11-26

### Añadido
- **Rendimiento real de los paneles**: cada string puede llevar ahora su inclinación, orientación y los datos de la ficha técnica (coeficiente de temperatura de Pmax, NOCT, eficiencia del módulo y degradación). Con la potencia del string, la temperatura exterior y la irradiancia en el plano de los paneles (de un sensor propio o de Open-Meteo cada 10 min, sin clave) se calcula la temperatura de la célula, la potencia que debería dar según la ficha y el **% real**, además de la eficiencia de conversión para compararla con la de la ficha.
- Sensores nuevos: «Rendimiento real» en cada string (con irradiancia, temperatura de célula, potencia esperada, conversión y rendimiento de hoy, mes y año en los atributos), «Rendimiento real de los paneles» (ahora) y «… hoy» (ponderado por energía). Se pueden poner en cualquier pestaña con «Añadir» del modo Diseño.
- **Irradiancia medida de una estación SiAR** (Configurar → Solar: estación, usuario y contraseña de REGEUS con acceso a la API): cada 30 min descarga las medias semihorarias de radiación y temperatura de la estación, las pasa al plano de cada string y da el **rendimiento medido** por media hora, hoy, ayer, mes y año (sensor «Rendimiento medido ayer (SiAR)»). Detecta sola si la estación da la hora en UTC o en hora local. Las credenciales no llegan al panel y salen ocultas (`**********`) en las exportaciones; al importar una exportación se conservan las guardadas.
- SiAR con **clave API** (la de 50 caracteres que manda SiAR por correo), sin usuario ni contraseña; prueba el servidor nuevo del ministerio y, si no responde, el antiguo.
- **Fuente de la irradiancia configurable** (Configurar → Solar): automática, Open-Meteo, estación SiAR o sensor del string. Con SiAR, el rendimiento «ahora» es el de la última media hora medida (se indica cuál) y el de hoy, mes y año sale de la irradiancia medida.
- Pestaña Solar: sección **Rendimiento real** con marcador de aguja, el de hoy, el medido con SiAR, una tarjeta por string y la gráfica de 24 h.

## [2.20.1] - 2026-11-23

### Corregido
- En el móvil, al crecer una sección (por ejemplo cuando terminan de cargar los iconos o la fuente), la siguiente se montaba un instante encima y se recolocaba medio segundo después. Ahora el empaquetado se recalcula en el mismo fotograma en que cambia el tamaño, antes de pintar, y otra vez 700 ms después de cada refresco.

## [2.20.0] - 2026-11-23

### Cambiado
- Los marcadores de **autosuficiencia** (ahora y hoy) del Puente de mando son ahora tarjetas sueltas, para poder moverlos a otra sección o ocultarlos por separado.
- **Diseño sin huecos muertos**: la cuadrícula ya no reparte las secciones en filas de la misma altura. Cada sección ocupa solo el alto que necesita y las de abajo suben a rellenar el espacio que dejan las más cortas (antes quedaba un hueco bajo ellas y la sección siguiente saltaba a otra fila).

### Añadido
- **Mover secciones enteras arrastrando**: cada sección tiene ahora un asa ✥ (ratón, dedo o lápiz). Mientras la arrastras se ve una guía con la columna donde caerá su borde izquierdo; al soltar, se queda en esa columna, en el primer hueco libre, y las demás se recolocan. Se guarda por pestaña y dispositivo; si en otro dispositivo hay menos columnas, se ajusta sola. «Restablecer pestaña» lo deshace.
- **Secciones nuevas**: botón «Nueva sección» en el modo Diseño. Crea un espacio vacío (también por pestaña y dispositivo) con el ancho (1, 2, 3 columnas o toda la fila, con «Ancho») y el alto que quieras (automático, S, M, L, XL, con «Alto»), para arrastrar tarjetas dentro. Se borra con 🗑 y sus tarjetas vuelven a su sitio.
- **Marcador de aguja** en «Añadir»: cualquier entidad numérica con el mínimo y el máximo que elijas.
- **Soltar tarjetas en cualquier parte**: ya no hace falta acertar dentro de otra sección; si sueltas en un espacio libre, la tarjeta va a la sección más cercana, que se resalta mientras arrastras.

## [2.19.0] - 2026-11-23

### Añadido
- Puente de mando: **marcadores de autosuficiencia** de ahora y de hoy (en rojo por debajo del 25 %, ámbar por debajo del 50 % y verde desde ahí). Al tocarlos se abre el historial.
- Puente de mando: tarjeta **Sol** con la hora de salida y puesta de hoy, horas de luz, cuánto falta para la próxima y el recorrido del sol. Usa `sun.sun` y, cuando su próxima salida o puesta ya es de mañana, la calcula con las coordenadas de Home Assistant (coincide con la de Home Assistant en menos de un minuto). De noche dice a qué hora amanece mañana.
- Puente de mando: tarjeta **Temperaturas** con la media de casa, la estancia más caliente y la más fría, y la temperatura exterior (la de *Temperatura exterior* en las opciones o, si no hay, la de la entidad del tiempo). Al tocar el título se va a la pestaña Temperaturas.
- Puente de mando: control de **Persianas** y de **Estores** por separado: subir, parar y bajar todas/todos, y cada una con sus botones y deslizador de posición si lo admite; cuántas están abiertas, en movimiento o sin conexión. Se reconocen solas por el nombre («persiana», «estor», «cortina»…) o por el tipo de cortina de Home Assistant; puertas de garaje, cancelas y toldos se quedan fuera.
- Opciones → Luces, enchufes, persianas y estores: elegir a mano las persianas, los estores y los que no se quieren ver.
- Las tarjetas nuevas se pueden mover, redimensionar u ocultar con el modo Diseño, como las demás. Si no hay datos (sin persianas, sin sensores de temperatura…), la tarjeta no sale.

## [2.18.0] - 2026-11-17

### Añadido
- Pestaña Caldera: nueva sección **Convivencia con el Tado** para ver si ebusd y otro aparato del bus eBUS se pisan. Cuenta las veces que ebusd pierde la señal del bus y los reinicios de ebusd (última hora y 24 h). Es un indicador indirecto: Home Assistant no ve los choques en sí, pero cuando dos aparatos se pisan ebusd pierde la señal.
- **Aviso**: si ebusd pierde la señal 3 veces o más en una hora, o lleva más de 5 minutos sin ella, salta un problema crítico y llega por el servicio de notificación de las opciones (con 1–2 cortes solo se ve como aviso).
- **Prueba de convivencia**: anota los parámetros de ebusd que pruebas (p. ej. «pollinterval 60, solo lectura»), empieza y termina la prueba; guarda duración, cortes, tiempo sin señal, corte más largo, reinicios y un veredicto (conviven, dudoso, no conviven, o prueba demasiado corta si dura menos de 2 h). El historial permite comparar configuraciones.
- **Bridge del Tado**: se detecta solo, por su dispositivo en la integración Tado (sin ningún id fijo), y se vigila su conexión. Si el bridge se cae a la vez que ebusd pierde la señal (en un margen de 10 min) se confirma la colisión y salta un problema crítico; una caída suelta del bridge solo es un aviso. Si el Tado se cae durante una prueba, el veredicto es «No conviven».
- Sensor «Colisiones en el bus eBUS» y acciones `prueba_convivencia_iniciar`, `prueba_convivencia_parar` y `prueba_convivencia_borrar`.

## [2.17.1] - 2026-11-17

### Corregido
- La barra de pestañas ya se puede deslizar con el dedo en la tablet: antes se reconstruía en cada refresco de datos, lo que cortaba el gesto, la dejaba fija y la devolvía a la pestaña activa sin dejar llegar a Configuración. Ahora solo se rehace si cambian las pestañas o sus insignias, y nunca mientras se está tocando o deslizando; la pestaña activa se marca sin reconstruirla.

## [2.17.0] - 2026-11-17

### Cambiado
- Pestaña Caldera: **solo avisa de lo que elijas**. Por defecto, únicamente las averías que da la propia caldera (códigos F.xx); si no hay ninguna, no se enseña ninguna tarjeta de estado ni de comprobaciones. Los colores ámbar y rojo de las agujas y contadores también dependen de lo elegido.
- Nuevo apartado **Avisos de la caldera** en Configuración para activar cada aviso por separado: presión, temperatura de ida, salto ida–retorno, estado S.xx, bloqueos, encendidos fallidos, ciclos de quemado cortos, media histórica y conexión eBUS. La elección se guarda en el dispositivo (la tablet y el PC pueden tener la suya).
- La insignia de la pestaña Caldera en la barra cuenta solo los avisos elegidos.
- Si la caldera da una avería ya con letra (por ejemplo «F.28»), no se le antepone otra «F.».

## [2.16.1] - 2026-11-16

### Corregido
- Pestaña Caldera: ya no «salta» entre con datos y sin datos.
  - Si una lectura se pierde un momento (ebusd reiniciando, un corte del bus, un sondeo lento), se conserva el último valor hasta 15 minutos: las agujas y tarjetas no desaparecen ni se redibuja la pestaña entera. Pasados 2 minutos sin lectura nueva avisa de que muestra el último valor; pasados 15, la da por perdida.
  - El aviso «Sin señal del bus» solo sale si el corte dura más de 5 minutos (las colisiones normales del bus duran segundos) y dice cuánto lleva.
  - Si falla una lectura del historial de la llama, se conserva el último historial bueno y se reintenta a los 30 s en lugar de quitar las comprobaciones del ciclo de quemado durante 2 minutos.

## [2.16.0] - 2026-11-16

### Añadido
- Pestaña **Caldera**: si lees tu caldera por eBUS con [ebusd](https://github.com/john30/ebusd) (complemento eBUSd + MQTT), la pestaña se rellena sola con las entidades del circuito «bai», sin configurar nada.
  - **Indicadores de aguja**: ida (con su consigna), retorno (con el salto ida–retorno), presión del circuito, modulación del quemador, ventilador y agua caliente; caudal de agua caliente y señal de ionización.
  - **Ahora**: código de estado S.xx con su descripción, llama, válvula de gas, bomba, válvula de tres vías, demanda del regulador y potencia máxima en calefacción.
  - **Ciclo de quemado** (últimas 24 h): encendidos, tiempo con llama, duración media y quemado más corto, máximo de encendidos en una hora, media histórica por arranque, tiempo medio de encendido, encendidos fallidos y bloqueos.
  - **Comprobación con aviso y peligro**: avería activa, presión fuera de rango, temperatura de ida excesiva, salto ida–retorno alto con el quemador encendido, bloqueos y encendidos fallidos en 24 h, ciclos cortos y pérdida de señal del bus. La pestaña muestra una insignia ámbar o roja en la barra cuando algo no va bien.
  - **Gráficas**: temperaturas 24 h, quemador (llama y modulación) 24 h, presión 7 días y ventilador 24 h. **Contadores** de horas y arranques.
- El panel clásico (Lovelace) también añade la vista Caldera cuando hay entidades de ebusd.

## [2.15.0] - 2026-11-15

### Añadido
- Modo Diseño, **arrastrar con el dedo**: cada tarjeta, título y gráfica tiene un asa ✥ para moverla con el dedo o el lápiz en tablets y móviles, dentro de su sección o a otra (la pantalla se desplaza sola al acercarte al borde). Con el ratón se sigue arrastrando desde cualquier punto.
- Modo Diseño, **Añadir**: en cualquier pestaña (también en la principal) puedes añadir indicadores con el valor de cualquier entidad y gráficas con el historial de una o varias entidades (6 h, 24 h, 2 días o 7 días). Se mueven, se redimensionan y se eliminan (🗑) como las demás.
- Modo Diseño, **ocultar**: el botón ✕ oculta una tarjeta o un título en este dispositivo; en modo diseño se ve atenuada con «Mostrar» para recuperarla.
- Los títulos de sección también se pueden mover y ocultar.

### Cambiado
- «Restablecer pestaña» devuelve el orden, los anchos y las tarjetas ocultas a su estado original, pero conserva los indicadores y gráficas que hayas añadido.

### Corregido
- El botón «Diseño» no se iluminaba al activarlo (se iluminaba «Rotar»).

## [2.14.0] - 2026-11-15

### Añadido
- Configuración → Videoportero: botón **Probar ventana de llamada**. Abre la ventana sin que llame nadie y muestra una lista en vivo de qué funciona: sensor de llamada, vídeo en directo, audio (detecta si el flujo de la cámara trae sonido), abrir puerta y colgar. Los botones actúan de verdad (abrir sigue pidiendo doble toque) y la ventana de prueba no se cierra sola.

## [2.13.0] - 2026-11-15

### Añadido
- Videoportero: la ventana de llamada tiene ahora un botón **Activar audio** (quita el silencio del vídeo en directo; solo escucha) y un botón **Colgar**, que cierra la ventana y, si eliges una entidad en Configuración → Videoportero → «Colgar la llamada», corta también la llamada en el videoportero. Los botones son más grandes para usarlos con el dedo.

## [2.12.0] - 2026-11-13

### Añadido
- Modo Diseño: ahora se pueden **arrastrar con el ratón** las tarjetas y gráficas a otro sitio de la misma sección o a **otra sección** (se ve una barra cian donde caerá). Una sección que se queda vacía se oculta al salir del modo diseño y, mientras editas, sigue ahí como zona donde soltar. «Restablecer pestaña» deshace los movimientos. En pantallas táctiles siguen las flechas ◀ ▶ (el arrastre de HTML no funciona con el dedo).

## [2.11.0] - 2026-11-13

### Añadido
- Configuración: nueva tarjeta «Orden de las pestañas» para reordenar con ▲ ▼ las pestañas de la barra en este dispositivo, con botón «Orden original». La rotación automática sigue el mismo orden; Configuración queda siempre al final y las pestañas nuevas de futuras versiones se añaden después de las ordenadas.

## [2.10.0] - 2026-11-13
- Pestaña Luz: aviso rojo cuando la última factura importada cambia algún precio respecto a la anterior (potencia, energía punta, llano o valle, excedentes, bono social o alquiler), con el precio de antes, el de ahora y la variación en %.
- Pestaña Luz: nueva tarjeta «Precios en las facturas» con el histórico de precios de cada factura importada; los precios que cambian se marcan con ▲/▼ y muestran el anterior al pasar el ratón.
- Al importar un PDF, el resultado muestra los cambios de precio de esa factura. Necesita Factusol 0.3.0 o posterior (sin ella, el aviso y la tarjeta salen vacíos); las facturas importadas antes no tienen precios guardados: vuelve a importar su PDF para completar el histórico.

## [2.9.1] - 2026-11-11

### Añadido
- Pestaña Luz: indicador destacado **Hucha restante** (saldo proyectado al cierre del ciclo), con el saldo ya facturado y lo que sube o baja en el ciclo en curso.

## [2.9.0] - 2026-11-11

### Añadido
- Pestaña Luz: nueva tarjeta **Importar factura en PDF**. Eliges uno o varios PDF de la factura de luz y Factusol lee las fechas, los kWh por tramo, los excedentes, la hucha y el total, fija el ciclo con los días que cobró la factura y actualiza la tarifa si los precios cambiaron. El PDF no se guarda en ningún sitio y se quita del selector al terminar.
- El formulario manual de factura admite el primer día del periodo.
- Necesita Factusol 0.2.0 o superior.

## [2.8.0] - 2026-11-11

### Añadido
- Nueva pestaña **Luz**, junto a Gas, que muestra todos los datos de [Factusol](https://github.com/manu8613/Factusol) (factura 2.0TD): periodo y precios, factura del ciclo con su desglose, a pagar, coste real, hucha, historial de facturas y estado de la calibración de la pinza. Se detecta sola: si Factusol no está instalado, la pestaña explica cómo conseguirlo.
- Desde la pestaña Luz se pueden **importar los CSV de la distribuidora** (varios a la vez), **calcular y aplicar la calibración**, **reconstruir el historial** y **registrar una factura de luz** sin salir del panel. Necesita Factusol 0.1.1 o superior.
- En el panel YAML de Lovelace se añade también la vista Luz cuando Factusol está instalado.

## [2.7.6] - 2026-11-11

### Corregido
- La barra de pestañas ya no queda tapada por los botones «Rotar» y «Diseño» cuando hay muchas pestañas: ahora va siempre en una sola línea, se desliza con el dedo y muestra flechas ‹ › (solo cuando hay pestañas fuera de vista); al cambiar de pestaña, la activa se mantiene a la vista. Las pestañas son algo más compactas.

## [2.7.5] - 2026-11-10

### Añadido
- Configuración: nueva tarjeta «Pestañas visibles» para ocultar o mostrar pestañas en la barra de este dispositivo (Configuración siempre se ve). Una pestaña oculta tampoco entra en la rotación automática, y en «Pestañas en la rotación» aparece tachada y sin poder activarse.

## [2.7.4] - 2026-11-10

### Añadido
- Videoportero: cuando alguien llama, el panel (en cualquier pestaña) abre una ventana emergente con la imagen en directo de la cámara y, si lo configuras, un botón pequeño «Abrir puerta» que pide un segundo toque para confirmar. Se cierra sola 30 s después de que cese la llamada y no se reabre si la cierras. También se pueden elegir desde la pestaña Configuración del propio panel (escribiendo o eligiendo de la lista; se guarda en ese dispositivo y manda sobre lo de la integración). Ajustes en Configurar → «Videoportero: ventana de llamada»: sensores de llamada (se detectan solos los `*_call_state`), cámara (se detecta por nombre) y el interruptor/botón/cerradura que abre la puerta (nunca se elige solo).
- Solar: junto a la «Intensidad de carga» por red se ve la potencia en vatios (intensidad × tensión de la batería, la de tu banco si la tienes configurada o 51,2 V nominales), también en tiempo real al mover el deslizador o escribir.
- La intensidad de carga por red no puede superar la potencia contratada **menos lo que consume la casa en ese momento** (p. ej. 4,6 kW − 0,6 kW = 4 kW ⇒ 75 A a 52,8 V): el deslizador y la caja se limitan a ese máximo, el panel recorta lo que se escriba y avisa si el inversor ya tiene un valor por encima.

- Carga por red esta noche: junto a lo aconsejado, ahora puedes elegir tú el SOC con el que quieres empezar el día a las 08:00 («Elegir yo el SOC»: deslizador y caja con el valor exacto). Muestra al momento cuánta energía aportaría la red, y la diferencia con lo aconsejado. «Aplicar» usa tu valor, y hay un botón para no cargar por red esta noche. Se recuerda por dispositivo; «Usar lo aconsejado» vuelve al modo automático.

- Solar → Inversor: las tarjetas de Estado, Fallo y Alarma cambian de color según la gravedad: verde si todo es normal, ámbar si es algo a revisar o que se arregla (alarmas, cambio de modo, red, comunicación), rojo si es grave (sobrecorriente, fugas, temperatura excesiva, fallo del inversor) y azul para reposo (standby, autotest). Un fallo desconocido se pinta en rojo por seguridad.

- Nueva pestaña **Enchufes**: enchufes e interruptores de Home Assistant con su estado, el consumo de los que miden (sensor de potencia del mismo dispositivo) y un toque para encender o apagar. Se agrupan por estancia (si Home Assistant las tiene) o en interior/exterior. Opciones nuevas en Configurar → «Luces y enchufes»: lista de enchufes (vacío = todos) y enchufes que no quieres ver.
- Luces y enchufes **dinámicos**: se leen en directo de Home Assistant, así que un dispositivo nuevo aparece solo, sin «Regenerar panel» ni recargar. Se omiten las entidades ocultas, de diagnóstico o de configuración y las de la propia integración y de Solarman.

- Temperaturas, al final de todo: **mapa de nubes y lluvia en tiempo real** (tarjeta Weather Radar Card) y **mapa de rayos en tiempo real** (mapa de Home Assistant con los rayos de Blitzortung), con el contador de rayos y la distancia y dirección del último. Se crean con las tarjetas que ya tienes instaladas, no hace falta configurar nada y se ven bien en la tablet.

### Cambiado
- Programas 1 y 2 del Deye: se quita el deslizador de «Potencia» (en el inversor esa potencia también marca la velocidad de descarga); quedan la hora, el SOC y la carga.

## [2.7.3] - 2026-11-10

### Corregido
- Nubosidad y previsión del cielo: si la previsión no estaba disponible en el primer intento (arranque, recarga de la integración, entidad del tiempo aún no lista), no se volvía a pedir hasta 30 minutos después y la pestaña Solar se quedaba en «Esperando la previsión». Ahora reintenta cada 2 minutos hasta tenerla, y al recibirla actualiza la recomendación al momento.
- Si la entidad del tiempo no ofrece previsión diaria, se prueba la de dos veces al día y la horaria (se promedia por día), y se usa el estado actual para hoy.
- Los días se calculan en hora local (antes una previsión en UTC podía caer en el día anterior).

### Añadido
- Diagnóstico: el sensor «Recomendación de carga por red» lleva el atributo `meteo` (entidad, tipo de previsión, error) y la pestaña Solar muestra el motivo cuando no hay previsión. Un aviso en el registro de Home Assistant lo indica una vez.

## [2.7.2] - 2026-11-10

### Cambiado
- Solar: en los controles numéricos del Deye (potencia y SOC de los programas, intensidad de carga, SOC de inicio) el deslizador ahora va acompañado de una caja con el valor exacto. Se ve el número en tiempo real al arrastrar y se puede escribir a mano; se envía al inversor al soltar, al pulsar Intro o al salir de la caja, respetando los límites de la entidad.

## [2.7.1] - 2026-11-10

### Corregido
- **Aplicar** la recomendación de carga por red trata como programas de
  madrugada los programas 1 y 2 que empiezan antes de las 08:00 (antes dejaba
  el 2 sin carga). Con la programación por franjas activa ya no toca el
  interruptor general de carga por red.

## [2.7.0] - 2026-11-10

### Añadido
- Pestaña **Solar**: controles del inversor Deye. Carga de la batería por la
  red, intensidad de carga, SOC de inicio de la carga por red, programación por
  franjas (interruptor o selector) y programas 1 y 2 (hora, potencia, SOC y
  carga). Nueva pantalla **Configurar → Inversor Deye** para
  elegir las entidades; los valores se limitan al mínimo y máximo del inversor.
- Nubosidad de hoy y de los próximos 5 días con la producción solar estimada
  (entidad `weather` en **Configurar → Solar e inversor**; si la previsión no
  trae `cloud_coverage`, se estima por el estado del cielo).
- Recomendación de carga por red para la noche: prioriza la batería de 08:00 a
  00:00 y compara la producción prevista con tu consumo medio y el SOC. Botón
  **Aplicar** (con confirmación) y sensor `recomendacion_carga_red`.
- Ajustes nuevos: previsión solar de mañana (opcional) y parte del consumo
  entre 08:00 y 00:00 (85 % por defecto).

## [2.6.0] - 2026-11-10

### Añadido
- Botón **Rotar** en la barra: cambia de pestaña automáticamente, pensado para
  la tablet. Si tocas la pantalla espera unos segundos antes de seguir.
- Nueva pestaña **Configuración**: tiempo en cada pestaña, tiempo de espera tras
  un toque y qué pestañas entran en la rotación. Se guarda en cada dispositivo,
  igual que el diseño.

## [2.5.0] - 2026-11-09

### Añadido
- Logo e icono propios (carpeta `brand/`): se ven en Integraciones y en HACS
  con Home Assistant 2026.3 o posterior.
- Capturas de ejemplo en el README, con datos genéricos.

### Corregido
- En el móvil, el título y el botón Diseño ya no tapan las pestañas: en
  pantallas estrechas solo queda el logo y el icono de Diseño.

## [2.4.0] - 2026-11-08

### Añadido
- Botón **Diseño** en la barra del panel: mueve secciones, tarjetas y gráficas
  con flechas y cambia su ancho (⤢). Se guarda en cada dispositivo, así la
  tablet y el PC pueden tener su propio diseño; «Restablecer pestaña» vuelve
  al original.

### Cambiado
- Las secciones que solo tienen gráficas ocupan todo el ancho y ponen dos
  gráficas por fila (una en pantallas estrechas): ya no quedan columnas
  vacías a la derecha.
- La gráfica «Diferencia de SOC 48 h» se calcula con el historial de las dos
  baterías, así que se ve completa desde el primer día.
- Si el sensor de comunicación del BMS está en «desconocido» pero llegan
  datos, se muestra «Comunicando».

## [2.3.0] - 2026-11-08

### Añadido
- Baterías de detalle: opción «Cuenta para el banco» en cada batería. Las que
  no cuentan muestran sus datos (celdas, temperaturas, alarmas, ciclos) sin
  sumarse al SOC, la potencia ni la energía del banco, que pueden venir del
  inversor.
- «Comunicación del BMS» (sensor binario de conectividad) en cada batería: se
  ve en el panel y avisa cuando el BMS deja de contestar.
- Sensor «Diferencia de SOC entre baterías» y marcador en las pestañas
  Batería y Puente de mando, con gráfica de 48 h. Umbrales de aviso (5 puntos)
  y crítico (15) en *Detección de problemas*.
- La API de configuración acepta entidades por su nombre (`"~sensor:BMS 1
  SOC"`) y devuelve las encontradas en `resueltas`.

### Cambiado
- Al aplicar un plan, los elementos con el mismo tipo y título se actualizan
  en su sitio en vez de borrarse y crearse de nuevo: conservan sus entidades,
  su histórico y sus contadores.

## [2.2.0] - 2026-11-06

### Añadido
- La API de configuración acepta `"reiniciar_contadores": true` y
  `"importar_historico": <días>` para empezar de cero y rellenar el histórico
  con las estadísticas de Home Assistant tras aplicar un plan.

### Corregido
- Detección de Gas TUR: «factura» ya no se confunde con «previsión de
  factura» ni con «consumo de la factura».
- Diferencia de celdas en mV por debajo de 1 mV.
- Los sensores del propio Centro de Control no entran en las listas
  automáticas de temperaturas.

## [2.1.1] - 2026-11-06

### Corregido
- Script de Windows: en Windows PowerShell 5.1 usa curl.exe, porque .NET no
  conecta por TLS 1.3 ni con certificados propios (https por IP). Con https por
  IP acepta el certificado de tu Home Assistant sin tener que poner -Inseguro.

## [2.1.0] - 2026-11-06

### Añadido
- **Copias y configuración por API** (solo administradores):
  `/api/centro_control/inventario`, `/api/centro_control/configuracion`
  (leer, simular, aplicar y restaurar; guarda una copia antes de cada cambio)
  y `/api/centro_control/estado`.
- Script de Windows `tools/centro-control.ps1` para exportar, aplicar un plan,
  restaurar y comprobar con un token, con copia completa de Home Assistant
  antes de tocar nada.
- Pestaña **Coste** con luz y gas juntos: total previsto, factura en curso de
  cada uno y previsión del gas (Gas TUR).

### Cambiado
- Panel rehecho: actualiza solo las tarjetas que cambian (sin parpadeos),
  gráficas con valores al pasar el ratón y ejes legibles, celdas en rejilla,
  termostatos con ±, luces con brillo, riego con deslizador y aviso en la
  pestaña Problemas.
- Las gráficas de 24 h leen el historial de tus sensores originales, así que
  muestran lo de siempre aunque Centro de Control sea nuevo.
- Los sensores de servicios meteorológicos (AEMET, Met.no…) y de previsión ya
  no entran en «Temperaturas» ni avisan de frío o calor.

## [2.0.0] - 2026-11-06

### Cambiado
- **Panel propio en JavaScript**: el panel de la barra lateral ya no es un
  panel de Lovelace con tarjetas de HACS, sino un panel independiente que
  trae la integración. Se ve igual en cualquier instalación, con o sin
  card-mod, Mushroom o ApexCharts, y con cualquier tema.
- Flujo de energía animado con el reparto real (solar → casa, batería y red),
  gráficas propias de 24 h, 7 días, 30 días y meses, celdas, ranking de
  consumos, luces con brillo, termostatos con ±, riego y simulador con
  deslizadores. Se adapta a móvil.
- La versión con tarjetas de Lovelace se sigue guardando en
  `config/centro_control/panel_<id>.yaml` para quien la prefiera.

## [1.1.1] - 2026-11-06

### Corregido
- Las barras de las celdas se escalan entre la celda más baja y la más alta,
  para que el desequilibrio se vea (antes todas parecían iguales).
- Barras del ranking de consumos más cortas para que cada circuito quepa en
  una línea.

## [1.1.0] - 2026-11-06

### Añadido
- Importación del histórico de Home Assistant: la primera vez que arranca
  rellena el histórico diario con las estadísticas del recorder (contadores de
  energía y medias de potencia), para que las previsiones usen tu año pasado
  desde el primer día. También con el botón «Importar histórico» y la acción
  `centro_control.importar_historico`. El coste de esos días se estima con el
  precio medio.

### Cambiado
- Las listas automáticas de luces, termostatos, temperaturas y humedades
  ignoran entidades de diagnóstico, ocultas o desactivadas (p. ej. la
  temperatura interna de los enchufes Zigbee).
- Las pilas de los móviles ya no cuentan como «pila baja».
- Los termómetros exteriores no avisan de frío o calor; umbrales por defecto
  10–32 °C.

## [1.0.0] - 2026-11-06

### Añadido
- Integración con pantallas de configuración: red, consumo, solar e inversor,
  tarifa, gas, luces, temperaturas, riego, CO₂ y detección de problemas.
- Strings, baterías, circuitos y zonas de riego como elementos que se añaden,
  editan y borran uno a uno, sin límite.
- Contabilidad de energía propia (hoy, ayer, mes, factura, año, total) con
  histórico diario de 800 días, desde contadores o integrando la potencia.
- Factura de la luz 2.0TD (potencia, energía por periodos o sensor PVPC,
  compensación de excedentes con tope, impuesto eléctrico, alquiler, IVA),
  previsión al cierre y de las tres siguientes, y simulador «¿y si…?».
- CO₂ evitado y emitido (red y gas), equivalencias, autoconsumo y
  autosuficiencia.
- Detección de problemas: fuentes caídas, strings que rinden menos, celdas
  desequilibradas, alarmas del BMS e inversor, temperaturas, tensión de red,
  límite de potencia, consumo sin medir, pilas bajas, fugas, riego atascado,
  gas continuo… con avisos opcionales.
- Riego temporizado con cierre de seguridad y omisión por lluvia.
- Panel futurista de 12 pestañas generado automáticamente.
