"""The SiAR integration as the source of the measured irradiance.

Centro de Control asks SiAR nothing and keeps no SiAR credentials: it reads, with
the action ``siar.get_readings``, the half hours that integration already holds.
"""

from __future__ import annotations

import asyncio
from typing import Any, Final

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

SIAR_DOMAIN: Final = "siar"
SIAR_READINGS: Final = "get_readings"
SIAR_REPO: Final = "https://github.com/manu8613/siar-ha"


@callback
def station_entity(hass: HomeAssistant, value: Any) -> str | None:
    """Weather entity of the chosen station.

    ``value`` is that entity id, or the station code saved up to version 2.22,
    which is looked up among the entities of the SiAR integration.
    """
    text = str(value or "").strip()
    if not text or "." in text:
        return text or None
    suffix = f"_{text.upper()}_weather"
    for item in er.async_get(hass).entities.values():
        if item.platform == SIAR_DOMAIN and item.domain == "weather" and item.unique_id.endswith(suffix):
            return item.entity_id
    return None


@callback
def station_code(hass: HomeAssistant, value: Any) -> str:
    """Code of the chosen station, to show it."""
    entity_id = station_entity(hass, value)
    item = er.async_get(hass).async_get(entity_id) if entity_id else None
    if item is not None and item.platform == SIAR_DOMAIN:
        return item.unique_id.removesuffix("_weather").rsplit("_", 1)[-1]
    text = str(value or "").strip()
    return text if "." in text else text.upper()


async def async_read(hass: HomeAssistant, value: Any) -> dict[str, Any]:
    """Station and half hours held by the SiAR integration; ``RuntimeError`` says why not."""
    if not hass.services.has_service(SIAR_DOMAIN, SIAR_READINGS):
        raise RuntimeError("falta la integración SiAR 0.2.0 o posterior")
    entity_id = station_entity(hass, value)
    if entity_id is None:
        raise RuntimeError(f"la estación {str(value).upper()} no está añadida en la integración SiAR")
    state = hass.states.get(entity_id)
    if state is None or state.state == "unavailable":
        raise RuntimeError(f"la estación no está disponible en la integración SiAR ({entity_id})")
    async with asyncio.timeout(30):
        response = await hass.services.async_call(
            SIAR_DOMAIN, SIAR_READINGS, {"entity_id": entity_id}, blocking=True, return_response=True
        )
    data = (response or {}).get(entity_id)
    if not isinstance(data, dict):
        raise RuntimeError(f"la integración SiAR no da datos de {entity_id}")  # noqa: TRY004
    return data
