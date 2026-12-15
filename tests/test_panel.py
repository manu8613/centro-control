"""The generated dashboard: structure, placeholders and Jinja templates."""

from __future__ import annotations

from datetime import datetime
import json
import re
from pathlib import Path
from typing import Any

import pytest

from custom_components.centro_control.panel import Light, PanelContext, build_panel

jinja2 = pytest.importorskip("jinja2")

IDS = {
    k: f"sensor.cc_{k}"
    for k in (
        "potencia_solar potencia_red potencia_importada potencia_exportada potencia_bateria potencia_consumo potencia_no_medida "
        "soc_bateria diferencia_soc energia_almacenada autonomia_bateria autosuficiencia_ahora uso_potencia_contratada precio_actual precio_excedentes "
        "periodo_tarifario energia_solar energia_importada energia_exportada energia_consumo energia_bateria_carga energia_bateria_descarga "
        "coste_energia compensacion_excedentes ahorro_solar factura_actual prevision_factura simulacion_factura autoconsumo autosuficiencia "
        "co2_evitado co2_emitido consumo_gas problemas luces_encendidas temperatura_interior humedad_interior historico"
    ).split()
}
IDS.update(
    {
        "periodo": "select.cc_periodo",
        "problema_critico": "binary_sensor.cc_problema_critico",
        "riego_activo": "binary_sensor.cc_riego_activo",
        "omitir_si_llueve": "switch.cc_omitir",
        "reconocer_problemas": "button.cc_reconocer",
        "apagar_luces": "button.cc_apagar",
        "regenerar_panel": "button.cc_regenerar",
        "parar_riego": "button.cc_parar",
        **{
            f"sim_{k}": f"number.cc_sim_{k}"
            for k in ("potencia_p1", "potencia_p2", "consumo", "precio", "paneles", "bateria", "excedentes")
        },
        "S1:energia_string": "sensor.s1_energia",
        "S2:energia_string": "sensor.s2_energia",
        "C1:energia_circuito": "sensor.c1_energia",
        "Z1:riego_restante": "sensor.z1_restante",
        "Z1:regar": "button.z1_regar",
        "Z1:minutos_riego": "number.z1_minutos",
    }
)


def context(**kw: Any) -> PanelContext:
    base = dict(
        title="Mi Casa",
        ids=IDS,
        settings={
            "red_potencia": "sensor.red",
            "precio_modo": "sensor",
            "precio_sensor": "sensor.precio",
            "solar_pico_wp": 6000,
            "inversor_temperatura": "sensor.inv_t",
            "lluvia_sensor": "binary_sensor.lluvia",
            "temperatura_exterior": "weather.casa",
        },
        strings=[
            {"id": "S1", "name": "Sur", "power": "sensor.pv1", "voltage": "sensor.pv1_v", "current": "sensor.pv1_a", "peak_wp": 3000},
            {"id": "S2", "name": "Oeste", "power": "sensor.pv2", "voltage": None, "current": None, "peak_wp": 3000},
        ],
        batteries=[
            {
                "id": "B1",
                "name": "Banco",
                "soc": "sensor.soc",
                "soc_real": "sensor.soc_real",
                "power": "sensor.bat",
                "voltage": "sensor.bat_v",
                "current": None,
                "temperatures": ["sensor.bat_t"],
                "cells": ["sensor.c1", "sensor.c2"],
                "cycles": "sensor.ciclos",
                "positive_charge": True,
            }
        ],
        circuits=[{"id": "C1", "name": "Cocina", "power": "sensor.cocina_w", "group": "Cuadro", "icon": "mdi:stove", "in_total": True}],
        zones=[{"id": "Z1", "name": "Césped", "valve": "switch.riego", "soil": "sensor.suelo"}],
        lights=[Light("light.salon", "Salón", False, True), Light("light.porche", "Porche", True, False)],
        climates=["climate.salon"],
        temperatures=["sensor.t_salon", "sensor.t_cocina"],
        humidities=["sensor.h_salon"],
        gas={
            "coste_hoy": "sensor.gas_coste_hoy",
            "caudal": "sensor.gas_caudal",
            "lectura": "sensor.gas_lectura",
            "factor_conversion": "number.gas_factor",
            "factura": "sensor.gas_factura",
        },
    )
    base.update(kw)
    return PanelContext(**base)


