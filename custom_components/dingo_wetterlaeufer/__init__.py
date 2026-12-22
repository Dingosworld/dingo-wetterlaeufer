"""Dingo Wetterläufer: ein Männchen läuft passend zum Wetter gekleidet durch die Kopfleiste."""

from __future__ import annotations

from collections.abc import Callable
from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_PAUSE_MAX,
    CONF_PAUSE_MIN,
    DOMAIN,
    FRONTEND_FILE,
    FRONTEND_URL,
    SIGNAL_UPDATE,
    VERSION,
    default_options,
)

PLATFORMS: list[Platform] = [
    Platform.BUTTON,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SWITCH,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

JS_URL = f"{FRONTEND_URL}?v={VERSION}"


class Hub:
    """Verbindet die Einstellungen mit allen offenen Oberflächen (Browser, App)."""

    def __init__(self) -> None:
        self.config: dict[str, Any] | None = None
        self._listeners: set[Callable[[dict[str, Any]], None]] = set()

    @callback
    def add_listener(self, cb: Callable[[dict[str, Any]], None]) -> Callable[[], None]:
        self._listeners.add(cb)
        return lambda: self._listeners.discard(cb)

    @callback
    def _push(self, payload: dict[str, Any]) -> None:
        for cb in list(self._listeners):
            cb(payload)

    @callback
    def set_config(self, config: dict[str, Any] | None) -> None:
        self.config = config
        self._push({"config": config})

    @callback
    def run_now(self) -> None:
        self._push({"run": True})


def get_options(entry: ConfigEntry) -> dict[str, Any]:
    """Optionen mit Standardwerten auffüllen."""
    return {**default_options(), **entry.options}


@callback
def async_set_option(hass: HomeAssistant, entry: ConfigEntry, key: str, value: Any) -> None:
    """Eine Einstellung ändern und abhängige Werte stimmig halten."""
    opts = get_options(entry)
    opts[key] = value
    if key == CONF_PAUSE_MIN and opts[CONF_PAUSE_MAX] < value:
        opts[CONF_PAUSE_MAX] = value
    if key == CONF_PAUSE_MAX and opts[CONF_PAUSE_MIN] > value:
        opts[CONF_PAUSE_MIN] = value
    hass.config_entries.async_update_entry(entry, options=opts)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Einmalig: Hub, Websocket-Befehl und JS-Datei bereitstellen."""
    hass.data[DOMAIN] = Hub()
    websocket_api.async_register_command(hass, ws_subscribe)
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                FRONTEND_URL,
                str(Path(__file__).parent / "frontend" / FRONTEND_FILE),
                False,
            )
        ]
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    hub: Hub = hass.data[DOMAIN]
    hub.set_config(get_options(entry))
    add_extra_js_url(hass, JS_URL)
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if ok:
        remove_extra_js_url(hass, JS_URL)
        hass.data[DOMAIN].set_config(None)
    return ok


async def _async_options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Neue Einstellungen sofort an alle Oberflächen und Entitäten geben, ohne Neuladen."""
    hass.data[DOMAIN].set_config(get_options(entry))
    async_dispatcher_send(hass, SIGNAL_UPDATE)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Oberfläche abonniert Einstellungen und 'Jetzt loslaufen' (auch für Nicht-Admins)."""
    hub: Hub = hass.data[DOMAIN]

    @callback
    def forward(payload: dict[str, Any]) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    connection.subscriptions[msg["id"]] = hub.add_listener(forward)
    connection.send_result(msg["id"])
    forward({"config": hub.config})
