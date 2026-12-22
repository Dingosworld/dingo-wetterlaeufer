"""Konstanten für Dingo Wetterläufer."""

from __future__ import annotations

DOMAIN = "dingo_wetterlaeufer"
VERSION = "1.0.0"

SIGNAL_UPDATE = f"{DOMAIN}_update"

FRONTEND_FILE = "dingo-wetterlaeufer.js"
FRONTEND_URL = f"/{DOMAIN}/{FRONTEND_FILE}"

CONF_WETTER = "wetter"
CONF_TEMPERATUR = "temperatur"
CONF_LAGE = "lage"
CONF_TEMPO = "tempo"
CONF_PAUSE_MIN = "pause_min"
CONF_PAUSE_MAX = "pause_max"
CONF_EFFEKTE = "effekte"
CONF_AKTIV = "aktiv"

LAGE_AUTOMATISCH = "automatisch"
# Die Namen müssen zu OUTFIT und EIGENE in der JS-Datei passen.
LAGEN = [
    LAGE_AUTOMATISCH,
    "heiss",
    "mild",
    "kalt",
    "eiskalt",
    "regen",
    "gewitter",
    "schnee",
    "wind",
    "nebel",
    "nacht",
]

TEMPO_MIN = 30
TEMPO_MAX = 400
TEMPO_STEP = 10

PAUSE_MIN_WERT = 1
PAUSE_MAX_WERT = 240


def default_options() -> dict:
    """Standardwerte."""
    return {
        CONF_WETTER: None,
        CONF_TEMPERATUR: None,
        CONF_LAGE: LAGE_AUTOMATISCH,
        CONF_TEMPO: 80,
        CONF_PAUSE_MIN: 5,
        CONF_PAUSE_MAX: 15,
        CONF_EFFEKTE: True,
        CONF_AKTIV: True,
    }
