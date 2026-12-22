"""Tempo und Pausen als Zahlen-Regler."""

from __future__ import annotations

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    CONF_PAUSE_MAX,
    CONF_PAUSE_MIN,
    CONF_TEMPO,
    PAUSE_MAX_WERT,
    PAUSE_MIN_WERT,
    TEMPO_MAX,
    TEMPO_MIN,
    TEMPO_STEP,
)
from .entity import LaeuferEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    async_add_entities(
        [
            LaeuferNumber(entry, CONF_TEMPO, TEMPO_MIN, TEMPO_MAX, TEMPO_STEP, "px/s", NumberMode.SLIDER),
            LaeuferNumber(entry, CONF_PAUSE_MIN, PAUSE_MIN_WERT, PAUSE_MAX_WERT, 1, UnitOfTime.MINUTES, NumberMode.BOX),
            LaeuferNumber(entry, CONF_PAUSE_MAX, PAUSE_MIN_WERT, PAUSE_MAX_WERT, 1, UnitOfTime.MINUTES, NumberMode.BOX),
        ]
    )


class LaeuferNumber(LaeuferEntity, NumberEntity):
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(
        self,
        entry: ConfigEntry,
        key: str,
        minimum: float,
        maximum: float,
        step: float,
        unit: str,
        mode: NumberMode,
    ) -> None:
        super().__init__(entry, key)
        self._attr_native_min_value = minimum
        self._attr_native_max_value = maximum
        self._attr_native_step = step
        self._attr_native_unit_of_measurement = unit
        self._attr_mode = mode

    @property
    def native_value(self) -> float:
        return self._wert

    async def async_set_native_value(self, value: float) -> None:
        self._setzen(int(value))
