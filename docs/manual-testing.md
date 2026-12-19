# Manual API Testing Evidence

## Session Info

- **Date/Time**: <!-- e.g. 2026-12-18 14:00 UTC+5 -->
- **Base URL**: `https://blockstream.info/liquid/api`
- **Tool Used**: <!-- e.g. Postman v11.x / curl 8.x -->

---

## Charter 1: <!-- Title — e.g. "Confidential output field consistency" -->

**Question/Risk**: <!-- What are you investigating? -->

**Endpoints & Inputs**: <!-- Which endpoints, with what parameters? -->

**Evidence Needed**: <!-- What would confirm or deny your hypothesis? -->

### Requests

#### Request 1.1

- **Method**: GET
- **Endpoint**: <!-- e.g. /tx/{txid} -->
- **Inputs**: <!-- parameters used -->
- **Expected**: <!-- what you assumed would happen -->
- **Actual Status**: <!-- e.g. 200 -->
- **Response Excerpt**:

```json
<!-- paste relevant excerpt -->
```

- **Observation**: <!-- what you noticed -->

#### Request 1.2

<!-- repeat format -->

### Charter 1 Conclusion

<!-- Summary of findings, follow-up decisions -->

---

## Charter 2: <!-- Title -->

**Question/Risk**: <!-- What are you investigating? -->

**Endpoints & Inputs**: <!-- Which endpoints, with what parameters? -->

**Evidence Needed**: <!-- What would confirm or deny your hypothesis? -->

### Requests

#### Request 2.1

<!-- repeat format -->

### Charter 2 Conclusion

<!-- Summary -->

---

## Adaptive Testing Example

> **Observation that changed the next test**: <!-- Describe what you saw and how it redirected your testing -->

---

## Defect Reports / Observations

### Observation 1: <!-- Title -->

- **Request**: `GET /...`
- **Expected**: <!-- what should happen -->
- **Actual**: <!-- what happened -->
- **Response**:

```json
<!-- excerpt -->
```

- **Impact**: <!-- severity / who is affected -->
- **Classification**: <!-- Confirmed defect / Documentation gap / Hypothesis -->

---

## Gaps and Untested Risks

- <!-- List areas you did not cover and why -->
