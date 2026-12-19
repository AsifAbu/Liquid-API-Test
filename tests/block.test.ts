import { describe, it, expect, beforeAll } from 'vitest';
import { LiquidApiClient } from '../src/client.js';
import { fixtures } from '../src/fixtures.js';

const HEX64_REGEX = /^[0-9a-f]{64}$/;

describe('Block lookup and details', () => {
  const api = new LiquidApiClient();

  it('should resolve block height 3000009 to the expected hash', async () => {
    const res = await api.getBlockHeight(fixtures.block.height);

    expect(res.status, `GET /block-height/${fixtures.block.height} returned ${res.status}`).toBe(200);

    const hash = res.data;
    expect(hash).toBe(fixtures.block.hash);
    expect(hash).toMatch(HEX64_REGEX);
  });

  it('should return correct block details for the historical block', async () => {
    const res = await api.getBlock(fixtures.block.hash);

    expect(res.status, `GET /block/${fixtures.block.hash} returned ${res.status}`).toBe(200);

    const block = res.data;
    expect(block.id).toBe(fixtures.block.hash);
    expect(block.height).toBe(fixtures.block.height);
    expect(block.tx_count).toBe(fixtures.block.txCount);

    expect(typeof block.timestamp).toBe('number');
    expect(typeof block.previousblockhash).toBe('string');
    expect(block.previousblockhash).toMatch(HEX64_REGEX);
  });
});
