"""Battery charge forecast until sunset inside Home Assistant (sensor and attributes)."""

from __future__ import annotations

import pytest

pytest.importorskip("pytest_homeassistant_custom_component")

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.centro_control.const import DOMAIN


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield


def _entry() -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Casa",
        data={},
        options={
            "red_potencia": "sensor.red",
            "red_signo": "positivo_importa",
            "solar_potencia": "sensor.pv",
            "consumo_potencia": "sensor.consumo",
            "crear_panel": False,
        },
        subentries_data=[
            {
                "subentry_id": "B1",
                "subentry_type": "bateria",
                "title": "Banco",
                "unique_id": None,
                "data": {"nombre": "Banco", "soc": "sensor.soc", "potencia": "sensor.bat_w", "capacidad_kwh": 32},
            }
        ],
    )


async def _setup(hass: HomeAssistant, entry: MockConfigEntry, pv: str = "4500") -> None:
    await hass.config.async_set_time_zone("UTC")
    hass.config.latitude, hass.config.longitude = 41.0, -4.0
    hass.states.async_set("sensor.red", "0", {"unit_of_measurement": "W"})
    hass.states.async_set("sensor.pv", pv, {"unit_of_measurement": "W"})
    hass.states.async_set("sensor.consumo", "450", {"unit_of_measurement": "W"})
    hass.states.async_set("sensor.soc", "85", {"unit_of_measurement": "%"})
    hass.states.async_set("sensor.bat_w", "-4000", {"unit_of_measurement": "W"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


def _forecast(hass: HomeAssistant, entry: MockConfigEntry):
    entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_prevision_soc_ocaso")
    assert entity_id
    return hass.states.get(entity_id)


async def test_forecast_sensor_in_the_afternoon(hass: HomeAssistant, freezer) -> None:
    freezer.move_to("2026-12-09 14:20:00+00:00")
    entry = _entry()
    await _setup(hass, entry)
    state = _forecast(hass, entry)
    assert state.attributes["estado"] in ("parcial", "llena")
    assert 90 <= float(state.state) <= 100
    assert state.attributes["ocaso"].startswith("2026-12-09T16:")
    assert 120 <= state.attributes["sol_min"] <= 180
    curve = state.attributes["curva"]
    assert curve[0] == [0, 85.0]
    assert curve[-1][0] == state.attributes["sol_min"]


async def test_forecast_sensor_at_night_has_no_value(hass: HomeAssistant, freezer) -> None:
    freezer.move_to("2026-12-09 23:00:00+00:00")
    entry = _entry()
    await _setup(hass, entry, pv="0")
    state = _forecast(hass, entry)
    assert state.state == "unknown"
    assert state.attributes["estado"] == "sin_sol"
