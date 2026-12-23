---
title: Beispielartikel
description: So sieht ein Artikel aus. Kopiere diese Datei als Vorlage für deinen ersten Beitrag.
date: 2026-12-22
lang: de
categories: [tag-management, web-development]
draft: true
---

Dieser Artikel ist ein Entwurf und erscheint nur mit `npm run dev`. Zum Veröffentlichen entfernst du die Zeile `draft: true`.

## Was geht

Normales Markdown: **fett**, *kursiv*, [Links](https://andy-hoch.me) und Listen.

- Der Dateiname wird zur Adresse: `beispielartikel.md` liegt unter `/blog/beispielartikel/`.
- `categories` nimmt beliebig viele Kategorien aus `src/categories.ts`, oder du lässt die Zeile weg.
- Die Startseite zeigt automatisch die drei neuesten Artikel.

> Zitate sehen so aus.

```js
dataLayer.push({ event: 'hello_world' });
```
