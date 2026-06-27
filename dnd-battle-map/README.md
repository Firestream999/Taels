# DnD Battle Map - Token Manager

Eine interaktive Web-App für Dungeons & Dragons, um Battlemaps hochzuladen und Tokens (Spieler- und NPC-Icons) zu platzieren und zu bewegen. Die App unterstützt:

- **Battlemap-Upload** (PNG/JPG)
- **Token-Upload** (PNG/JPG)
- **Drag & Drop** für Tokens mit Snap-to-Grid
- **Abstandsmessung in Fuß (ft)** zwischen Tokens
- **5ft-Grid** (anpassbare Größe)
- **Zoom & Pan** für die Karte
- **Lokale Speicherung** (Daten bleiben erhalten)

---

## 🚀 Schnellstart

1. **Öffne die App**:
   - Öffne die Datei `index.html` in einem modernen Browser (Chrome, Firefox, Edge).
   - Alternativ: Starte einen lokalen Webserver (z. B. mit `python -m http.server` im Ordner `dnd-battle-map`).

2. **Battlemap hochladen**:
   - Klicke auf "Battlemap auswählen" und wähle ein Bild deiner DnD-Karte aus.

3. **Tokens hochladen**:
   - Klicke auf "Token auswählen" und lade Bilder für Spieler oder NPCs hoch.

4. **Tokens platzieren**:
   - Klicke auf ein Token in der Palette, um es auszuwählen.
   - Klicke dann auf die Karte, um es zu platzieren (es snappt automatisch zum Grid).

5. **Tokens bewegen**:
   - Ziehe Tokens mit der Maus, um sie zu verschieben (snappt zum Grid).

6. **Abstände messen**:
   - Der Abstand zwischen den letzten beiden Tokens wird automatisch in Fuß angezeigt.

---

## 🎮 Funktionen

### Battlemap
- **Hochladen**: Jedes Bildformat (PNG/JPG) wird unterstützt.
- **Zoom**: Nutze das Mausrad, um rein- oder rauszuzoomen.
- **Pan**: Halte die linke Maustaste gedrückt und bewege die Maus, um die Karte zu verschieben.

### Tokens
- **Hochladen**: Beliebige Bilder können als Tokens verwendet werden.
- **Platzieren**: Klicke auf ein Token in der Palette und dann auf die Karte.
- **Bewegen**: Ziehe Tokens mit der Maus (snappt zum Grid).
- **Löschen**: Aktuell nur durch "Alles löschen" (wird in zukünftigen Versionen verbessert).

### Grid
- **Größe anpassen**: Ändere die Grid-Größe in Fuß (Standard: 5ft).
- **An/Aus**: Toggle den Grid-Button, um das Grid ein- oder auszublenden.

### Abstandsmessung
- Der Abstand zwischen den letzten beiden platzierten/bewegten Tokens wird automatisch in Fuß berechnet und angezeigt.

---

## 📁 Dateistruktur

```
dnd-battle-map/
├── index.html      # Hauptseite
├── style.css       # Styling
├── script.js       # Logik
├── assets/         # (Optional) Beispiel-Tokens
└── README.md       # Diese Datei
```

---

## 🔧 Technische Details

### Grid-System
- Die Grid-Größe wird in **Fuß (ft)** angegeben.
- Standardmäßig entspricht **1 Grid-Zelle = 5ft**.
- Die App nimmt an, dass **1 Pixel = 1 Fuß** ist. Falls deine Battlemap einen anderen Maßstab hat, passe die Grid-Größe entsprechend an.

### Speicherung
- Alle Daten (Battlemap, Tokens, Einstellungen) werden im **LocalStorage** des Browsers gespeichert.
- Die Daten bleiben erhalten, bis du den Browser-Cache löschst oder "Alles löschen" klickst.

### Export/Import (Optional)
Die App unterstützt das Exportieren und Importieren von Karten als JSON-Datei. 
Falls du diese Funktion nutzen möchtest, kannst du die Funktionen `exportMap()` und `importMap()` in der Konsole aufrufen oder in die UI integrieren.

---

## 🎨 Anpassungen

### Grid-Farbe
Ändere die Grid-Farbe in `script.js`:
```javascript
ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; // Weiß, 30% Transparenz
```

### Token-Größe
Die Standard-Token-Größe beträgt **40 Pixel**. Du kannst dies in `script.js` anpassen:
```javascript
const token = {
    // ...
    size: 40 // Ändere diese Zahl
};
```

### Hintergrundfarbe
Ändere die Hintergrundfarbe in `style.css`:
```css
body {
    background-color: #1a1a1a; /* Dunkelgrau */
}
```

---

## 🐛 Bekannte Einschränkungen

1. **Multiplayer**: Die App unterstützt derzeit nur **lokalen Multiplayer** (1 Bildschirm, mehrere Spieler). Für echten Multiplayer wäre eine Backend-Lösung (z. B. WebSockets) nötig.
2. **Token-Löschen**: Einzelne Tokens können nicht gelöscht werden (nur "Alles löschen").
3. **Maßstab**: Die App nimmt an, dass 1 Pixel = 1 Fuß ist. Falls deine Battlemap einen anderen Maßstab hat, musst du die Grid-Größe manuell anpassen.
4. **Mobile Unterstützung**: Die App ist primär für Desktop-Browser optimiert.

---

## 🔮 Zukünftige Verbesserungen

- [ ] Einzelne Tokens löschen
- [ ] Tokens drehen
- [ ] Verschiedene Token-Formen (nicht nur Kreise)
- [ ] Nebel des Krieges (Fog of War)
- [ ] Echter Multiplayer (WebSockets)
- [ ] Vordefinierte Token-Bibliothek
- [ ] Maßstabsanpassung für Battlemaps

---

## 📜 Lizenz

Diese App ist **kostenlos** und kann für private Zwecke genutzt werden. Für kommerzielle Nutzung bitte den Autor kontaktieren.

---

## 🙏 Danke

Viel Spaß mit deiner DnD-Session! 🎲⚔️🐉
