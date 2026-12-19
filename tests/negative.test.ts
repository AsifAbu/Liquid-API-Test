import { describe, it, expect } from 'vitest';
import { LiquidApiClient } from '../src/client.js';

describe('Malformed input handling', () => {
  const api = new LiquidApiClient();

  it('should reject a malformed block hash', async () => {
    const res = await api.getBlock('not-a-valid-hash');

    expect(res.status).toBe(400);
  });

  it('should reject a malformed transaction ID', async () => {
    const res = await api.getTransaction('xyz123');

    expect(res.status).toBe(400);
  });

  it('should reject a negative block height', async () => {
    const res = await api.getBlockHeight(-1);

    expect(res.status).toBe(400);
  });
});

describe('Missing resource handling', () => {
  const api = new LiquidApiClient();

  /*
   * A syntactically valid 64-char hex hash that does not correspond to any real block.
   * The API should return 404 (not found), distinguishing it from 400 (malformed).
   */
  it('should return 404 for a valid-format hash that does not exist', async () => {
    const nonexistentHash = '0000000000000000000000000000000000000000000000000000000000000001';

    const res = await api.getBlock(nonexistentHash);

    expect(res.status, 'A valid-format but nonexistent hash should return 404, not 400').toBe(404);
  });

  it('should return 404 for a valid-format txid that does not exist', async () => {
    const nonexistentTxid = '0000000000000000000000000000000000000000000000000000000000000002';

    const res = await api.getTransaction(nonexistentTxid);

    expect(res.status, 'A valid-format but nonexistent txid should return 404, not 400').toBe(404);
  });
});
