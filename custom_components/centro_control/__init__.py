"""Centro de Control: a futuristic control room for your home in Home Assistant.

Created by manu8613 — https://github.com/manu8613/centro-control
"""

from __future__ import annotations

import logging

from homeassistant.components import persistent_notification
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
import homeassistant.helpers.config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.typing import ConfigType

from .const import AUTHOR, CONF_CREATE_DASHBOARD, CONF_SIAR_STATION, DOMAIN, NAME, REMOVED_KEYS, REPO_URL, VERSION
from .dashboard import async_remove_dashboard, async_setup_dashboard, remove_panel_file
from .manager import CentroConfigEntry, CentroManager
from .services import async_setup_services
from .siar_source import SIAR_REPO

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [
    Platform.SENSOR,
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.BUTTON,
    Platform.SWITCH,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    async_setup_services(hass)
    if hass.http is not None:
        from .api import async_register_api

        async_register_api(hass)
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: CentroConfigEntry) -> bool:
    """2.23: no SiAR requests of its own, so the saved SiAR credentials are deleted."""
    if entry.version == 1 and entry.minor_version < 2:
        data = {k: v for k, v in entry.data.items() if k not in REMOVED_KEYS}
        options = {k: v for k, v in entry.options.items() if k not in REMOVED_KEYS}
        removed = len(data) < len(entry.data) or len(options) < len(entry.options)
        hass.config_entries.async_update_entry(entry, data=data, options=options, minor_version=2)
        if removed or options.get(CONF_SIAR_STATION):
            persistent_notification.async_create(
                hass,
                f"Centro de Control ya no consulta SiAR por su cuenta y ha borrado el usuario, la contraseña y la clave que tenía guardados. "
                f"Para el rendimiento medido instala la [integración SiAR]({SIAR_REPO}) (0.2.0 o posterior), añade en ella tu estación "
                "y comprueba que está elegida en **Configurar → Solar**.",
                title=entry.title,
                notification_id=f"{DOMAIN}_siar",
            )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: CentroConfigEntry) -> bool:
    manager = CentroManager(hass, entry)
    await manager.async_load()
    entry.runtime_data = manager
    dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name=entry.title,
        manufacturer=AUTHOR,
        model=NAME,
        sw_version=VERSION,
        entry_type=dr.DeviceEntryType.SERVICE,
        configuration_url=REPO_URL,
    )
    manager.async_start()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_reload))

    async def _first_import(_hass: HomeAssistant) -> None:
        # The first time, fill the history with what Home Assistant already recorded.
        if manager.imported:
            return
        try:
            added = await manager.async_import_history()
        except Exception:  # noqa: BLE001 - the history is a bonus, never block setup
            _LOGGER.exception("No se pudo importar el histórico de Home Assistant")
            return
        if added:
            persistent_notification.async_create(
                hass,
                f"He rellenado el histórico con **{added}** días que Home Assistant ya tenía guardados. "
                "El coste de esos días es una estimación con el precio medio.",
                title=entry.title,
                notification_id=f"{DOMAIN}_importar",
            )

    entry.async_on_unload(async_at_started(hass, _first_import))

    if entry.options.get(CONF_CREATE_DASHBOARD, True):
        await async_setup_dashboard(hass, entry)

        async def _rebuild(_hass: HomeAssistant) -> None:
            # Lights, thermometers... of other integrations exist once Home Assistant has started.
            await async_setup_dashboard(hass, entry, force=True)

        entry.async_on_unload(async_at_started(hass, _rebuild))
    return True


async def _async_reload(hass: HomeAssistant, entry: CentroConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: CentroConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        manager = entry.runtime_data
        manager.async_stop()
        await manager.async_flush()
        async_remove_dashboard(hass, entry)
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: CentroConfigEntry) -> None:
    from homeassistant.helpers.storage import Store

    from .const import STORAGE_VERSION

    await Store(hass, STORAGE_VERSION, f"{DOMAIN}.{entry.entry_id}").async_remove()
    await hass.async_add_executor_job(remove_panel_file, hass, entry.entry_id)
