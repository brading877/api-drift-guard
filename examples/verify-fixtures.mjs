#!/usr/bin/env node
/**
 * Zero-dependency corpus integrity verifier for the public API Drift Guard test fixtures.
 * Verifies every labeled benchmark pair in fixtures/manifest.json against the fixture files.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = path.resolve(__dirname, '..', 'fixtures');

const manifest = JSON.parse(
  fs.readFileSync(path.join(FIXTURES_DIR, 'manifest.json'), 'utf8')
);

const readJson = (name) =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES_DIR, name), 'utf8'));

const readText = (name) =>
  fs.readFileSync(path.join(FIXTURES_DIR, name), 'utf8');

let passed = 0;
let failed = 0;

for (const tc of manifest.cases) {
  try {
    const basePath = path.join(FIXTURES_DIR, tc.base);
    const headPath = path.join(FIXTURES_DIR, tc.head);
    assert.ok(fs.existsSync(basePath), `Missing base fixture: ${tc.base}`);
    assert.ok(fs.existsSync(headPath), `Missing head fixture: ${tc.head}`);

    if (tc.id === 'stripe-charges-safe') {
      const base = readJson(tc.base);
      const head = readJson(tc.head);
      const baseReq = base.paths['/v1/charges'].post.requestBody.content['application/json'].schema;
      const headReq = head.paths['/v1/charges'].post.requestBody.content['application/json'].schema;
      assert.deepEqual(headReq.required, tc.assertions.requiredRequestFieldsUnchanged);
      assert.deepEqual(baseReq.required, headReq.required);
      assert.ok(headReq.properties.currency.enum.includes(tc.assertions.addedRequestCurrencyEnum));
      assert.ok(head.paths[tc.assertions.addedPath], 'Expected additive endpoint missing');
    } else if (tc.id === 'stripe-charges-breaking') {
      const base = readJson(tc.base);
      const head = readJson(tc.head);
      const baseReq = base.paths['/v1/charges'].post.requestBody.content['application/json'].schema;
      const headReq = head.paths['/v1/charges'].post.requestBody.content['application/json'].schema;
      assert.ok(!baseReq.required.includes(tc.assertions.addedRequiredRequestField));
      assert.ok(headReq.required.includes(tc.assertions.addedRequiredRequestField));
      assert.ok(base.paths[tc.assertions.removedPath] && !head.paths[tc.assertions.removedPath]);
      assert.equal(base.components.schemas.Charge.properties.amount.type, tc.assertions.chargeAmountTypeFlip[0]);
      assert.equal(head.components.schemas.Charge.properties.amount.type, tc.assertions.chargeAmountTypeFlip[1]);
      assert.equal(base.components.schemas.Charge.properties.receipt_url.nullable, false);
      assert.equal(head.components.schemas.Charge.properties.receipt_url.nullable, tc.assertions.receiptUrlBecameNullable);
      const baseIdem = base.paths['/v1/charges'].post.parameters.find((p) => p.name === 'Idempotency-Key');
      const headIdem = head.paths['/v1/charges'].post.parameters.find((p) => p.name === 'Idempotency-Key');
      assert.equal(baseIdem.required, false);
      assert.equal(headIdem.required, tc.assertions.idempotencyHeaderBecameRequired);
    } else if (tc.id === 'shopify-order-json-breaking') {
      const base = readJson(tc.base);
      const head = readJson(tc.head);
      assert.equal(typeof base.body.order.id, tc.assertions.orderIdTypeFlip[0]);
      assert.equal(typeof head.body.order.id, tc.assertions.orderIdTypeFlip[1]);
      assert.equal(typeof base.body.order.total_price, tc.assertions.totalPriceTypeFlip[0]);
      assert.equal(typeof head.body.order.total_price, tc.assertions.totalPriceTypeFlip[1]);
      assert.equal(typeof base.body.order.customer.email, 'string');
      assert.equal(head.body.order.customer.email, null);
      assert.ok(tc.assertions.removedField in base.body.order);
      assert.ok(!(tc.assertions.removedField in head.body.order));
      assert.equal(head.headers.deprecation, tc.assertions.deprecationHeaderAdded);
    } else if (tc.id === 'openai-responses-yaml-breaking') {
      const base = readText(tc.base);
      const head = readText(tc.head);
      assert.ok(base.includes(tc.assertions.removedModelEnum));
      assert.ok(!head.includes(tc.assertions.removedModelEnum));
      assert.ok(base.includes(tc.assertions.removedResponseField));
      assert.ok(!head.includes(tc.assertions.removedResponseField));
      assert.ok(head.includes(`type: ${tc.assertions.securitySchemeChangedTo}`));
      assert.ok(head.includes('deprecated: true'));
    } else {
      throw new Error(`Unhandled corpus case: ${tc.id}`);
    }

    passed += 1;
    console.log(`[PASS] ${tc.id} (${tc.format}) -> expected ${tc.expectedVerdict}`);
  } catch (err) {
    failed += 1;
    console.error(`[FAIL] ${tc.id}: ${err.message}`);
  }
}

console.log(`\nCorpus verification: ${passed}/${manifest.cases.length} cases passed (${failed} failed).`);
if (failed > 0) process.exit(1);