def _templates(node: Any, out: list[str]) -> list[str]:
    if isinstance(node, dict):
        for key, value in node.items():
            if key in ("content", "primary", "secondary") and isinstance(value, str):
                out.append(value)
            else:
                _templates(value, out)
    elif isinstance(node, list):
        for item in node:
            _templates(item, out)
    return out


class FakeHA:
    """Just enough of Home Assistant's template environment to render."""

    def __init__(self) -> None:
        self.attrs: dict[str, dict[str, Any]] = {
            IDS["problemas"]: {
                "lista": [
                    {
                        "id": "a",
                        "nivel": "critico",
                        "area": "Batería",
                        "titulo": "Celdas",
                        "detalle": "Δ 120 mV",
                        "entidad": "sensor.c1",
                        "desde": "2026-11-06T10:00",
                        "reconocido": False,
                    },
                    {
                        "id": "b",
                        "nivel": "aviso",
                        "area": "Solar",
                        "titulo": "String",
                        "detalle": "−40 %",
                        "entidad": None,
                        "desde": "2026-11-06T11:00",
                        "reconocido": True,
                    },
                ],
                "criticos": 1,
                "avisos": 1,
                "info": 0,
            },
            IDS["potencia_consumo"]: {
                "circuitos": [{"nombre": "Cocina", "w": 800, "pct": 40, "periodo_kwh": 3.2, "icono": "mdi:stove", "padre": None}],
                "no_medido_w": 200,
            },
            IDS["potencia_solar"]: {
                "strings": [
                    {"nombre": "Sur", "w": 2000, "wp": 3000, "grupo": "A"},
                    {"nombre": "Oeste", "w": 900, "wp": 3000, "grupo": "A"},
                ],
                "rendimiento_pct": 48,
            },
            IDS["factura_actual"]: {
                "lineas": [{"concepto": "Energía", "calculo": "10 kWh × 0,15", "importe": 1.5}],
                "desde": "2026-11-01",
                "hasta": "2026-11-30",
                "dias": 6,
                "importada_kwh": 10,
                "base_imponible": 1.6,
                "iva_porcentaje": 21,
                "iva": 0.3,
                "total": 1.9,
                "compensacion_perdida": 0.4,
            },
            IDS["prevision_factura"]: {
                "proximas": [
                    {"mes": "2026-12", "fuente": "modelo", "consumo_kwh": 300, "importada_kwh": 200, "exportada_kwh": 50, "total": 60.1}
                ]
            },
            IDS["simulacion_factura"]: {
                "base": {"mes": "2026-12", "potencia": 10, "energia": 30, "compensacion": 2, "total": 50},
                "simulada": {"mes": "2026-12", "potencia": 8, "energia": 30, "compensacion": 2, "total": 47},
                "diferencia": -3,
                "diferencia_anual": -36,
            },
            IDS["co2_evitado"]: {
                b: {"evitado_kg": 1200.0, "red_kg": 3, "gas_kg": 2, "neto_kg": -4, "arboles": 2.1, "km_coche": 80}
                for b in ("hoy", "mes", "ano", "total")
            }
            | {"factor_red_kg_kwh": 0.102},
            IDS["luces_encendidas"]: {"encendidas": [{"nombre": "Salón"}], "total": 2, "interior": 1, "exterior": 0, "sin_conexion": 0},
            IDS["temperatura_interior"]: {"maxima": 23, "maxima_nombre": "Salón", "minima": 18, "minima_nombre": "Bodega"},
            IDS["consumo_gas"]: {"kwh": {"hoy": 5.0}, "mes": 12.0},
            "sensor.z1_restante": {"ultimo_riego": "2026-11-05T08:00", "ultimo_riego_minutos": 10},
        }

    def states(self, entity: str) -> str:
        return {"select.cc_periodo": "mes", "sensor.cc_potencia_red": "-350", "sensor.cc_autonomia_bateria": "unknown"}.get(entity, "12.5")

    def state_attr(self, entity: str, attr: str) -> Any:
        if attr in ("hoy", "ayer", "mes", "factura", "ano", "total") and entity not in (IDS["co2_evitado"],):
            return self.attrs.get(entity, {}).get(attr, 3.0)
        return self.attrs.get(entity, {}).get(attr, "Nombre" if attr == "friendly_name" else None)

    def env(self) -> Any:
        env = jinja2.Environment(extensions=["jinja2.ext.loopcontrols"])

        def _float(value: Any, default: Any = 0.0) -> Any:
            try:
                return float(value)
            except (TypeError, ValueError):
                return default

        def _int(value: Any, default: int = 0) -> int:
            try:
                return int(float(value))
            except (TypeError, ValueError):
                return default

        env.filters["float"] = _float
        env.filters["int"] = _int
        env.filters["states"] = self.states
        env.filters["timestamp_custom"] = lambda ts, fmt: datetime.fromtimestamp(ts).strftime(fmt) if ts else ""
        env.globals.update(
            states=self.states,
            state_attr=self.state_attr,
            now=lambda: datetime(2026, 11, 6, 12, 0),
            as_timestamp=lambda s: datetime.fromisoformat(s).timestamp() if s else None,
        )
        return env


