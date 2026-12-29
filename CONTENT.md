# Inhalte pflegen

Lokal starten: `npm install`, dann `npm run dev` und <http://localhost:4321> öffnen. Prüfen und bauen: `npm run build`.

| Was | Wo |
| --- | --- |
| Neuer Button | Datei in `src/content/pins/` kopieren und anpassen. Bis zu fünf stehen im Bild, alle im Menü. |
| Neues Projekt | Datei in `src/content/projects/en/` und `de/`, Bild in `src/assets/projects/`. `featured: true` zeigt es auf der Startseite im Kapitel „Projekte“, durch das man waagerecht blättert. `notice: Eingestellt seit 2024` setzt ein kleines Hinweis-Label neben die Zeile über dem Titel. |
| Neuer Artikel | Datei in `src/content/blog/`. Mit `draft: true` nur lokal sichtbar. `categories: [analytics, web-development]` ordnet ihn beliebig vielen Kategorien zu. |
| Neue Blog-Kategorie | Zeile in `src/categories.ts`, Name auf Deutsch und Englisch. Der Filter im Blog zeigt sie, sobald ein Artikel sie nutzt und es mindestens zwei benutzte Kategorien gibt. Danach `npm run dev` neu starten. |
| Texte der Startseite | `src/i18n.ts` |
| Anderes Hintergrundbild | `src/assets/scene.jpg` ersetzen (mindestens 2400 px breit). Danach die Positionen in `src/content/pins/` (Prozent des Bildes) und `src/scene.ts` (Ausschnitt, Weg der Wanderer, Himmel für die Vögel) anpassen. `src/assets/scene-water.png` markiert das Wasser in Weiß; ohne die Datei gibt es keine Wellen. |
| Neues Kapitel auf der Startseite | In `src/components/Home.astro` einen Block `<div class="stop" id="name">` kopieren. Ein Button mit `target: "#name"` blendet es ein. |
| Geräusche der Startseite | `levels` am Anfang von `src/scripts/soundscape.ts` regelt jedes Geräusch einzeln, `0` lässt es weg. Die Gesamtlautstärke ist `VOLUME` in `src/scripts/sound.ts`. |
| Neues Icon | `src/icons.ts` |

Deutsch ist die Standardsprache und liegt unter `/`, Englisch unter `/en/`. Ist der Browser auf Englisch gestellt, öffnet sich automatisch die englische Seite, außer jemand hat die Sprache oben rechts selbst gewählt. Artikel erscheinen nur in der Sprache, in der sie geschrieben sind.

Alles in `public/` wird unverändert ausgeliefert, auch die älteren Seiten.
