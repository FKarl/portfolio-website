# Fabian Karl: Portfolio Website

Source code for [fkarl.de](https://www.fkarl.de), built with Next.js (static export), `next-themes`, and a dynamic research focus lens.

## Sections

Header · Sticky Focus Bar (`Synthetic Data`, `Retrieval`, `LLMs`, `Text Classification`) · Hero · Research (AIdapt) · Publications · About · Side projects · Contact

All text lives in `lib/i18n.ts` (EN and DE). Profile links live in `LINKS` at the bottom of `lib/i18n.ts`.

---

## Maintenance guide

### Publications & Dynamic Focus Lens

Publications are loaded from DBLP's public SPARQL endpoint (`sparql.dblp.org`) in two places:

- **At build time**: `scripts/update-dblp-snapshot.mjs` runs before every `npm run build`. It refreshes `lib/dblp-snapshot.json` (baked into the static HTML & JSON-LD `@graph`) and regenerates both `public/llms.txt` and `public/llms-full.txt`.
- **In the browser**: `lib/publications-context.tsx` queries the same endpoint on page load and updates both the Publications list and the Focus Bar counts automatically.

Topic classification, preprint deduplication, venue labels, and BibTeX generation live in `lib/research-lenses.ts`:

- **Automatic classification**: Any newly indexed DBLP paper is classified automatically into `Synthetic Data`, `Retrieval`, `LLMs`, and/or `Text Classification` via title keywords and venue signals (`TOPIC_RULES`).
- **Optional overrides**: Pin exact topics for any paper in `TOPIC_OVERRIDES` (keyed by `dblpKey`), or add venue refinements in `VENUE_OVERRIDES` / `SUPERSEDED_PREPRINTS`.

### SEO & LLM Discoverability

- **Structured Data**: `app/layout.tsx` emits a Schema.org `@graph` containing `WebSite`, `ProfilePage`, `Person`, `ResearchProject` (AIdapt), and `ScholarlyArticle` entries generated from `lib/dblp-snapshot.json`.
- **LLM Dossiers**: `public/llms.txt` (concise index) and `public/llms-full.txt` (full plain-text dossier with BibTeX) are linked via `<link rel="alternate" type="text/plain">` in `<head>`, `public/robots.txt`, and `app/sitemap.ts`.
- **Share card**: `public/og.png` (1200×630).

### Colours and dark mode

Colour tokens for both themes are at the top of `app/globals.css`, harmonized with the AIdapt slate-teal mark (`#0c5d6e` light / `#5fc4cf` dark).

---

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # refreshes DBLP snapshot + llms*.txt, then static export → out/
```
