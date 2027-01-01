# QuoteCluster — Effort Lab

**A local machine-learning estimator for reviewing a new job against real prior effort.**

[Open the live app](https://quotecluster-henna.vercel.app/) · [Source](https://github.com/Tamanash-009/quotecluster)

Contractors, service teams and small repair shops often rely on intuition to estimate labor hours. QuoteCluster learns from anonymized completed-job records and makes comparable work visible. It reports a weighted neighbor estimate, held-out error versus a simple training-mean baseline, nearest job rows, and warnings for scopes outside previously observed ranges. It is not a fixed calculator, pricing service, invoicing app or binding estimate.

## App preview

![Actual desktop app screenshot](docs/desktop.png)

[Mobile screenshot (390px)](docs/mobile.png) · [Browser check report](docs/browser-report.json)

## Workflow

1. Try the explicitly labeled synthetic 80-job sample or paste/import completed job CSV.
2. Pick 3, 5, 7 or 9 neighbors, then fit and evaluate on chronological holdout.
3. Enter units, complexity, travel and setup for a new job.
4. Read estimated **labor hours**, empirical error band and evidence rows (nearest jobs).
5. Review historical similarity and human constraints before presenting any client quote.

## Architecture

![Architecture](docs/architecture.svg)

- **CSV input**: 20+ anonymized completed records in chronological order; finite positive target hours.
- **Model**: standardization by training mean and standard deviation of four numerical features; Euclidean distance in normalized feature space; inverse-distance weighted regression over k nearest labeled examples; exact matches averaged without division by zero.
- **Evaluation**: first 75% training and last 25% holdout; baseline is mean hours on the training set only. MAE and the empirical 90th percentile of the absolute errors are shown. Once evaluated, refit on all records for a new query.
- **Explainability**: row IDs, original feature values, actual completed hours and scaled distance for nearest peers; warnings when a query is outside any observed range or its nearest distance is large.
- **Runtime**: no dependencies, no account, no network upload, no customer identifiers. Local cache supports offline shell after first successful load. Original icon and mobile-responsive workbench.

## Example CSV

```csv
units,complexity,travel_km,setup_min,hours
8,3,12,45,8.25
10,4,7,30,10.2
```

Continue to at least 20 completed records. Complexity is a consistent numeric rubric, 1–5. Keep units comparable within one workflow (e.g. fixtures installed, not arbitrary mix). Use anonymized rows only. A file is capped at 2 MB and 3,000 records.

## Reproducible synthetic example

The built-in 80-row sample at k=5 yields 60 training rows and 20 held-out rows, MAE 0.972 h against the training-mean baseline 1.501 h, an empirical absolute-error radius of 1.710 h, and a 7.362 h estimate for 8 units / complexity 3 / 12 km travel / 45 min setup. These values are synthetic and do not establish real customer or business accuracy.

## Responsible use

- Results depend on consistent historical work, labels and feature definitions. Do not use synthetic-demo scores as evidence of real-world accuracy.
- Similarity in four fields does not establish causal equivalence. Materials, technician skill, unseen conditions and changes in scope are absent.
- The error band is a historical residual summary, not a guaranteed confidence interval; sparse or out-of-distribution work needs human review.
- Labor hours are not prices, guaranteed completion dates or customer commitments. Never share actual private customer identity or transaction data.
- Source edits and neighbor-count changes invalidate old estimates until refit. Later edits and imports also invalidate pending file reads to prevent stale asynchronous data from overwriting newer state. Input stays in memory; reload restores demo, not private records.

## Run locally

Requires Node.js 20+ and Python 3 for static serving. No npm dependencies.

```bash
npm ci --ignore-scripts
npm test
npm run build
npm run preview
```

Open http://localhost:8080. PWA cache requires HTTPS or localhost.

## Verification and release status

12 unit tests cover the CSV parser, data validation, exact/weighted neighbor behavior, training-only scaling, out-of-range warnings, learned-target responsiveness and holdout evaluation. Static Vercel-compatible build generated successfully. 27 Chromium browser checks pass, including actual file import, computed model output, stale-result invalidation, install-guide UI, late-import cancellation and ordering, oversized import rejection, cached offline reload, 320px/390px mobile layout, named keyboard-accessible dialog/table, configured HTTP security headers and zero off-origin requests or page errors. Physical device installation and cross-browser coverage remain unverified. The public source and production deployment are listed above. This is a local-first portfolio tool for evidence-based review, not a commercially validated estimator or a binding quote service.

Security controls in `vercel.json` include a same-origin CSP, no forms or frame embedding, MIME sniff protection, referrer restrictions and disabled camera/microphone/geolocation. There are no APIs, credentials or server-side user records to expose, so backend authentication, API rate limits or paid firewall products are not applicable. No blanket security guarantee is implied. Mobile screenshots are from Chromium emulation, not a physical-device test.

The included `tests/browser.cjs` reproduces browser checks when Playwright and a Chromium executable are installed. After building, run `CHROMIUM_PATH=/path/to/chromium node tests/browser.cjs`. The browser QA dependency is not shipped in the web app.
