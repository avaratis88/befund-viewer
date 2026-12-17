# Befund-Viewer

Leere Seite zum Anzeigen von Arztbefunden. Die Seite enthält **keine** Gesundheitsdaten.
Die Inhalte stehen nur in einer privaten Datei `Meine-Befunde-Daten.json`, die man in der Seite lädt
(Datei wählen oder Text einfügen). Sie bleibt im Browser des Geräts (localStorage) und wird nirgends hochgeladen.

**Diese JSON-Datei niemals in dieses Repo legen.**

## Werkzeuge (`werkzeuge/`)
Erzeugen aus der privaten JSON-Datei die Handy-Datei, die PDF und diese Viewer-Seite.
Die JSON liegt im Ordner `BEFUNDE_DIR` (Umgebungsvariable), sonst neben den Skripten.

```
node werkzeuge/build.js        # Meine-Befunde.html, artifact/index.html, Meine-Befunde-Daten.txt
node werkzeuge/build-pdf.js    # Meine-Befunde.pdf (braucht google-chrome)
node werkzeuge/build-viewer.js # viewer/index.html + manifest
```
