import { describe, it, expect } from 'vitest';
import { LiquidApiClient } from '../src/client.js';
import { fixtures } from '../src/fixtures.js';

const HEX64_REGEX = /^[0-9a-f]{64}$/;

describe('Block transactions', () => {
  const api = new LiquidApiClient();

  it('should return the correct transaction list for the block', async () => {
    const res = await api.getBlockTxids(fixtures.block.hash);

    expect(res.status, `GET /block/${fixtures.block.hash}/txids returned ${res.status}`).toBe(200);

    const txids: string[] = res.data;
    expect(Array.isArray(txids)).toBe(true);
    expect(txids).toHaveLength(fixtures.block.txCount);

    // All txids must be unique 64-char hex strings
    const unique = new Set(txids);
    expect(unique.size).toBe(txids.length);
    for (const txid of txids) {
      expect(txid, `txid "${txid}" is not valid hex64`).toMatch(HEX64_REGEX);
    }
  });

  it('should include the confidential fixture tx in the block', async () => {
    const res = await api.getBlockTxids(fixtures.block.hash);

    expect(res.status).toBe(200);
    expect(res.data).toContain(fixtures.confidentialTx.txid);
  });
});
