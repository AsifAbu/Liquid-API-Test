# Manual API Testing Evidence

## Session Info

- **Date/Time**: 2026-12-19 18:45 UTC+6
- **Base URL**: `https://blockstream.info/liquid/api`
- **Tool Used**: Postman v11.x, curl 8.7.1

---

## Charter 1: Confidential vs Explicit Output Behaviour

**Question/Risk**: Liquid supports confidential transactions where amounts are hidden. I want to check if the API returns different field structures for confidential outputs vs explicit ones, and whether a consumer could accidentally read a hidden amount as zero.

**Endpoints & Inputs**: `GET /tx/{txid}` with the fixture txid, then `GET /tx/{txid}/outspend/{vout}` to see if outputs were spent.

**Evidence Needed**: Find at least one output with `value`/`asset` (explicit) and one with `valuecommitment`/`assetcommitment` (confidential). Check they don't overlap.

### Requests

#### Request 1.1 - Fetch the confidential transaction

- **Method**: GET
- **Endpoint**: `/tx/5ce71ca4d9d674cd27e33fda434914fc84f8390ae79c578989b3e6b95f7c94b7`
- **Inputs**: Fixture txid from the assessment
- **Expected**: 200 with a mix of confidential and explicit outputs
- **Actual Status**: 200
- **Response Excerpt**:

```json
{
  "vout": [
    {
      "scriptpubkey_type": "v0_p2wpkh",
      "valuecommitment": "089a0ddc3dc1e91a36f3998cc319a1fc67e0f916...",
      "assetcommitment": "0a96405ac0008b6de877506b9d91cde9af8bed96..."
    },
    {
      "scriptpubkey_type": "p2sh",
      "valuecommitment": "0832f13fe1df0121db0052b040a57409cf2d1476...",
      "assetcommitment": "0ad600abef935cba398689ad7339747e0e8d1207..."
    },
    {
      "scriptpubkey_type": "fee",
      "value": 249,
      "asset": "6f0279e9ed041c3d710a9f57d0c02928416460c4b722ae3457a11eec381c526d"
    }
  ]
}
```

- **Observation**: There are 3 outputs. First two are confidential - they have `valuecommitment` and `assetcommitment` but no `value` field at all. The third one is a fee output with explicit `value: 249`. So the two forms don't mix on the same output, which is good. But if someone just reads `value` without checking, they'd get `undefined` for confidential ones, not zero.

#### Request 1.2 - Check if the confidential output was spent

- **Method**: GET
- **Endpoint**: `/tx/5ce71ca4d9d674cd27e33fda434914fc84f8390ae79c578989b3e6b95f7c94b7/outspend/0`
- **Inputs**: vout index 0 (first confidential output)
- **Expected**: Some JSON showing if it was spent or not
- **Actual Status**: 200
- **Response Excerpt**:

```json
{
  "spent": true,
  "txid": "62fd20d4548445c24c9afce170dd5c8a3e5139b8a04a0c71e8e850802fabe880",
  "vin": 0,
  "status": {
    "confirmed": true,
    "block_height": 3000727
  }
}
```

- **Observation**: The output was spent in block 3000727. Even though the amount is hidden, you can still trace where it went. That makes sense because Liquid hides amounts, not the transaction flow itself.

#### Request 1.3 - Check if the fee output was spent

- **Method**: GET
- **Endpoint**: `/tx/5ce71ca4d9d674cd27e33fda434914fc84f8390ae79c578989b3e6b95f7c94b7/outspend/2`
- **Inputs**: vout index 2 (the fee output)
- **Expected**: Not sure honestly. Fee outputs aren't regular UTXOs so maybe an error?
- **Actual Status**: 200
- **Response Excerpt**:

```json
{
  "spent": false
}
```

- **Observation**: It just says `spent: false`. No error or anything special. Fees go to block signers in Liquid, so they're not spent like normal outputs. The API treats it like any other unspent output though, which could be misleading if someone is counting UTXOs.

### Charter 1 Conclusion

The field structures are consistent - confidential outputs always use commitments and never have a `value` field, while explicit outputs (like fees) have `value` and `asset`. They don't overlap. The fee output's `spent: false` response is a bit surprising since fees aren't really spendable, but it's not wrong either. Probably just not documented.

---

## Charter 2: Error Response Consistency

**Question/Risk**: Does the API handle bad inputs consistently? Specifically, does it properly distinguish between inputs that are in the wrong format (malformed) vs inputs that look valid but don't match anything real (not found)?

**Endpoints & Inputs**: `GET /block/{hash}`, `GET /tx/{txid}`, `GET /block-height/{height}` with various bad inputs.

**Evidence Needed**: 400 for format errors, 404 for valid-but-missing resources, with clear error messages.

### Requests

#### Request 2.1 - Malformed block hash