def test_panel_structure():
    panel = build_panel(context())
    paths = [v["path"] for v in panel["views"]]
    assert paths == ["resumen", "red", "solar", "bateria", "consumos", "problemas", "coste", "co2", "gas", "luces", "clima", "riego"]
    text = json.dumps(panel, ensure_ascii=False)
    assert not re.search(r"@[a-zA-Z0-9_:]+", text.replace("@manu8613", "")), "placeholder left behind"
    assert "manu8613" in text  # credit
    for v in panel["views"]:
        assert v["type"] == "sections"
        for s in v["sections"]:
            assert s["cards"], v["path"]
            for card in s["cards"]:
                assert "type" in card


def test_templates_render():
    ha = FakeHA()
    env = ha.env()
    for template in _templates(build_panel(context()), []):
        rendered = env.from_string(template).render()
        assert "Undefined" not in rendered


def test_empty_installation():
    panel = build_panel(
        context(
            strings=[],
            batteries=[],
            circuits=[],
            zones=[],
            lights=[],
            climates=[],
            temperatures=[],
            humidities=[],
            gas={},
            settings={"red_potencia": "sensor.red"},
        )
    )
    assert len(panel["views"]) == 12
    env = FakeHA().env()
    for template in _templates(panel, []):
        env.from_string(template).render()


def test_yaml_dump_roundtrip():
    yaml = pytest.importorskip("yaml")
    panel = build_panel(context())
    assert yaml.safe_load(yaml.safe_dump(panel, allow_unicode=True)) == panel


def test_luz_tab_only_with_factusol():
    assert "luz" not in [v["path"] for v in build_panel(context())["views"]]
    luz = {
        "factura_estimada": "sensor.factusol_factura_estimada",
        "factura_a_pagar": "sensor.factusol_factura_a_pagar",
        "precio_energia": "sensor.factusol_precio_energia",
        "periodo_actual": "sensor.factusol_periodo_actual",
    }
    panel = build_panel(context(luz=luz))
    paths = [v["path"] for v in panel["views"]]
    assert paths.index("luz") == paths.index("gas") + 1
    assert len(paths) == 13
    env = FakeHA().env()
    for template in _templates(panel, []):
        assert "Undefined" not in env.from_string(template).render()


