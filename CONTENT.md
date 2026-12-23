# Inhalte pflegen

Lokal starten: `npm install`, dann `npm run dev` und <http://localhost:4321> öffnen. Prüfen und bauen: `npm run build`.

| Was | Wo |
| --- | --- |
| Neuer Button | Datei in `src/content/pins/` kopieren und anpassen. Bis zu fünf stehen im Bild, alle im Menü. |
| Neues Projekt | Datei in `src/content/projects/en/` und `de/`, Bild in `src/assets/projects/`. `featured: true` gibt ihm ein Kapitel auf der Startseite. |
| Neuer Artikel | Datei in `src/content/blog/`. Mit `draft: true` nur lokal sichtbar. |
| Texte der Startseite | `src/i18n.ts` |
| Eigenes Hintergrundbild | Als `src/assets/scene.jpg` speichern (mindestens 2400 px breit), danach die Positionen in `src/content/pins/` anpassen. |
| Neues Kapitel auf der Startseite | In `src/components/Home.astro` einen Block `<div class="stop" id="name">` kopieren. Ein Button mit `target: "#name"` blendet es ein. |
| Neues Icon | `src/icons.ts` |

Alles in `public/` wird unverändert ausgeliefert, auch die älteren Seiten.
