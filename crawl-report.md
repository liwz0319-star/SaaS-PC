# qingyunedu.com full frontend crawl

- Crawled at: 2026-08-31T07:37:17.419Z
- Root: https://qingyunedu.com/
- Scope: All public page URLs declared in sitemap.xml plus real same-origin homepage anchor pages. Frontend static assets referenced by those pages were mirrored. API endpoints, file download proxy URLs, third-party sites, authentication actions, and parameterized document viewer URLs were not treated as frontend pages.

## Page Results

- sitemap.xml status: 200
- sitemap URLs: 8008
- homepage same-origin anchor pages added: 32
- unique pages crawled: 8027
- page HTML files on disk: 8027
- successful pages after retry: 8027
- failed pages after retry: 0
- retried pages recovered: 4
- page bytes: 2072065318

## Asset Results

- static assets fetched: 67
- asset files on disk: 67
- successful assets: 67
- failed assets: 0
- asset bytes: 1735481

## Asset Content Types

- application/javascript: 42
- image/jpeg: 4
- image/png: 12
- image/svg+xml: 7
- image/x-icon: 1
- text/css: 1

## Page Status Counts

- 200: 8027

## Output Files

- Page HTML directory: `pages-html/`
- Static asset directory: `site-assets/`
- Page URL list: `page-url-list.txt`
- Page CSV index: `pages-index.csv`
- Final page records: `page-records.final.jsonl`
- Asset records: `asset-records.jsonl`
- External resources list: `external-resources.txt`

## Notes

- This is the deployed Next.js frontend output: rendered HTML plus minified build chunks and referenced static assets, not the original source repository.
- `/api/...`, third-party resources, form actions, authenticated actions, and `/viewer?url=...` document-viewer parameter pages were excluded from page crawling because they are not standalone frontend pages.
