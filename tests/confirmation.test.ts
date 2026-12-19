import { describe, it, expect } from 'vitest';
import { LiquidApiClient } from '../src/client.js';
import { fixtures } from '../src/fixtures.js';

describe('Transaction confirmation status', () => {
  const api = new LiquidApiClient();

  it('should confirm the transaction belongs to the historical block', async () => {
    const res = await api.getTransactionStatus(fixtures.confidentialTx.txid);

    expect(res.status, `GET /tx/${fixtures.confidentialTx.txid}/status returned ${res.status}`).toBe(200);

    const status = res.data;
    expect(status.confirmed).toBe(true);
    expect(status.block_hash).toBe(fixtures.block.hash);
    expect(status.block_height).toBe(fixtures.block.height);
  });
});
