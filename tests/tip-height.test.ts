import { describe, it, expect } from 'vitest';
import { LiquidApiClient } from '../src/client.js';
import { fixtures } from '../src/fixtures.js';

describe('Current tip height (changing data)', () => {
  const api = new LiquidApiClient();

  it('should return a valid integer for the current tip height', async () => {
    const res = await api.getTipHeight();

    expect(res.status, `GET /blocks/tip/height returned ${res.status}`).toBe(200);

    const height = Number(res.data);
    expect(Number.isInteger(height), `Tip height "${res.data}" is not an integer`).toBe(true);
    expect(height).toBeGreaterThan(fixtures.block.height);
  });
});
