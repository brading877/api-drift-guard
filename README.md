# OpenAPI & JSON Contract Drift Test Corpus · LintCraft API Drift Guard

![API Drift Guard Hero](assets/api_drift_guard_hero_1600x900.png)

> **Live Interactive Playground:** [https://lintcraft.com/](https://lintcraft.com/) · **Maintainer:** Bruce Ding ([@BradingDing](https://x.com/BradingDing))

Public fixtures, integration templates, and developer documentation for **LintCraft API Drift Guard**. The hosted monitoring backend and commercial engine remain proprietary.

## Quick Start (Zero Dependencies, Offline)

Clone this corpus and run the zero-dependency fixture verifier on Node.js 20+:

```bash
git clone https://github.com/brading877/api-drift-guard.git
cd api-drift-guard
node examples/verify-fixtures.mjs
```

Expected output:

```text
[PASS] stripe-charges-safe (openapi-json) -> expected NON_BREAKING
[PASS] stripe-charges-breaking (openapi-json) -> expected BREAKING
[PASS] shopify-order-json-breaking (json-snapshot) -> expected BREAKING
[PASS] openai-responses-yaml-breaking (openapi-yaml) -> expected BREAKING

Corpus verification: 4/4 cases passed (0 failed).
```

You can also paste any pair from `fixtures/` into the live in-browser playground at **[https://lintcraft.com/#playground](https://lintcraft.com/#playground)** (runs client-side; contracts stay in your browser).

## Included Benchmark Corpus (`fixtures/`)

| Case ID | Format | Base -> Head | Expected Verdict | Key Drift Signals |
| :--- | :--- | :--- | :--- | :--- |
| `stripe-charges-safe` | OpenAPI 3.0 JSON | `v1` -> `v1.1-safe` | `NON_BREAKING` | Additive endpoint, widened enum (`+jpy`), optional fields only |
| `stripe-charges-breaking` | OpenAPI 3.0 JSON | `v1` -> `v2-breaking` | `BREAKING` | Removed endpoint, new required request field (`merchant_region`), required header, response `amount` type flip (`integer -> string`), nullable `receipt_url` |
| `shopify-order-json-breaking` | Live JSON Snapshot | `v1` -> `v2-breaking` | `BREAKING` | `order.id` (`number -> string`), `total_price` (`string -> number`), `customer.email -> null`, removed `financial_status`, `Deprecation` header |
| `openai-responses-yaml-breaking` | OpenAPI 3.1 YAML | `v1` -> `v2-breaking` | `BREAKING` | Security scheme change (`bearer -> apiKey`), removed `gpt-4.1-mini` enum, removed required response `output_text`, deprecated `temperature` |

## Repository Structure

- `fixtures/` — Labeled OpenAPI 3.0/3.1 (JSON & YAML) and live JSON payload regression pairs + `fixtures/manifest.json`
- `examples/verify-fixtures.mjs` — Zero-dependency Node.js script validating every fixture pair against its ground-truth manifest
- `examples/mcp-client-config.json` — Example Streamable HTTP MCP client configuration
- `examples/github-action-workflow.yml` — Example pull-request CI workflow template
- `templates/` — Ready-to-import n8n workflow templates for scheduled drift alerts & PR gating
- `docs/MIGRATE_FROM_OPTIC.md` — Migration guide for teams moving off archived `opticdev/optic`

## Related Shipped Products by Bruce Ding

- **[LintCraft — API Drift Guard](https://lintcraft.com/)**: Interactive OpenAPI 3.x & live JSON contract drift playground
- **[InvoiceLint — EN 16931 Validator & API](https://einvoice.lintcraft.com/)**: Interactive European e-invoice validator & XML generator (UBL 2.1 / XRechnung 3.0.2 & Factur-X / ZUGFeRD)
- **[LintCraft EU](https://eu.lintcraft.com/site/)**: Zero-external-JS Shopify OS 2.0 EU compliance suite & interactive risk checker

## License

The public fixtures, integration templates, verification script, and documentation in this repository are released under the [MIT License](LICENSE).
