# سیرت النبی ﷺ — Digital Manuscript Scaffold

This repository is a static, mobile-first website scaffold designed to present the book "Aakhri Nabi ki Pyari Seerat" in a scripture-style layout. It intentionally contains placeholders for the book's content. You must verify copyright/permissions before copying the full text into `data/chapters.json` or the HTML pages.

What I added:
- `index.html`, `seerah.html`, `timeline.html`, `gallery.html` — core pages
- `styles.css` — parchment background, gold accents, responsive layout
- `scripts.js` — loads `data/chapters.json` and `data/timeline.json`, implements search, timeline modal, gallery placeholder, and dark mode (double-click logo)
- `data/chapters.json`, `data/timeline.json` — example entries and instructions to paste content

How to use:
- Open `index.html` in a browser. For local fetch to work (fetching JSON), serve the folder via a local static server (e.g., `npx http-server` or `python -m http.server`).
- Replace the `html` fields in `data/chapters.json` with the chapter HTML (verify rights first).

Notes on content & copyright:
- Do not paste the book's full text here unless you have permission or it's allowed by the publisher.