- **Method**: GET
- **Endpoint**: `/block/not-a-valid-hash`
- **Inputs**: Random invalid string with hyphens and wrong length
- **Expected**: 400
- **Actual Status**: 400
- **Response Excerpt**:

```
Invalid hex string
```

- **Observation**: Plain text response, not JSON. Status is correct though. Clear message.

#### Request 2.2 - Malformed transaction ID

- **Method**: GET
- **Endpoint**: `/tx/xyz123`
- **Inputs**: Short non-hex string
- **Expected**: 400
- **Actual Status**: 400
- **Response Excerpt**:

```
Invalid hex string
```

- **Observation**: Same message as the block endpoint. So the API validates hex format consistently across different endpoints.

#### Request 2.3 - Nonexistent block with valid format

- **Method**: GET
- **Endpoint**: `/block/0000000000000000000000000000000000000000000000000000000000000001`
- **Inputs**: 64-char hex that looks right but doesn't match any block. I picked all zeros with a 1 at the end since that's extremely unlikely to be a real block hash.
- **Expected**: 404 (not 400, because the format is correct)
- **Actual Status**: 404
- **Response Excerpt**:

```
Block not found
```

- **Observation**: Good, it returns 404 not 400. So the API does tell the difference between "your input is garbage" and "your input looks fine but nothing matches".

#### Request 2.4 - Negative block height

- **Method**: GET
- **Endpoint**: `/block-height/-1`
- **Inputs**: Negative number
- **Expected**: 400
- **Actual Status**: 400
- **Response Excerpt**:

```
Invalid number
```

- **Observation**: Interesting - it says "Invalid number" instead of "Invalid hex string". So the error messages actually change depending on what type of input the endpoint expects.

#### Request 2.5 - Block height far in the future

- **Method**: GET
- **Endpoint**: `/block-height/999999999`
- **Inputs**: Very large height, way beyond the current tip (~4.19M)
- **Expected**: I initially expected 400 since it's an absurd number, but then I thought about it more
- **Actual Status**: 404
- **Response Excerpt**:

```
Block not found
```

- **Observation**: Got 404, not 400. This actually makes sense - 999999999 is a valid positive integer, the block just doesn't exist yet. So the API treats it the same way as a valid-format hash that doesn't exist. This is what made me realize the 400 vs 404 distinction is really about format validation, not about whether the value is "reasonable".

### Charter 2 Conclusion

The API is consistent with error handling. 400 means the format is wrong, 404 means the format is fine but nothing was found. Error messages are plain text though, not JSON, which is a bit inconsistent with successful responses that return JSON. The error messages do adapt to the input type which is nice.

---

## Adaptive Testing Example

> **Observation that changed the next test**: When I sent `/block-height/-1` (Request 2.4) and got 400 "Invalid number", I started wondering what happens with a positive number for a block that doesn't exist yet. So I tried `/block-height/999999999` (Request 2.5). I was expecting 400 since it's such a ridiculous number, but I got 404 instead. That surprised me and helped me understand that the API only returns 400 when the format itself is broken, not when the value is unreasonable. I used this finding to make sure my automated negative tests assert 404 (not 400) for valid-format-but-nonexistent resources.

---

## Defect Reports / Observations

### Observation 1: Error responses are plain text, not JSON

- **Request**: `GET /block/not-a-valid-hash`
- **Expected**: JSON error body like `{"error": "Invalid hex string"}` to be consistent with successful responses
- **Actual**: Plain text `Invalid hex string`
- **Response**:

```
Invalid hex string
```

- **Impact**: Low. If a client is parsing all responses as JSON, it will break on error responses. You need separate handling for errors vs successes.
- **Classification**: Documentation gap - the API docs don't mention that error responses come back as plain text.

### Observation 2: Fee output outspend returns spent false

- **Request**: `GET /tx/5ce71ca...7c94b7/outspend/2`
- **Expected**: Maybe an error since fee outputs aren't spendable, or at least some indication it's a fee
- **Actual**: `{"spent": false}` - same as any unspent regular output
- **Response**:

```json
{"spent": false}
```

- **Impact**: Low. If someone is building a UTXO tracker, they might count fee outputs as available funds, which would be wrong. The response isn't technically incorrect but it's not very helpful either.
- **Classification**: Hypothesis - might be intentional since fee outputs are a special case in Liquid. Not documented anywhere I could find.

---

## Gaps and Untested Risks

- **Rate limiting**: Didn't test this since the assessment says to keep request volume low. No idea what status code or headers come back when rate limited.
- **Pagination**: Only tested a block with 3 transactions. Didn't explore how `/block/{hash}/txs` handles blocks with hundreds of transactions.
- **Asset registry**: Noticed the L-BTC asset ID in the fee output but didn't explore the `/asset/{asset_id}` endpoints.
- **Mempool**: Skipped mempool endpoints since they deal with unconfirmed/changing state and are outside scope.
- **Response headers**: Didn't look at caching headers like `Cache-Control` or `ETag`. Could matter for test reliability.
