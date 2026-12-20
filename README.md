# Liquid API Assessment

API test framework for the Blockstream Liquid mainnet API.

## Purpose

Automated test suite validating block lookup, transaction details, confidential outputs, confirmation status, negative cases, and dynamic tip height against the public Liquid sidechain API.

## Language and Tools

- **Language**: TypeScript
- **Test Runner**: Vitest
- **HTTP Client**: Axios
- **Runtime**: Node.js >= 20

## Prerequisites

- Node.js 20+ (tested on 20.x / 22.x)
- npm 10+
- macOS / Linux / Windows

## Setup

```bash
git clone https://github.com/AsifAbu/Liquid-API-Test.git
cd Liquid-API-Test
npm ci
npm run typecheck
npm test
npm run test:report
npm run test:report:open
```
Then open `http://localhost:3000` in your browser to view the HTML report.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `API_BASE_URL` | `https://blockstream.info/liquid/api` | Override the target API |

Override example:
```bash
API_BASE_URL=https://blockstream.info/liquid/api npm test
```

## Running Tests

```bash
npm ci
npm run typecheck
npm test
npm run test:report
```

To view the HTML report:
```bash
npm run test:report:open
```
Then open `http://localhost:3000` in your browser.

To run a single test by name:
```bash
npm run test:single -- "block height"
```

## Project Structure

```
liquid-api-assessment/
├── src/
│   ├── client.ts          # API client, HTTP transport layer
│   ├── config.ts          # Configuration (base URL, timeouts)
│   └── fixtures.ts        # Fixed test data (block height, hash, txid)
├── tests/
│   ├── block.test.ts      # Block lookup and details (2 tests)
│   ├── transactions.test.ts       # Block txid list (2 tests)
│   ├── transaction-lookup.test.ts # TX details and output types (2 tests)
│   ├── confirmation.test.ts       # TX confirmation status (1 test)
│   ├── negative.test.ts           # Malformed + missing resource (5 tests)
│   └── tip-height.test.ts         # Current tip height (1 test)
├── docs/
│   └── manual-testing.md  # Manual exploration evidence
├── vitest.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Coverage Summary

| Area | Tests | File |
|---|---|---|
| Block lookup | 1 | block.test.ts |
| Block details | 1 | block.test.ts |
| Block transactions | 2 | transactions.test.ts |
| Transaction lookup | 1 | transaction-lookup.test.ts |
| Liquid outputs (explicit + confidential) | 1 | transaction-lookup.test.ts |
| Confirmation status | 1 | confirmation.test.ts |
| Malformed inputs | 3 | negative.test.ts |
| Missing resource | 2 | negative.test.ts |
| Changing data (tip height) | 1 | tip-height.test.ts |
| **Total** | **13** | |

## Test Data Strategy

All tests use a **historical Liquid block at height 3000009** as the fixed fixture, providing repeatable results against immutable blockchain data. The tip height test validates the current state without hardcoding a value.

## Negative Case Assumptions

- **Malformed inputs** (non-hex strings, negative heights) should return HTTP 400.
- **Missing resources** (valid 64-char hex that doesn't exist) should return HTTP 404.
- This distinction confirms the API separates validation errors from lookup failures.

## Timeouts and Retries

- **Timeout**: Each request has a 15-second timeout (`config.ts → requestTimeoutMs`). This is generous enough for a public API under normal load, while still failing fast if the service is down. Axios throws an `ECONNABORTED` error on timeout, which Vitest surfaces with the endpoint and duration.
- **Retries**: No retry logic is implemented. For a test framework, retries can mask genuine issues. A flaky response from the API is a real finding, not something to silently retry past. If the service returns a rate-limit or 5xx response, the test fails and the status code is visible in the output, allowing the tester to distinguish a service outage from a data validation failure.
- If the API is unreachable, tests fail with a clear timeout error rather than silently skipping.
- Tests run sequentially (`maxConcurrency: 1` in `vitest.config.ts`) to avoid overwhelming the public service.

## Public Service Behaviour

During testing, the Liquid API was stable and responsive throughout. No rate-limit responses or service outages were encountered. All 13 tests ran against the live API and returned expected results. If a rate-limit or 5xx response had occurred, the test would have failed with the status code visible in the output, and the remaining offline-verifiable checks would have been documented separately.

## Latest Execution Summary

- **Timestamp**: 2026-12-20T12:57:52+05:00
- **Passed**: 13
- **Failed**: 0
- **Skipped**: 0

## Manual Evidence

See [docs/manual-testing.md](docs/manual-testing.md) for manual exploration charters, request logs, and observations.

## Time Spent

| Activity | Time |
|---|---|
| API discovery and Postman exploration | ~2 hrs |
| Manual testing and documentation | ~3 hrs |
| Framework setup and automated test coverage | ~4 hrs |
| Debugging, edge cases, and negative scenarios | ~2 hrs |
| README, review, and clean-clone verification | ~1 hr |
| **Total** | **~12 hrs (across 3 days)** |

## Reused Code

No external code or third-party test utilities were reused. The framework was written from scratch using only the standard libraries (Vitest for testing, Axios for HTTP). The API client, test fixtures, and all test cases are original work for this assessment.

## AI Assistance

Claude (Anthropic) was used as a coding assistant for scaffolding the project structure, generating boilerplate configuration (tsconfig, vitest config), and helping with TypeScript syntax. All test logic, API endpoint selection, assertion strategies, and manual exploration were reviewed and validated by me. Test results were verified by running against the live Liquid API.

## Known Limitations

- No CI pipeline configured (optional per requirements).
- No retry logic. A single transient failure will fail the test.
- Confidential output validation is structural only (no unblinding).

## Next Steps

- Add GitHub Actions CI workflow.
- Add response time assertions for performance baseline.
- Expand negative tests for additional endpoints.
