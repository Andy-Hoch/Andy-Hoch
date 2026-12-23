# Inhalte pflegen

Lokal starten: `npm install`, dann `npm run dev` und <http://localhost:4321> öffnen. Prüfen und bauen: `npm run build`.

| Was | Wo |
| --- | --- |
| Neuer Button | Datei in `src/content/pins/` kopieren und anpassen. Bis zu fünf stehen im Bild, alle im Menü. |
| Neues Projekt | Datei in `src/content/projects/en/` und `de/`, Bild in `src/assets/projects/`. `featured: true` gibt ihm ein Kapitel auf der Startseite. |
| Neuer Artikel | Datei in `src/content/blog/`. Mit `draft: true` nur lokal sichtbar. |
| Texte der Startseite | `src/i18n.ts` |
| Anderes Hintergrundbild | `src/assets/scene.jpg` ersetzen (mindestens 2400 px breit). Danach die Positionen in `src/content/pins/` (Prozent des Bildes) und `src/scene.ts` (Ausschnitt, Weg der Wanderer) anpassen. `src/assets/scene-water.png` markiert das Wasser in Weiß; ohne die Datei gibt es keine Wellen. |
| Neues Kapitel auf der Startseite | In `src/components/Home.astro` einen Block `<div class="stop" id="name">` kopieren. Ein Button mit `target: "#name"` blendet es ein. |
| Neues Icon | `src/icons.ts` |

Alles in `public/` wird unverändert ausgeliefert, auch die älteren Seiten.
