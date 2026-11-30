"""Real efficiency of the PV strings inside Home Assistant (sensor and Open-Meteo)."""

from __future__ import annotations

from datetime import timedelta

import pytest

pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.centro_control.const import DOMAIN


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield


STRING = {"nombre": "Tejado", "potencia": "sensor.pv1", "pico_wp": 5355, "grupo": "A", "coef_temp_pmax": -0.26, "noct": 47.6, "eficiencia_modulo": 23.0}


def _entry(string: dict) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Casa",
        data={},
        options={"red_potencia": "sensor.red", "red_signo": "positivo_importa", "crear_panel": False, "temperatura_exterior": "sensor.exterior"},
        subentries_data=[{"subentry_id": "S1", "subentry_type": "string", "title": "Tejado", "unique_id": None, "data": string}],
    )


async def _setup(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    hass.states.async_set("sensor.red", "0", {"unit_of_measurement": "W"})
    hass.states.async_set("sensor.pv1", "3900", {"unit_of_measurement": "W"})
    hass.states.async_set("sensor.exterior", "10", {"unit_of_measurement": "°C"})
    hass.states.async_set("sensor.irr", "800", {"unit_of_measurement": "W/m²"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


def _sensor(hass, entry, unique):
    entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{unique}")
    assert entity_id, unique
    return hass.states.get(entity_id)


async def test_efficiency_with_irradiance_sensor(hass: HomeAssistant, freezer) -> None:
    freezer.move_to("2026-06-10 12:00:00+02:00")
    entry = _entry({**STRING, "irradiancia": "sensor.irr"})
    await _setup(hass, entry)
    string = _sensor(hass, entry, "S1_rendimiento_string")
    expected = 5355 * 0.8 * (1 - 0.0026 * 12.6)
    assert float(string.state) == pytest.approx(100 * 3900 / expected, abs=0.1)
    assert string.attributes["fuente"] == "sensor"
    assert string.attributes["t_celda"] == pytest.approx(37.6)
    assert float(_sensor(hass, entry, "rendimiento_solar").state) == pytest.approx(float(string.state), abs=0.2)
    for _ in range(36):  # 6 minutes
        freezer.tick(timedelta(seconds=10))
        async_fire_time_changed(hass, dt_util.utcnow())
        await hass.async_block_till_done()
    assert float(_sensor(hass, entry, "rendimiento_solar_hoy").state) == pytest.approx(float(string.state), abs=1)
    assert _sensor(hass, entry, "S1_rendimiento_string").attributes["rendimiento_mes_pct"] is not None


async def test_efficiency_with_open_meteo(hass: HomeAssistant, freezer, aioclient_mock) -> None:
    freezer.move_to("2026-06-10 12:00:00+02:00")
    now = dt_util.utcnow().timestamp()
    aioclient_mock.get(
        "https://api.open-meteo.com/v1/forecast",
        json={"minutely_15": {"time": [now - 900, now + 900], "global_tilted_irradiance_instant": [800, 800], "temperature_2m": [30, 30]}},
    )
    entry = _entry({**STRING, "inclinacion": 30, "orientacion": 180})
    await _setup(hass, entry)
    freezer.tick(timedelta(seconds=10))
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()
    string = _sensor(hass, entry, "S1_rendimiento_string")
    assert string.attributes["fuente"] == "open-meteo"
    assert string.attributes["irradiancia_wm2"] == 800
    assert string.attributes["t_ambiente"] == 10  # the configured outdoor sensor wins over the model
    assert float(string.state) > 90
    assert aioclient_mock.mock_calls[0][1].query["azimuth"] == "0"


async def test_string_without_mounting_has_no_efficiency(hass: HomeAssistant) -> None:
    entry = _entry(STRING)
    await _setup(hass, entry)
    string = _sensor(hass, entry, "S1_rendimiento_string")
    assert string.state == "unknown"
    assert "inclinación" in string.attributes["estado"]


# ---------------------------------------------------------------- the SiAR integration as the source

STATION = "weather.estacion_inventada"
MOUNTED = {**STRING, "inclinacion": 30, "orientacion": 180}


def _siar_entry(options: dict, string: dict = MOUNTED, **extra) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Casa",
        data={},
        options={**_entry(STRING).options, **options},
        subentries_data=[{"subentry_id": "S1", "subentry_type": "string", "title": "Tejado", "unique_id": None, "data": string}],
        **extra,
    )


def _siar_integration(hass: HomeAssistant, readings: list[dict]) -> tuple[str, list[str]]:
    """What the SiAR integration offers: the weather entity of a station and ``siar.get_readings``."""
    entity_id = er.async_get(hass).async_get_or_create("weather", "siar", "01CUENTA_XX01_weather", suggested_object_id="estacion_inventada").entity_id
    hass.states.async_set(entity_id, "sunny")
    asked: list[str] = []

    async def get_readings(call: ServiceCall) -> dict:
        wanted = call.data["entity_id"]
        asked.append(wanted)
        return {wanted: {"station": "XX01", "name": "Inventada", "latitude": 42.0, "longitude": -4.5, "readings": readings}}

    hass.services.async_register("siar", "get_readings", get_readings, supports_response=SupportsResponse.ONLY)
    return entity_id, asked


async def _run(hass: HomeAssistant, freezer, minutes: float) -> None:
    for _ in range(int(6 * minutes)):  # 10 s ticks
        freezer.tick(timedelta(seconds=10))
        async_fire_time_changed(hass, dt_util.utcnow())
        await hass.async_block_till_done(wait_background_tasks=True)


async def _morning(hass: HomeAssistant, freezer, aioclient_mock) -> list[dict]:
    from .test_siar import clear_readings

    hass.config.latitude, hass.config.longitude = 42.0, -4.5
    await hass.config.async_set_time_zone("Europe/Madrid")
    freezer.move_to("2026-06-10 11:00:00+02:00")
    now = dt_util.utcnow().timestamp()
    aioclient_mock.get(
        "https://api.open-meteo.com/v1/forecast",
        json={"minutely_15": {"time": [now - 900, now + 9000], "global_tilted_irradiance_instant": [800, 800], "temperature_2m": [20, 20]}},
    )
    return clear_readings(dt_util.now().date())


async def test_efficiency_measured_with_siar(hass: HomeAssistant, freezer, aioclient_mock) -> None:
    entity_id, asked = _siar_integration(hass, await _morning(hass, freezer, aioclient_mock))
    entry = _siar_entry({"siar_estacion": entity_id})
    await _setup(hass, entry)
    await _run(hass, freezer, 75)
    assert asked and set(asked) == {entity_id}
    assert len(asked) <= 16  # every 5 minutes, not on every tick
    assert all("open-meteo" in str(c[1]) for c in aioclient_mock.mock_calls)  # nothing goes to SiAR from here
    siar = _sensor(hass, entry, "rendimiento_solar_siar")
    assert siar.attributes["estacion"] == "XX01"
    assert not siar.attributes["error"]
    assert siar.attributes["ultimo_dato"]
    hoy = siar.attributes["siar_hoy_pct"]
    assert hoy is not None and 50 < hoy < 120
    assert _sensor(hass, entry, "S1_rendimiento_string").attributes["siar_tramo_pct"] is not None


async def test_irradiance_source_siar(hass: HomeAssistant, freezer, aioclient_mock) -> None:
    entity_id, _ = _siar_integration(hass, await _morning(hass, freezer, aioclient_mock))
    entry = _siar_entry({"siar_estacion": entity_id, "irradiancia_fuente": "siar"}, {**MOUNTED, "irradiancia": "sensor.irr"})
    await _setup(hass, entry)
    await _run(hass, freezer, 75)
    assert not aioclient_mock.mock_calls  # the chosen source is SiAR
    state = _sensor(hass, entry, "S1_rendimiento_string")
    assert state.attributes["fuente"] == "siar"
    assert state.attributes["medido"]  # e.g. "12:00–12:30"
    assert 50 < float(state.state) < 150
    assert state.attributes["rendimiento_hoy_pct"] is not None


async def test_without_the_siar_integration(hass: HomeAssistant, freezer, aioclient_mock) -> None:
    await _morning(hass, freezer, aioclient_mock)
    entry = _siar_entry({"siar_estacion": STATION})
    await _setup(hass, entry)
    await _run(hass, freezer, 0.5)
    siar = _sensor(hass, entry, "rendimiento_solar_siar")
    assert siar.state == "unknown"
    assert "falta la integración SiAR" in siar.attributes["error"]
    # it arrives later: the next try reads it
    entity_id, asked = _siar_integration(hass, await _morning(hass, freezer, aioclient_mock))
    freezer.move_to("2026-06-10 11:03:00+02:00")
    await _run(hass, freezer, 2)
    assert asked == [entity_id]
    assert not _sensor(hass, entry, "rendimiento_solar_siar").attributes["error"]


async def test_station_unavailable_is_not_asked(hass: HomeAssistant, freezer, aioclient_mock) -> None:
    entity_id, asked = _siar_integration(hass, await _morning(hass, freezer, aioclient_mock))
    hass.states.async_set(entity_id, "unavailable")
    entry = _siar_entry({"siar_estacion": entity_id})
    await _setup(hass, entry)
    await _run(hass, freezer, 0.5)
    assert not asked
    assert "no está disponible" in _sensor(hass, entry, "rendimiento_solar_siar").attributes["error"]


async def test_no_station_chosen(hass: HomeAssistant, freezer, aioclient_mock) -> None:
    _, asked = _siar_integration(hass, await _morning(hass, freezer, aioclient_mock))
    entry = _siar_entry({})
    await _setup(hass, entry)
    await _run(hass, freezer, 1)
    assert not asked
    assert "estacion" not in _sensor(hass, entry, "rendimiento_solar_siar").attributes


async def test_old_credentials_are_deleted_and_the_station_kept(hass: HomeAssistant, freezer, aioclient_mock) -> None:
    from custom_components.centro_control.dashboard import panel_config

    entity_id, asked = _siar_integration(hass, await _morning(hass, freezer, aioclient_mock))
    old = {"siar_estacion": "xx01", "siar_usuario": "00000000T", "siar_clave": "secreta", "siar_clave_api": "k" * 50}
    entry = _siar_entry(old, version=1, minor_version=1)
    await _setup(hass, entry)
    await _run(hass, freezer, 0.5)
    assert entry.minor_version == 2
    assert entry.options["siar_estacion"] == "xx01"
    assert not {"siar_usuario", "siar_clave", "siar_clave_api"} & set(entry.options)
    assert asked == [entity_id]  # the station code of before finds its entity
    assert "secreta" not in str(panel_config(hass, entry.runtime_data))
    # the options screen shows it as the entity, ready to save
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "solar"})
    suggested = {str(k): (k.description or {}).get("suggested_value") for k in result["data_schema"].schema}
    assert suggested["siar_estacion"] == entity_id
    assert not {"siar_usuario", "siar_clave", "siar_clave_api"} & set(suggested)


