"""Gemeinsame Basis für alle Entitäten von Dingo Wetterläufer."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity

from . import async_set_option, get_options
from .const import DOMAIN, SIGNAL_UPDATE, VERSION


class LaeuferEntity(Entity):
    """Eine Einstellung als Entität, gespeichert in den Optionen des Eintrags."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, entry: ConfigEntry, key: str) -> None:
        self._entry = entry
        self._key = key
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_translation_key = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Dingo Wetterläufer",
            manufacturer="Dingosworld",
            model="Kopfleisten-Läufer",
            sw_version=VERSION,
            entry_type=DeviceEntryType.SERVICE,
        )

    @property
    def _wert(self) -> Any:
        return get_options(self._entry)[self._key]

    def _setzen(self, wert: Any) -> None:
        async_set_option(self.hass, self._entry, self._key, wert)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(
            async_dispatcher_connect(self.hass, SIGNAL_UPDATE, self.async_write_ha_state)
        )
