# Calculator Factory

Standalone SEO project with free online calculators for business, finance, construction, health, home and auto.

## Profile

- Profile: calculators
- Site name: calculator-factory-1806
- Description: A focused monetizable calculator site with SEO pages, formula PDFs, ad placeholders, affiliate slots and email subscription.
- Primary routes: /, /tools, /category/business, /category/finance, /category/construction, /category/health, /category/home, /category/auto

## Local Development

```bash
npm install
npm run dev
```

## Production URL

Set `SITE_URL` in Netlify. The sitemap and robots route read this value through `src/lib/site.ts`.

## Notes

- The public site is calculator-only.
- Legacy business ideas, document generators, checklists and generic PDF-product routes are not exposed.
- Calculator pages are generated from `src/data/microprojects/calculators.json`.
- Use `SITE_URL` in Netlify to control canonical URLs, sitemap URLs and robots host.
