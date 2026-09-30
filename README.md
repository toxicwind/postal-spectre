# postal-spectre

Deterministic forensic engine for physical political direct mail, in
dependency-free ESM JavaScript (Node 18+ / Bun). Ingests raw OCR text from a
scanned mailer and produces a typed dossier plus four independent analyses:

- **postal-indicium** — USPS automation presort normalization, permit indicia
  classification, address-plate extraction, campaign disclaimer parsing,
  Gutenberg-zone spatial layout
- **synthetic-detector** — diffusion-artifact heuristics: glyph-melting
  typography (Shannon entropy, consonant clusters, pseudo-alphabetic
  bigrams), semantic context collisions, sheen / halftone anomalies
- **entity-graph** — campaign-finance entity graph (FEC / TRACER-shaped):
  entities, transactions, messaging vectors, donor-to-vector tracing
- **contradiction-engine** — cross-mailer semantic contradiction scoring and
  signal-jamming metrics
- **demographic-profiler** — Census-calibrated Spanish-surname matching,
  TABOR fiscal-sensitivity index, targeting-tier scoring
- **pipeline** — `PostalSpectrePipeline.auditMailer()` runs the full suite

## Run

```bash
npm test        # node --test, 45 tests
npm run test:bun  # bun test
```

```javascript
import { PostalSpectrePipeline } from 'postal-spectre';

const result = new PostalSpectrePipeline().auditMailer({
  rawOcrText: ocrText,
  textSegments: ["MAKE MONEY FAST! HYDRAULIC PRESS"],
  voterRecord: { voterId: "V1", surname: "Ortega", firstName: "Maria", ... },
  mailBatch: [...],
});
```

CLI demo: `bun src/cli.mjs` (runs the pipeline on a synthetic sample mailer).

## Status

Working — 45/45 tests pass on Node and Bun (2026-09-30 audit). Fixes applied:

- `RE_DISCLAIMER` had doubled escapes (`\\.`/`\\n`/`\\r`/`\\s` in the
  pattern), so the sponsor/registered-agent disclaimer **never matched**;
  `dossier.disclaimer` was always `None`/`null`. Fixed — sponsor and
  registered agent now extract (also fixed the trailing-period bleed into
  the sponsor name this caused).
- `tests/demographic-profiler.test.mjs` had a literal `\n` embedded in code
  (syntax error, whole file failed to load). Fixed.
- `src/cli.mjs` sample data anonymized (was a real residential name/address).
- `package.json`: renamed to `postal-spectre` (was the colliding
  `@sovereign/postal-spectre`); removed unused dependency declarations
  (cheerio, hono, tesseract.js, zod — nothing imports them) and dead
  lint/build scripts.

Lineage: the consolidated engine. Sibling repos `postal-spectre-detector`
(synthetic + contradiction modules) and `postal-spectre-correlator`
(entity-graph + demographic modules) are leaner module subsets with their
own variants — genuinely different cuts, not copies.

## Notes

Heuristic engine, not ground truth: synthetic-probability scores and
targeting tiers are investigative signals for analysts. MIT license.
