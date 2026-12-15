<p align="center"><img src="https://raw.githubusercontent.com/manu8613/centro-control/main/docs/logo.png" alt="Centro de Control" width="480"></p>

# Centro de Control

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/docs/faq/custom_repositories/)
[![CI](https://github.com/manu8613/centro-control/actions/workflows/ci.yml/badge.svg)](https://github.com/manu8613/centro-control/actions/workflows/ci.yml)
[![Versión](https://img.shields.io/github/v/release/manu8613/centro-control)](https://github.com/manu8613/centro-control/releases)
[![Licencia](https://img.shields.io/badge/licencia-Apache%202.0-blue.svg)](LICENSE)

**Creado por [manu8613](https://github.com/manu8613).**

Un panel de control «sala de mando» para Home Assistant: energía de la red,
paneles solares, batería, cada consumo por separado, problemas detectados,
gas, luces, temperaturas, riego, coste de la luz con previsiones y CO₂
evitado. Se configura entero desde la interfaz y crea el panel solo.

> Pensado para instalaciones en España (peaje 2.0TD, PVPC, compensación de
> excedentes). La interfaz está en español.


## Capturas

Datos de ejemplo, no de ninguna casa real.

| Puente de mando | Batería |
|---|---|
| ![Puente de mando](https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/resumen.jpg) | ![Batería](https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/bateria.jpg) |
| **Consumos** | **Coste de luz y gas** |
| ![Consumos](https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/consumos.jpg) | ![Coste](https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/coste.jpg) |
| **Solar** | **Problemas** |
| ![Solar](https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/solar.jpg) | ![Problemas](https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/problemas.jpg) |

<p align="center"><img src="https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/movil.jpg" alt="En el móvil" width="260"> <img src="https://raw.githubusercontent.com/manu8613/centro-control/main/docs/capturas/movil_bateria.jpg" alt="Batería en el móvil" width="260"></p>

El botón **Diseño** permite mover, redimensionar y ocultar secciones, tarjetas,
títulos y gráficas y **añadir** indicadores y gráficas de cualquier entidad en
cualquier pestaña; cada dispositivo guarda su propio diseño. Las tarjetas se
arrastran con el ratón o, con el dedo, desde el asa ✥, y se pueden soltar en
cualquier parte (van a la sección más cercana). Las secciones enteras se
arrastran por su asa ✥ y caen en la columna donde sueltas su borde izquierdo,
en el primer hueco libre; el resto sube solo a ocupar los huecos, sin espacios
muertos. «Nueva sección» crea un espacio vacío del ancho y alto que
quieras, y «Añadir» admite indicadores, marcadores de aguja y gráficas. El
botón ▦ Libre / ⇅ Vertical / ⇆ Horizontal de cada sección coloca sus tarjetas
según su ancho, una debajo de otra o todas en fila. El panel ocupa siempre todo
el ancho de la ventana y se adapta solo a la tablet, el PC y el móvil.

## Las 14 pestañas

| Pestaña | Qué enseña |
|:--|:--|
| **Puente de mando** | Flujo de energía animado con los consumos por circuito y la **previsión de carga de la batería hasta el ocaso** (¿llegará al 100 %?), marcadores de autosuficiencia (ahora y hoy), indicadores clave, salida y puesta del sol con su posición real (altura, azimut y trayectoria del día), temperatura media de casa con la estancia más caliente y la más fría y la exterior, control de persianas y de estores (por separado), resumen del periodo elegido, alertas y gráfica de 24 h. |
| **Red** | Importación y vertido, uso de la potencia contratada, tensión y frecuencia, precio de hoy y mañana, 30 días. |
| **Solar** | Producción frente a la potencia pico, cada string (W, V, A, % de Wp), comparativa W/kWp, **rendimiento real** de cada string frente a su ficha técnica, inversor, histórico diario y mensual. Con un inversor Deye: **carga de la batería por la red**, intensidad y programas 1 y 2. Con una entidad del tiempo: **nubosidad de hoy y de 5 días** y la **recomendación de carga por red** de la noche. |
| **Batería** | Carga total, flujo, energía almacenada, autonomía, cada batería y sus celdas una a una, comunicación con cada BMS, diferencia de SOC entre baterías y, opcionalmente, el SOC real de cada una junto al del BMS. |
| **Consumos** | Total, consumo sin medir, ranking de circuitos y aparatos, tarjetas por grupo y gráfica apilada. |
| **Problemas** | Críticos, avisos e información con el detalle de cada uno, estado de todas las fuentes e historial. |
| **Coste** | Luz y gas juntos: total previsto, factura en curso de cada uno línea a línea, previsiones, las tres siguientes facturas de luz y simulador «¿y si…?». |
| **CO₂** | CO₂ evitado, emitido por la red y el gas, huella neta, equivalencias en árboles y km, independencia energética. |
| **Gas** | Consumo y coste (detecta [Gas TUR](https://github.com/manu8613/gas-tur) automáticamente) y gráficas. |
| **Luz** | Datos de [Factusol](https://github.com/manu8613/Factusol) (detección automática): factura del ciclo y su desglose, hucha, historial de facturas, aviso e histórico de cambios de precio entre facturas (Factusol 0.3.0+) y calibración de la pinza; permite importar las facturas en PDF y los CSV de la distribuidora, calibrar y registrar facturas. |
| **Caldera** | Caldera leída por eBUS con [ebusd](https://github.com/john30/ebusd) (detección automática): indicadores de aguja de ida, retorno, presión, modulación y ventilador, estado S.xx, ciclo de quemado de las últimas 24 h, contadores y gráficas. Solo avisa de lo que elijas en Configuración (por defecto, las averías de la caldera). Incluye **Convivencia con el Tado**: cuenta los cortes de señal de ebusd, avisa si se pisan con otro aparato del bus y permite probar configuraciones de ebusd comparando resultados. |
| **Luces** | Encendidas, interior y exterior, sin conexión, control de cada luz y «Apagar todas». Se leen en directo: una luz nueva aparece sola. |
| **Temperaturas** (final) | Mapa de nubes y lluvia en tiempo real (requiere *Weather Radar Card* de HACS) y mapa de rayos (requiere la integración *Blitzortung*). |
| **Videoportero** (ventana emergente) | Al llamar al timbre aparece sobre cualquier pestaña la imagen en directo con los botones «Activar audio», «Abrir puerta» (solo si lo configuras, con doble toque) y «Colgar». En la pestaña Configuración, «Probar ventana de llamada» la abre sin llamada y marca qué funciona. Configurar → Videoportero o pestaña Configuración del panel. |
| **Enchufes** | Enchufes e interruptores con su estado y consumo (si miden), por estancia. Los nuevos aparecen solos; se pueden excluir en Configurar → Luces y enchufes. |
| **Temperaturas** | Media, máxima y mínima, mapa de calor, termostatos y gráficas de temperatura y humedad. |
| **Riego** | Cada zona con su tiempo, «Regar», humedad del suelo, lluvia, «Omitir si llueve» y «Parar todo». |
| **Configuración** | Cambio automático de pestañas (botón **Rotar**): tiempo en cada una, espera tras un toque y qué pestañas rotan; se guarda en cada dispositivo. |

### Interactivo

- **Selector de periodo** (hoy, ayer, mes, factura en curso, año, total): todas
  las cifras de energía y dinero cambian al momento.
- **Simulador**: mueve potencia contratada, consumo, precio, paneles o batería
  extra y ves al instante la próxima factura y el ahorro al año.
- **Riego temporizado**: elige los minutos con el deslizador y pulsa «Regar»;
  se cierra solo y nunca pasa del máximo de seguridad.
- **Luces** con brillo, **termostatos** con su temperatura y **botones** con
  confirmación para lo delicado.
- Tocar un indicador del resumen lleva a su pestaña; tocar cualquier valor abre
  su historial.
- Los problemas se pueden **reconocer**; los nuevos te avisan al móvil si
  quieres.

## Requisitos

- Home Assistant 2025.6 o posterior y [HACS](https://hacs.xyz).
- Nada más: el panel es propio (JavaScript incluido en la integración) y no
  depende de tarjetas de HACS ni del tema que uses.
- Opcional: la copia del panel en Lovelace (`config/centro_control/panel_<id>.yaml`)
  usa Mushroom, ApexCharts card, card-mod y Power Flow Card Plus.

## Instalación

1. HACS → ⋮ → **Repositorios personalizados** → añade
   `https://github.com/manu8613/centro-control` como **Integración**.
2. Instala **Centro de Control** y reinicia Home Assistant.
3. **Ajustes → Dispositivos y servicios → Añadir integración → Centro de
   Control**. Solo pide la potencia de la red (y, si los tienes, el consumo y la
   potencia solar).
4. Aparece **Centro de Control** en la barra lateral.

## Configuración

Todo se cambia desde la integración, sin YAML:

- **Configurar** abre un menú con una pantalla por área: general (día de la
  factura, avisos), red, consumo, solar e inversor, inversor Deye, tarifa, gas,
  luces, temperaturas, riego, CO₂ y umbrales de problemas.
- **Añadir string**, **Añadir batería**, **Añadir circuito** y **Añadir zona de
  riego** suman cada elemento de tu casa. Puedes tener los que quieras y
  editarlos o borrarlos uno a uno.
  - Los strings del mismo **grupo** (misma orientación) se comparan entre sí.
  - **Rendimiento real**: pon en el string la **inclinación** y la
    **orientación** (o un sensor de irradiancia en el plano de los paneles) y
    los datos de la **ficha técnica** (coeficiente de temperatura de Pmax,
    NOCT, eficiencia del módulo y la degradación ya esperada). Con la potencia
    del string, la temperatura exterior (la de *Temperatura exterior*, si no
    la de la entidad del tiempo, si no la de Open-Meteo) y la irradiancia
    (sensor o [Open-Meteo](https://open-meteo.com), cada 10 min, sin clave)
    calcula la temperatura de la célula, la potencia que debería dar y el %
    real: 100 % = lo que promete la ficha con esa luz y esa temperatura.
    Por debajo de 200 W/m² no da valor instantáneo; el de hoy, mes y año va
    ponderado por energía y se pausa si la batería está llena y no se vierte
    (el inversor estaría recortando). Con Open-Meteo es una estimación: en
    días de nubes variables el valor instantáneo baila; fíate del de días
    despejados y del acumulado.
  - **Rendimiento medido con SiAR** (opcional): instala la
    [integración SiAR](https://github.com/manu8613/siar-ha) (0.2.0 o
    posterior), añade en ella tu estación agroclimática más cercana y elígela
    al añadir Centro de Control o en **Configurar → Solar**. La irradiancia
    **medida** por su piranómetro (media de cada media hora) se pasa al plano
    de cada string (Erbs + Hay-Davies) y se compara con lo que produjo el
    string en esa misma media hora: rendimiento medido de la última media
    hora, de hoy, de ayer, del mes y del año. Centro de Control no pide ni
    guarda credenciales de SiAR ni consulta nada a SiAR: lee lo que la otra
    integración ya ha descargado.
  - Si vienes de la **2.22 o anterior**: al actualizar se borran el usuario, la
    contraseña y la clave de SiAR guardados; el código de estación se conserva
    y se reconoce en cuanto la añadas en la integración SiAR. El histórico del
    rendimiento medido no se pierde.
  - **Fuente de la irradiancia** (Configurar → Solar): *Automática* (el
    sensor del string si lo tiene y, si no, Open-Meteo; SiAR, si está, da
    además el rendimiento medido), *Open-Meteo*, *Estación SiAR* (el «ahora»
    pasa a ser la última media hora medida y hoy, mes y año salen de SiAR) o
    *Sensor de irradiancia del string*.
  - Un circuito puede **colgar de otro** (por ejemplo, el frigorífico dentro de
    la línea de cocina): desactiva «Cuenta para el total» para no contarlo dos
    veces.
  - **Varias baterías detrás de un inversor**: crea una batería «banco» con el
    SOC y la potencia que da el inversor y una batería por cada BMS con
    «Cuenta para el banco» desactivado. El total sale del inversor; cada BMS
    muestra sus celdas, temperaturas, alarmas y comunicación, y el panel
    compara sus SOC (sensor «Diferencia de SOC entre baterías», con aviso y
    crítico configurables).
- Si no das un contador de energía, la integración integra la potencia. Si das
  uno (total o diario), usa sus lecturas y descarta saltos imposibles.
- Las luces, termostatos y sensores de temperatura y humedad se cogen todos
  automáticamente si no eliges ninguno (los de batería e inversor se excluyen).
- El panel se regenera solo al arrancar y con el botón **Regenerar panel**.
  Además se guarda una versión con tarjetas de Lovelace en
  `config/centro_control/panel_<id>.yaml` por si quieres copiarla a otro panel
  y retocarla.

## Entidades

| Entidad | Qué es |
|:--|:--|
| Potencia solar, de red, importada, vertida, de batería, consumo, sin medir | W en tiempo real. Red: + importa. Batería: + descarga. |
| Carga de la batería, energía almacenada, autonomía | SOC medio ponderado por capacidad, kWh y horas hasta la reserva. |
| Energía solar, importada, vertida, consumida, cargada y descargada | kWh de hoy (válidas para el panel de Energía). En los atributos: `hoy`, `ayer`, `mes`, `factura`, `ano`, `total`. |
| Coste de la energía, compensación, ahorro solar | € por periodo. |
| Factura en curso, previsión, factura simulada | Total en €; las líneas de la factura en los atributos. |
| Autoconsumo, autosuficiencia, CO₂ evitado y emitido, consumo de gas | Por periodo en los atributos. |
| Problemas, problema crítico | Número sin reconocer y la lista completa con nivel, área, detalle y desde cuándo. |
| Rendimiento real de los paneles (ahora y hoy) | % de lo que deberían dar según la ficha técnica; por string en los atributos. |
| Rendimiento medido ayer (SiAR) | El mismo % con la irradiancia medida por la estación SiAR; hoy, mes, año y última media hora en los atributos. |
| Luces encendidas, temperatura y humedad interior | Resúmenes de la casa. |
| Periodo del panel, simulador, minutos de riego, regar, parar, reconocer, apagar luces | Los controles del panel. |

Cada string, circuito y zona de riego tiene además su propio dispositivo con su
energía o su tiempo restante; los strings, también su **rendimiento real** (%),
con la irradiancia, la temperatura de la célula, la potencia esperada, la
eficiencia de conversión y el rendimiento de hoy, del mes y del año en los
atributos.

Evento `centro_control_problema` al aparecer un problema nuevo, y acciones
`centro_control.regar`, `parar_riego`, `reconocer_problemas`, `crear_panel` y
`reiniciar_contadores`.

## Cómo calcula la factura

Como una factura real 2.0TD: potencia P1 y P2 × días, energía (por periodos
P1/P2/P3, desde un sensor como el PVPC o precio único), menos la compensación
de excedentes (con tope en la energía del periodo, desactivable), impuesto
sobre la electricidad, alquiler del contador, otros cargos fijos e IVA.

Valores por defecto (todos editables en **Configurar → Tarifa** y **CO₂**),
revisados el 6/11/2026:

- Potencia: peajes + cargos 2026 (P1 27,704413 y P2 0,725423 €/kW·año), sin
  margen de comercializadora.
- Impuesto sobre la electricidad 5,11269632 % e IVA 21 % (desde el 1/6/2026).
- Alquiler de contador 0,81 €/mes; financiación del bono social 9,011295 €/año.
- Red: 0,102 kg CO₂/kWh (mix nacional 2024, CNMC); gas: 0,182 kg CO₂/kWh
  (MITECO). Puedes usar un sensor de intensidad en vivo (p. ej. Electricity
  Maps).

La **previsión** suma lo gastado y la media de tus últimos 30 días para el
resto del periodo. Las **próximas facturas** usan el mismo periodo del año
anterior cuando ya hay histórico, y si no, tu media reciente ajustada a la
producción solar de cada mes.

## Problemas que detecta

Fuentes que no responden · strings sin producción o que rinden menos que los de
su grupo · celdas desequilibradas o fuera de rango · alarmas del BMS · BMS sin
comunicación · baterías con SOC muy distinto entre sí · batería
baja, caliente o cargando con frío · temperatura, fallo o alarma del inversor ·
tensión o frecuencia de red fuera de rango · cerca del límite de potencia ·
importar con la batería cargada · consumo sin medir o circuitos que suman más
que el total · pilas bajas de cualquier dispositivo · agua, humo, gas o
monóxido · riego abierto demasiado tiempo o con lluvia · tierra seca ·
temperaturas y humedad de la casa · gas consumiéndose sin parar.

Cada problema tiene que durar un tiempo antes de aparecer, para que una lectura
suelta no dispare un aviso.

### Carga por red y programas del inversor (Deye)

En **Configurar → Inversor Deye** eliges las entidades que ya tengas en Home
Assistant (por ejemplo, las de la integración Solarman): interruptor de carga
por red, intensidad de carga, programación por franjas y, para los programas 1
y 2, hora, potencia, SOC y carga. Todo es opcional: la pestaña **Solar** solo
muestra los controles de lo que configures. Los números respetan el mínimo y el
máximo que da el propio inversor.

Para la **nubosidad** y la **recomendación de carga nocturna** elige una
entidad `weather` en **Configurar → Solar e inversor** (mejor si su previsión
diaria incluye `cloud_coverage`, como Open-Meteo o Met.no; si no, se estima por
el estado del cielo). La recomendación usa la batería de 08:00 a 00:00 y deja
la noche (00:00–08:00) para cargar por la red cuando el día siguiente no basta:
compara la producción estimada con tu consumo medio de los últimos 7 días y el
SOC actual, y propone un SOC objetivo. El botón **Aplicar** lo escribe, tras
pedir confirmación, en los programas 1 y 2 que empiezan antes de las 08:00 (los
de madrugada); los demás programas no se tocan. También queda en el sensor
`recomendacion_carga_red` para tus automatizaciones. Es una estimación.

## Configurar desde Windows con un token (opcional)

Para configurarlo todo de una vez, o hacer copias y restaurarlas, la carpeta
[`tools`](tools) trae `centro-control.ps1`. Pide la dirección de Home
Assistant y un token de larga duración de un administrador (Perfil →
Seguridad); el token no se guarda.

```powershell
powershell -ExecutionPolicy Bypass -File .\centro-control.ps1 exportar      # solo lee: inventario + configuración actual
powershell -ExecutionPolicy Bypass -File .\centro-control.ps1 aplicar .\plan.json
powershell -ExecutionPolicy Bypass -File .\centro-control.ps1 restaurar .\CentroControl\config_actual_<fecha>.json
powershell -ExecutionPolicy Bypass -File .\centro-control.ps1 comprobar
```

`aplicar` y `restaurar` hacen antes una **copia de seguridad completa** de
Home Assistant y guardan la configuración actual, simulan el cambio, piden
confirmación y al final comprueban que todo responde.

Usan una API solo para administradores:
`GET /api/centro_control/inventario`, `GET|POST /api/centro_control/configuracion`
y `GET /api/centro_control/estado`. El formato de `plan.json` es el mismo que
devuelve `GET /api/centro_control/configuracion`. Los elementos con el mismo
tipo y título se actualizan sin cambiar de identificador, así que sus
entidades y su histórico se conservan. Una entidad cuyo id aún no conoces se
puede indicar por su nombre: `"~sensor:BMS 1 SOC"` (o `"~BMS 1 SOC"`).

## Privacidad

- Todo se calcula dentro de tu Home Assistant; no se envía nada a ningún sitio.
- Este repositorio no contiene ninguna entidad, IP ni dato de ninguna casa. Lo
  que eliges en la configuración se guarda solo en tu instalación
  (`.storage/`). Una comprobación automática impide subir IPs privadas o
  claves al repositorio.

## Versiones y cómo volver atrás

- Cada versión se publica en [Releases](https://github.com/manu8613/centro-control/releases)
  con sus cambios en el [registro de cambios](CHANGELOG.md).
- **Volver a una versión anterior:** HACS → Centro de Control → ⋮ →
  **Volver a descargar** → elige la versión → reinicia Home Assistant. Tu
  configuración y tus contadores se conservan entre versiones con el mismo
  número mayor (por ejemplo, de 1.4.0 a 1.2.0).
- Las versiones `x.y.Z` solo corrigen fallos, las `x.Y.0` añaden cosas sin
  romper nada y las `X.0.0` pueden necesitar revisar la configuración.

## Desarrollo

```bash
pip install -r requirements_test.txt jinja2 pyyaml
pytest -q
python3 scripts/make_translations.py custom_components/centro_control/translations
```

Para publicar una versión: sube el número en `manifest.json` y `const.py` y
añade su apartado al `CHANGELOG.md`. Al llegar a `main`, GitHub pasa las
pruebas, crea la etiqueta `vX.Y.Z` y publica la versión sola.

## Autoría y licencia

**Centro de Control fue creado por [manu8613](https://github.com/manu8613).**

Se distribuye bajo la [Licencia Apache 2.0](LICENSE). Si copias, haces un fork
o redistribuyes este proyecto o una obra derivada, tienes que conservar el
fichero [NOTICE](NOTICE) y mencionar a **manu8613** como creador del proyecto
original, con un enlace a este repositorio.
