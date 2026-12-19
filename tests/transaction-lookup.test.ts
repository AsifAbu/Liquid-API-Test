import { describe, it, expect } from 'vitest';
import { LiquidApiClient } from '../src/client.js';
import { fixtures } from '../src/fixtures.js';

describe('Transaction lookup — confidential fixture', () => {
  const api = new LiquidApiClient();

  it('should return valid transaction details for the confidential tx', async () => {
    const res = await api.getTransaction(fixtures.confidentialTx.txid);

    expect(res.status, `GET /tx/${fixtures.confidentialTx.txid} returned ${res.status}`).toBe(200);

    const tx = res.data;
    expect(tx.txid).toBe(fixtures.confidentialTx.txid);

    expect(Array.isArray(tx.vin), 'vin should be an array').toBe(true);
    expect(tx.vin.length).toBeGreaterThan(0);

    expect(Array.isArray(tx.vout), 'vout should be an array').toBe(true);
    expect(tx.vout.length).toBeGreaterThan(0);
  });

  it('should contain both explicit and confidential outputs', async () => {
    const res = await api.getTransaction(fixtures.confidentialTx.txid);
    expect(res.status).toBe(200);

    const outputs = res.data.vout;

    const hasExplicit = outputs.some(
      (o: any) => typeof o.value === 'number' && typeof o.asset === 'string'
    );

    const hasConfidential = outputs.some(
      (o: any) => typeof o.valuecommitment === 'string' && typeof o.assetcommitment === 'string'
    );

    expect(hasExplicit, 'Expected at least one output with explicit value and asset').toBe(true);
    expect(hasConfidential, 'Expected at least one output with valuecommitment and assetcommitment').toBe(true);

    for (const o of outputs) {
      if (o.valuecommitment) {
        expect(o.value, 'A confidential output should not have a numeric value field').toBeUndefined();
      }
    }
  });
});