def test_exports_and_imports_have_no_siar_credentials():
    from custom_components.centro_control.api import _entry_dict, _without_removed

    options = {"siar_estacion": "XX01", "siar_usuario": "00000000T", "siar_clave": "secreta"}
    entry = MockConfigEntry(domain=DOMAIN, title="Casa", data={}, options=options)
    assert _entry_dict(entry)["opciones"] == {"siar_estacion": "XX01"}
    # a copy saved by an earlier version, imported now
    assert _without_removed({**options, "siar_clave": "**********"}) == {"siar_estacion": "XX01"}


@pytest.mark.parametrize(("source", "fuente", "estado"), [("open_meteo", "open-meteo", "ok"), ("sensor", "sensor", "falta el sensor")])
async def test_irradiance_source_is_respected(hass: HomeAssistant, freezer, aioclient_mock, source, fuente, estado) -> None:
    freezer.move_to("2026-06-10 12:00:00+02:00")
    now = dt_util.utcnow().timestamp()
    aioclient_mock.get("https://api.open-meteo.com/v1/forecast", json={"minutely_15": {"time": [now - 900, now + 900], "global_tilted_irradiance_instant": [800, 800], "temperature_2m": [30, 30]}})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Casa",
        data={},
        options={**_entry(STRING).options, "irradiancia_fuente": source},
        subentries_data=[{"subentry_id": "S1", "subentry_type": "string", "title": "Tejado", "unique_id": None, "data": {**STRING, "inclinacion": 30, "orientacion": 180}}],
    )
    await _setup(hass, entry)
    freezer.tick(timedelta(seconds=10))
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()
    state = _sensor(hass, entry, "S1_rendimiento_string")
    assert state.attributes["fuente"] == fuente
    assert state.attributes["estado"].startswith(estado)
