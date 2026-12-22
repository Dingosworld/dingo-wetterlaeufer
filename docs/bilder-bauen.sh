#!/bin/sh
# Baut die Bilder für die README neu (braucht Microsoft Edge). Nach Änderungen an den Figuren ausführen.
cd "$(dirname "$0")" || exit 1
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
U="file:///$(cygpath -m "$PWD" | sed 's/ /%20/g')/bilder.html"
edge() { "$EDGE" --headless --disable-gpu --hide-scrollbars --user-data-dir="$(cygpath -w "$(mktemp -d)")" "$@" 2>/dev/null; }
edge --window-size=1400,1090 --screenshot="$(cygpath -wa vorschau.png)" "$U?b=vorschau" &
edge --window-size=1400,1700 --screenshot="$(cygpath -wa auftritte.png)" "$U?b=auftritte" &
edge --dump-dom "$U?b=animation" | tr -d '\r\n' | sed 's/.*<pre id="svg">SVGANFANG//; s/SVGENDE.*//' | base64 -d > animation.svg &
wait
