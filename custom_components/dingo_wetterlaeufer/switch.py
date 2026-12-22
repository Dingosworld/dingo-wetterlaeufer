"""Schalter: Läufer an oder aus, Wettereffekte an oder aus."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import CONF_AKTIV, CONF_EFFEKTE
from .entity import LaeuferEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    effekte = OptionSwitch(entry, CONF_EFFEKTE)
    effekte._attr_entity_category = EntityCategory.CONFIG
    async_add_entities([OptionSwitch(entry, CONF_AKTIV), effekte])


class OptionSwitch(LaeuferEntity, SwitchEntity):
    @property
    def is_on(self) -> bool:
        return bool(self._wert)

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._setzen(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._setzen(False)
