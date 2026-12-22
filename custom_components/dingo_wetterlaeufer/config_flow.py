"""Einrichtung und Einstellungen für Dingo Wetterläufer."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)

from .const import (
    CONF_AKTIV,
    CONF_EFFEKTE,
    CONF_LAGE,
    CONF_PAUSE_MAX,
    CONF_PAUSE_MIN,
    CONF_TEMPERATUR,
    CONF_TEMPO,
    CONF_WETTER,
    DOMAIN,
    LAGEN,
    PAUSE_MAX_WERT,
    PAUSE_MIN_WERT,
    TEMPO_MAX,
    TEMPO_MIN,
    TEMPO_STEP,
    default_options,
)

SCHEMA = vol.Schema(
    {
        vol.Required(CONF_WETTER): EntitySelector(EntitySelectorConfig(domain="weather")),
        vol.Optional(CONF_TEMPERATUR): EntitySelector(
            EntitySelectorConfig(domain="sensor", device_class="temperature")
        ),
        vol.Required(CONF_LAGE): SelectSelector(
            SelectSelectorConfig(
                options=LAGEN, translation_key=CONF_LAGE, mode=SelectSelectorMode.DROPDOWN
            )
        ),
        vol.Required(CONF_TEMPO): NumberSelector(
            NumberSelectorConfig(
                min=TEMPO_MIN,
                max=TEMPO_MAX,
                step=TEMPO_STEP,
                unit_of_measurement="px/s",
                mode=NumberSelectorMode.SLIDER,
            )
        ),
        vol.Required(CONF_PAUSE_MIN): NumberSelector(
            NumberSelectorConfig(
                min=PAUSE_MIN_WERT,
                max=PAUSE_MAX_WERT,
                step=1,
                unit_of_measurement="min",
                mode=NumberSelectorMode.BOX,
            )
        ),
        vol.Required(CONF_PAUSE_MAX): NumberSelector(
            NumberSelectorConfig(
                min=PAUSE_MIN_WERT,
                max=PAUSE_MAX_WERT,
                step=1,
                unit_of_measurement="min",
                mode=NumberSelectorMode.BOX,
            )
        ),
        vol.Required(CONF_EFFEKTE): BooleanSelector(),
        vol.Required(CONF_AKTIV): BooleanSelector(),
    }
)


def _pruefen(user_input: dict[str, Any]) -> tuple[dict[str, Any], dict[str, str]]:
    """Werte in feste Typen bringen und auf Widersprüche prüfen."""
    daten = {
        CONF_WETTER: user_input[CONF_WETTER],
        CONF_TEMPERATUR: user_input.get(CONF_TEMPERATUR),
        CONF_LAGE: user_input[CONF_LAGE],
        CONF_TEMPO: int(user_input[CONF_TEMPO]),
        CONF_PAUSE_MIN: int(user_input[CONF_PAUSE_MIN]),
        CONF_PAUSE_MAX: int(user_input[CONF_PAUSE_MAX]),
        CONF_EFFEKTE: bool(user_input[CONF_EFFEKTE]),
        CONF_AKTIV: bool(user_input[CONF_AKTIV]),
    }
    fehler: dict[str, str] = {}
    if daten[CONF_PAUSE_MIN] > daten[CONF_PAUSE_MAX]:
        fehler[CONF_PAUSE_MAX] = "pause_reihenfolge"
    return daten, fehler


class DingoWetterlaeuferConfigFlow(ConfigFlow, domain=DOMAIN):
    """Erste Einrichtung."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        fehler: dict[str, str] = {}
        if user_input is not None:
            daten, fehler = _pruefen(user_input)
            if not fehler:
                return self.async_create_entry(
                    title="Dingo Wetterläufer", data={}, options=daten
                )
        werte = user_input
        if werte is None:
            wetter = sorted(self.hass.states.async_entity_ids("weather"))
            werte = {**default_options(), CONF_WETTER: wetter[0] if wetter else None}
        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(
                SCHEMA, werte
            ),
            errors=fehler,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return DingoWetterlaeuferOptionsFlow()


class DingoWetterlaeuferOptionsFlow(OptionsFlow):
    """Einstellungen später ändern (Zahnrad bzw. 'Konfigurieren')."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        fehler: dict[str, str] = {}
        if user_input is not None:
            daten, fehler = _pruefen(user_input)
            if not fehler:
                return self.async_create_entry(data=daten)
        werte = user_input or {**default_options(), **self.config_entry.options}
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(SCHEMA, werte),
            errors=fehler,
        )
