#!/bin/sh
# Aufruf: rendern.sh <entwurf> <größe> <zieldatei.png>
cd "$(dirname "$0")" || exit 1
U="file:///$(cygpath -m "$PWD" | sed 's/ /%20/g')/icon.html?v=$1"
T=$(mktemp -d)
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --allow-file-access-from-files --user-data-dir="$(cygpath -w "$T")" --hide-scrollbars --default-background-color=00000000 --window-size=512,512 --force-device-scale-factor="$(awk "BEGIN{print $2/512}")" --virtual-time-budget=3000 --screenshot="$(cygpath -wa "$3")" "$U" 2>/dev/null
