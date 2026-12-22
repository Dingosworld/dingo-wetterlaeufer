<img src="https://raw.githubusercontent.com/Dingosworld/dingo-wetterlaeufer/main/custom_components/dingo_wetterlaeufer/brand/icon@2x.png" width="120" align="right" alt="Dingo Wetterläufer">

# Dingo Wetterläufer

**Ein Männchen läuft durch die Kopfleiste von Home Assistant und zeigt dir, wie das Wetter gerade ist.**

Scheint die Sonne, kommt es in Badehose mit Sonnenschirm. Regnet es, springt es in Gummistiefeln durch Pfützen. Bei Frost flüchtet es vor einem Eisbären, und nachts schlafwandelt es im Schlafanzug vorbei.

*[English version below](#english)*

![Vorschau: das Männchen bei allen 10 Wetterlagen, dazu in der Kopfleiste am PC und in der Companion-App](https://raw.githubusercontent.com/Dingosworld/dingo-wetterlaeufer/main/docs/vorschau.png)

**Inhalt:** [Was ist das?](#was-ist-das) · [In Bewegung](#so-sieht-es-in-bewegung-aus) · [Wann kommt was?](#wann-kommt-was) · [Installation](#installation) · [Einstellungen](#einstellungen) · [Häufige Fragen](#häufige-fragen) · [Für Fortgeschrittene](#für-fortgeschrittene)

## Was ist das?

Eine kleine Spaß-Erweiterung für Home Assistant. Alle paar Minuten läuft das Männchen einmal oben durchs Bild und verschwindet wieder. Was es anhat und was es tut, richtet sich nach dem echten Wetter bei dir.

- **Auf jedem Dashboard**, im Browser und in der Companion-App, für alle Benutzer
- **10 Wetterlagen mit je 8 Auftritten**, zusammen 80, damit es nicht langweilig wird
- **Stört nicht:** Klicks gehen durch das Männchen hindurch
- **Kein Basteln:** installieren, Wetter auswählen, fertig. Du musst keine Karte und keine Ressource anlegen
- **Bleibt bei dir:** Alle Figuren sind in der Erweiterung enthalten, es werden keine Bilder aus dem Internet geladen

## So sieht es in Bewegung aus

![Zehn bewegte Beispiele, eines für jede Wetterlage](https://raw.githubusercontent.com/Dingosworld/dingo-wetterlaeufer/main/docs/animation.svg)

## Wann kommt was?

Laufen, Winken und Umschauen gibt es bei jedem Wetter. Dazu kommen je fünf eigene Auftritte:

| Wetterlage | Wann | Eigene Auftritte |
|---|---|---|
| ☀️ **Heiß** | ab 25 °C | Wasserball, Sonnenschirm, Eis essen, Schwimmreifen, Sandburg |
| 🌤️ **Mild** | 10 bis 25 °C | Seifenblasen, Fußball, Blume gießen, Hüpfen, Skateboard |
| 🧣 **Kalt und trocken** | 0 bis 10 °C | Heißer Tee, Hände reiben, Laub kicken, Joggen, Vogel füttern |
| 🧊 **Eiskalt** | unter 0 °C | Iglu bauen, Eisbär, im Eisblock eingefroren, Pinguin, Eisangeln |
| 🌧️ **Regen** | Regen, Hagel | Regenschirm, Pfütze, Papierboot, trocken schütteln, Frosch |
| ⛈️ **Gewitter** | Gewitter | Schirm klappt um, Blitz-Schreck, Wegrennen, Ducken, Wolke verfolgt ihn |
| ❄️ **Schnee** | Schnee, Schneeregen | Schlitten, Schneemann, Schneeball, Ausrutschen, Ski |
| 💨 **Wind** | windig oder ab 39 km/h | Drachen, Hut fliegt weg, gegen den Wind, weggepustet, Windrad |
| 🌫️ **Nebel** | Nebel | Taschenlampe, Detektiv mit Lupe, vorsichtig tasten, gegen die Laterne, Gespenst |
| 🌙 **Nacht** | nach Sonnenuntergang | Laterne, Gähnen, Teddy, Schlafwandeln, Sterne gucken |

**Wenn mehreres zutrifft:** Nachts kommt immer der Nacht-Auftritt. Tagsüber zählt zuerst das Wetter (Regen, Schnee, Gewitter, Wind, Nebel) und danach die Temperatur.

<details>
<summary><b>Alle 80 Auftritte als Bild ansehen</b></summary>

![Übersicht aller 80 Auftritte, nach Wetterlage sortiert](https://raw.githubusercontent.com/Dingosworld/dingo-wetterlaeufer/main/docs/auftritte.png)

</details>

## Installation

Du brauchst Home Assistant ab Version 2025.1, [HACS](https://hacs.xyz) und eine Wetter-Integration, die eine Wetter-Entität (`weather.…`) anlegt, zum Beispiel Met.no oder den Deutschen Wetterdienst.

1. In HACS oben rechts auf die drei Punkte tippen und **Benutzerdefinierte Repositories** öffnen.
2. `https://github.com/Dingosworld/dingo-wetterlaeufer` eintragen, Typ **Integration**, hinzufügen.
3. „Dingo Wetterläufer“ suchen und herunterladen.
4. Home Assistant neu starten.
5. **Einstellungen → Geräte & Dienste → Integration hinzufügen** und „Dingo Wetterläufer“ auswählen.
6. Deine Wetter-Entität auswählen und bestätigen.
7. Die Seite im Browser mit Strg+F5 neu laden. In der Companion-App die App einmal ganz schließen und neu öffnen.

**Gleich ausprobieren:** Öffne das Gerät „Dingo Wetterläufer“ und drücke **Jetzt loslaufen**. Das Männchen läuft sofort auf allen offenen Bildschirmen los.

<details>
<summary>Ohne HACS installieren</summary>

Den Ordner `custom_components/dingo_wetterlaeufer` nach `/config/custom_components/` kopieren, Home Assistant neu starten und bei Schritt 5 weitermachen.

</details>

## Einstellungen

Unter **Einstellungen → Geräte & Dienste → Dingo Wetterläufer → Konfigurieren**. Änderungen wirken sofort, ohne Neustart.

| Einstellung | Bedeutung | Voreinstellung |
|---|---|---|
| **Wetter** | Wetter-Entität, nach der sich das Männchen anzieht | erste gefundene |
| **Außentemperatur** | eigener Temperatursensor, zum Beispiel im Garten. Ohne Auswahl zählt die Temperatur der Wetter-Entität | leer |
| **Wetterlage** | „Automatisch“ folgt dem echten Wetter. Alles andere ist fest eingestellt, gut zum Ausprobieren | Automatisch |
| **Tempo** | Bildpunkte pro Sekunde, 30 bis 400 | 80 |
| **Pause mindestens / höchstens** | wie oft das Männchen kommt. Dazwischen wird zufällig gewählt | 5 bis 15 Minuten |
| **Wettereffekte** | Regentropfen, Schneeflocken, Windstriche und Sterne rund um das Männchen | an |
| **Eingeschaltet** | der Hauptschalter | an |

Alles außer Wetter und Außentemperatur gibt es am Gerät auch als eigene Entität. So kannst du es auf ein Dashboard legen oder per Automation steuern.

## Häufige Fragen

**Es läuft niemand.** Lade die Seite mit Strg+F5 neu oder schließe die App einmal ganz. Prüfe dann, ob „Eingeschaltet“ an ist, und drücke „Jetzt loslaufen“.

**Das Männchen passt nicht zum Wetter draußen.** Es richtet sich nach deiner Wetter-Entität. Schau nach, was sie gerade meldet. Steht „Wetterlage“ auf „Automatisch“?

**Mir ist es zu unruhig.** Schalte die Wettereffekte aus, verringere das Tempo oder verlängere die Pausen. Gewitterwolke, Nebel und Eis bleiben sichtbar, weil man das Wetter sonst nicht erkennt.

**Verträgt es sich mit dem [Dingo Weihnachtsläufer](https://github.com/Dingosworld/dingo-weihnachtslaeufer)?** Ja. Läuft gerade eine Weihnachtsfigur, wartet das Männchen. Umgekehrt können sich die beiden gelegentlich begegnen.

## Für Fortgeschrittene

In der Browser-Konsole (F12) lässt sich jeder Auftritt direkt starten:

```js
dingoWetterlaeufer.lauf("regen")                 // zufälliger Regen-Auftritt
dingoWetterlaeufer.lauf("eiskalt", "eisbaer")    // ein bestimmter Auftritt
dingoWetterlaeufer.wetterlage()                  // welche Wetterlage gilt gerade?
dingoWetterlaeufer.aktionen                      // Liste aller Auftritte
```

Zum Durchklicken ohne Home Assistant: das Projekt herunterladen und `docs/vorschau.html` im Browser öffnen.

Alle Figuren stecken in einer einzigen JavaScript-Datei als SVG-Baukasten. Nach Änderungen bauen `docs/vorschau-bauen.sh` und `docs/bilder-bauen.sh` Vorschauseite und Bilder neu.

Fehler gefunden oder eine Idee für einen neuen Auftritt? Schreib gern ein [Issue](https://github.com/Dingosworld/dingo-wetterlaeufer/issues).

---

## English

**A little character walks through the Home Assistant top bar and shows you what the weather is like.**

Swim trunks and a parasol in the sun, rubber boots and puddles in the rain, a polar bear chase in freezing cold, sleepwalking in pyjamas at night. It works on every dashboard, in the browser and in the Companion app, for all users. Clicks pass right through it, and no images are loaded from the internet.

**10 weather situations with 8 appearances each:** hot (25 °C and above), mild, cold (0 to 10 °C), freezing (below 0 °C), rain, thunderstorm, snow, wind, fog and night. At night the night scenes always win. During the day the weather condition comes first, then the temperature.

**Installation**

1. In HACS open the three-dot menu → **Custom repositories**.
2. Add `https://github.com/Dingosworld/dingo-wetterlaeufer` as type **Integration**.
3. Search for "Dingo Wetterläufer" and download it.
4. Restart Home Assistant.
5. **Settings → Devices & services → Add integration → Dingo Wetterläufer**, then pick your weather entity.
6. Reload the page with Ctrl+F5, or close and reopen the Companion app.

Press **Run now** on the device page to try it right away. Speed, pauses, weather effects, an optional outdoor temperature sensor and a fixed weather situation can be set under **Configure**. The settings are available in English and German.

Requires Home Assistant 2025.1 or newer and any integration that provides a `weather` entity.

## Lizenz

[MIT](LICENSE)
