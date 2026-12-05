# Migrating from Archived `opticdev/optic` to LintCraft API Drift Guard

> **Context:** `github.com/opticdev/optic` was archived read-only on January 12, 2026 (`v1.0.9`). Teams relying on `opticdev/action` for pull-request OpenAPI breaking-change checks need a lightweight, zero-dependency replacement — plus coverage for live third-party JSON payloads that mutate outside pull requests.

Try the interactive browser diff playground directly at **[https://lintcraft.com/](https://lintcraft.com/)**.

## Key Capabilities Covered by the Benchmark Corpus

1. **OpenAPI 3.0 & 3.1 Breaking-Change Detection** (`fixtures/stripe-charges-*.openapi.json`, `fixtures/openai-responses-*.openapi.yaml`):
   - Removed endpoints (`POST /v1/charges/{id}/capture`)
   - Newly required request fields (`merchant_region`) or headers (`Idempotency-Key`)
   - Request enum narrowing (`cad`, `gbp` removed) and tighter bounds (`minimum`, `maxLength`)
   - Response primitive type flips (`integer -> string`), newly nullable fields (`receipt_url`), and removed required fields (`output_text`)
   - Security scheme changes (`http bearer -> apiKey`) and deprecations
2. **Live JSON Snapshot Drift Detection** (`fixtures/shopify-order-*.snapshot.json`):
   - Catches silent third-party vendor payload regressions (`order.id` number -> string, `total_price` string -> number, `customer.email` string -> `null`, removed keys, and `Deprecation` headers) even when no OpenAPI spec is updated.
3. **Coexistence with Static Linters & Bundlers**:
   - Keep **Stoplight Spectral** for single-spec style linting and **Redocly** for bundling multi-file `$ref` trees before running two-version drift checks.
