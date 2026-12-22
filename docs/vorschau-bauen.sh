#!/bin/sh
# Setzt die echte JS-Datei der Integration in die Vorschauseite ein. Nach jeder Änderung am JS ausführen.
cd "$(dirname "$0")" || exit 1
js=../custom_components/dingo_wetterlaeufer/frontend/dingo-wetterlaeufer.js
sed -e "/^\/\*JS\*\/\$/{
r $js
d
}" vorschau.vorlage.html > vorschau.html
