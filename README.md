# estate-workers

Managed Cloudflare Workers for the WyattAu edge. Before this repo, these
scripts were API-uploaded with their source living only on one workstation;
now every deployed edge script has a tracked source and a wrangler config.

## Workers

| Worker | Route(s) | Purpose |
|---|---|---|
| `qualifications-redirect` | `qualifications.wyattau.com/*` | 301 hub: `/highers/*`, `/gcse/*`, `/ilc/*`, `/cbse/*` map onto the per-subject sites (prefix stripped); `/llms.txt` and everything else go to wyattau.com. Preserves security headers. |
| `robots-sitemap` | `qualifications.wyattau.com/robots.txt` | Serves robots.txt for the hub domain. |
| `security-headers` | (legacy) | Pass-through header middleware: nosniff, SAMEORIGIN, referrer policy, permissions policy, HSTS. |

## Deploy

Each worker directory is self-contained:

```
cd workers/qualifications-redirect
CLOUDFLARE_API_TOKEN=<zone workers token> CLOUDFLARE_ACCOUNT_ID=26966ba2f4b3a12cb750cd615c8d0bcf \
  bunx wrangler@3 deploy
```

Wrangler manages both the script and its route from `wrangler.toml`
(`routes`), so the zone-level route list and the source cannot drift.

## Rules

- A worker that is deployed must exist here. No API-only uploads.
- Route changes are code changes: edit `wrangler.toml`, deploy, verify the
  live behaviour (see the verification table in each worker's section).
- The redirect map is load-bearing for search-console signals: the
  `redirect-map-probe` automation checks it hourly.

## Verification (2026-12-21, live)

| Check | Result |
|---|---|
| `qualifications.wyattau.com/highers/maths` | 301 to `highers.wyattau.com/maths` |
| `.../ilc/chemistry` | 301 to `leaving-cert.wyattau.com/chemistry` |
| `.../gcse/biology` | 301 to `gcse.wyattau.com/biology` |
| `.../cbse/flashcards-physics-class12` | 301 to `cbse.wyattau.com/flashcards-physics-class12` |
| `.../llms.txt` | 301 to `wyattau.com/llms.txt` |
| followed `/highers/maths` | serves the current highers content |