def test_luz_detects_price_sensors():
    from custom_components.centro_control.manager import FACTUSOL_KEYS

    assert {"alerta_precios", "historial_precios"} <= set(FACTUSOL_KEYS)
    js = (Path(__file__).parents[1] / "custom_components/centro_control/frontend/centro-control-panel.js").read_text(encoding="utf-8")
    assert 'at("alerta_precios")' in js and 'at("historial_precios")' in js


def test_caldera_tab_only_with_ebusd():
    assert "caldera" not in [v["path"] for v in build_panel(context())["views"]]
    caldera = {
        "status01temp": "sensor.ebusd_bai_status01_temp",
        "status01temp1": "sensor.ebusd_bai_status01_temp_1",
        "waterpressurepress": "sensor.ebusd_bai_waterpressure_press",
        "flame": "sensor.ebusd_bai_flame",
    }
    panel = build_panel(context(caldera=caldera))
    view = next(v for v in panel["views"] if v["path"] == "caldera")
    cards = [c for s in view["sections"] for c in s["cards"]]
    assert [c["entity"] for c in cards if c.get("type") == "gauge"] == [
        "sensor.ebusd_bai_status01_temp",
        "sensor.ebusd_bai_status01_temp_1",
        "sensor.ebusd_bai_waterpressure_press",
    ]
    assert "sensor.ebusd_bai_flame" in [c.get("entity") for c in cards]


def test_ebusd_key():
    from custom_components.centro_control.manager import EBUSD_KEYS, ebusd_key

    assert ebusd_key("sensor.ebusd_bai_status01_temp") == "status01temp"
    assert ebusd_key("sensor.casa_ebusd_bai_status01_temp_1") == "status01temp1"
    assert ebusd_key("sensor.ebusd_bai_waterpressure_press") == "waterpressurepress"
    assert ebusd_key("ebusd_bai_Flame") == "flame"
    assert ebusd_key("ebusd/bai/CurrentError/error_2") == "currenterrorerror2"
    assert ebusd_key("binary_sensor.ebusd_global_signal") == "globalsignal"
    assert ebusd_key("sensor.ebusd_bai_displaymode") == ""
    assert ebusd_key("sensor.temperatura_salon") == ""
    assert ebusd_key(None) == ""
    js = (Path(__file__).parents[1] / "custom_components/centro_control/frontend/centro-control-panel.js").read_text(encoding="utf-8")
    used = set(re.findall(r"\bb\.([a-z0-9]+)\b", js.split("9c caldera (ebusd)")[1].split("9b luz (Factusol)")[0]))
    assert used and used <= set(EBUSD_KEYS)


def test_caldera_js_keeps_last_reading():
    js = (Path(__file__).parents[1] / "custom_components/centro_control/frontend/centro-control-panel.js").read_text(encoding="utf-8")
    block = js.split("9c caldera (ebusd)")[1].split("9b luz (Factusol)")[0]
    # Toda lectura de la caldera pasa por _bs/_bn (que conservan la última buena): si se pierde un momento
    # no deben ir y venir las tarjetas. Solo esos ayudantes, que están antes de _boilerKnown, leen el estado directo.
    rest = block.split("_bs(e) {")[0] + block.split("_boilerKnown(e) {")[1]
    assert "this.n(" not in rest and "this.s(" not in rest
    assert "BOILER_GRACE" in js and "BOILER_SIGNAL_GRACE" in js


def test_caldera_alerts_are_selectable():
    js = (Path(__file__).parents[1] / "custom_components/centro_control/frontend/centro-control-panel.js").read_text(encoding="utf-8")
    # Por defecto solo salta lo que la caldera da como avería; el resto se elige en Configuración.
    assert 'BOILER_ALERTS_DEFAULT = ["averias"]' in js
    assert all(f'data-calav="{a}"' in js for a in ("toggle", "only", "all", "none"))
    # Nada enseña las comprobaciones sin pasar por el filtro de los avisos elegidos.
    assert js.count("this._boilerChecks(") == 1
    ids = re.findall(r'^  \["([a-z]+)", "[^"]+", "[^"]+"\],$', js.split("const BOILER_ALERTS = [")[1].split("];")[0], re.M)
    names = re.findall(r'add\("([^"]+)", [012]', js.split("_boilerChecks(b) {")[1].split("  v_caldera() {")[0])
    assert len(ids) == 10 and set(names) == {n for _, n in re.findall(r'^  \["([a-z]+)", "([^"]+)", "[^"]+"\],$', js.split("const BOILER_ALERTS = [")[1].split("];")[0], re.M)}


