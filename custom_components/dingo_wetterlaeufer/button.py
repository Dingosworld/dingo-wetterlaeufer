"""Knopf: Läufer sofort auf allen offenen Bildschirmen loslaufen lassen."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .entity import LaeuferEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    async_add_entities([JetztButton(entry, "jetzt")])


class JetztButton(LaeuferEntity, ButtonEntity):
    async def async_press(self) -> None:
        self.hass.data[DOMAIN].run_now()