def test_caldera_shows_bus_collisions_and_trials():
    js = (Path(__file__).parents[1] / "custom_components/centro_control/frontend/centro-control-panel.js").read_text(encoding="utf-8")
    block = js.split("_ebusCards(b) {")[1].split("  v_caldera() {")[0]
    # Solo se enseña con ebusd; lee los datos de la integración y no de lecturas sueltas.
    assert 'a(this.id(key), "disponible") !== true' in block
    assert "this.n(" not in block and "this.s(" not in block
    assert all(f'data-ebus="{a}"' in js for a in ("start", "stop", "clear"))
    # Los textos de los veredictos cubren todos los resultados que calcula la integración.
    from custom_components.centro_control.convivencia import VERDICTS

    assert all(f"{v}:" in js.split("const EBUS_VERDICTS = {")[1].split("};")[0] for v in VERDICTS)
    # Los servicios que llama el panel existen.
    services = (Path(__file__).parents[1] / "custom_components/centro_control/services.yaml").read_text(encoding="utf-8")
    assert all(f"prueba_convivencia_{s}:" in services for s in ("iniciar", "parar", "borrar"))


def test_panel_js_swipe_between_tabs():
    js = (Path(__file__).parents[1] / "custom_components/centro_control/frontend/centro-control-panel.js").read_text(encoding="utf-8")
    # El contenido escucha los toques (pasivos) y el gesto no actúa en modo Diseño, con la ventana del videoportero
    # abierta ni sobre deslizadores o campos; se puede quitar por dispositivo en Configuración.
    assert 'main.addEventListener("touchstart"' in js and 'main.addEventListener("touchend"' in js
    # El contenido sigue al dedo (touchmove) y la transición anima salida y entrada (no cambia de golpe).
    assert 'main.addEventListener("touchmove"' in js and "_swFinish(" in js
    # Salida y entrada a la vez con una copia fija de la pestaña que se va: nunca se deja la pantalla vacía ni se funde a transparente.
    fin = js.split("_swFinish(tab, dir, from, w) {")[1].split("_swGo(dir) {")[0]
    assert "cloneNode(true)" in fin and "opacity" not in fin
    block = js.split("_swStart(e) {")[1].split("_swEnd(e) {")[0]
    assert "this._edit" in block and "this._bellEl" in block and "swipe" in block
    assert '"input"' in js.split("_swIgnore(e) {")[1].split("_swStart(e) {")[0]
    assert 'data-rot="swipe"' in js or 'chip("swipe"' in js


def test_panel_js_card_arrangement_and_full_width():
    js = (Path(__file__).parents[1] / "custom_components/centro_control/frontend/centro-control-panel.js").read_text(encoding="utf-8")
    # Cada sección alterna libre / vertical / horizontal desde Diseño y se guarda por pestaña y dispositivo.
    assert 'data-lay="sec-o"' in js and 'd.lay === "sec-o"' in js and "if (!L.o) L.o = {}" in js
    assert ".sec.ov>[data-k]{grid-column:1/-1!important}" in js and ".sec.oh{" in js
    # Borrar una sección propia también borra su colocación.
    assert "L.cards, L.o]) delete m[d.id]" in js
    # El panel ocupa toda la ventana (sin tope de ancho) y rellena los huecos.
    assert "max-width:1800px" not in js and "grid-auto-flow:row dense" in js
    fill = js.split("  _fill() {")[1].split("  _pack() {")[0]
    assert "--sp" in fill and "this._fn = n" in fill
