# Knolo x402 & Web3 AI Agent Two-Pack Compose-and-Attest + Redacted Receipt Demo (`Lane 3` · Apache-2.0)

Two complementary, Apache-2.0 licensed, deterministic **V5 Knowledge Images**, an offline **two-pack composition & citation attestation sidecar**, and **redacted portable query receipt bundles** built for the **Knolo Open-Source Challenge (`HiveForensics-AI/knolo-core#294`)** covering:

- **`#308` — Richer compose-and-attest demo with two open packs**: Derived pack (`dist/agent-security-guardrails.v5`) cites upstream protocol pack (`dist/skills.v5`) via `knolo compose` and `knolo attest` (`statement: "cited"`) without mutating either pack's `stateRoot`, and fails closed (`COMPOSITION_DIGEST_MISMATCH`) if any member byte is altered.
- **`#309` — Open-license Knowledge Packs with `receipt verify` and `receipt cite`**: Both V5 images are built from original Apache-2.0 technical guides via `@knolo/box@0.1.2` (`findings: []`) and verified/cited offline via `@knolo/cli@6.2.11`.
- **`#310` — Search-to-share receipt walkthrough with caller redaction**: Queries both mounted packs over `@knolo/mcp@0.2.4` (`knolo_search`), exports separate per-pack portable bundles with `--redact` (`caller` and `recordDigest` omitted, `redacted: { "caller": true }`), replays `queryResult` and `authorization` offline, and fails closed if anyone alters or hides `receipt.query`.

> **Integrity & Privacy Notes**:
> - **Receipt Scope**: A receipt is an integrity check confirming image bytes, `stateRoot`, `policyRoot`, and deterministic query replay match. It does not mean a claim is proven.
> - **Redaction Warning (`#310`)**: Passing `--redact` omits `caller` and `recordDigest`, while search terms remain in `receipt.query` and `receipt.queryResult.plan` as part of the cryptographic replay proof. **If the question itself is confidential, do not share the receipt.**

---

## 1. Included Apache-2.0 Knowledge Packs (`0` Pre-Publish Findings)

### Pack A (Upstream Protocol Reference): `dist/skills.v5` (4 Guides · 16 Chunks · 18,686 Bytes)
1. `docs/01-x402-eip3009-usdc-settlement.md` — Coinbase `x402` v1 & Circle USDC `EIP-3009` on Base Mainnet (`8453`) & Base Sepolia (`84532`), Keccak-256 (`0x01`) vs NIST SHA3-256 (`0x06`) pitfall, verified `DOMAIN_SEPARATOR()` snapshots, and replay defense.
2. `docs/02-erc8004-trustless-agent-cards.md` — `ERC-8004` `/.well-known/agent-card.json` discovery & GitHub Pages `.nojekyll` static hosting fix.
3. `docs/03-erc8021-base-builder-codes.md` — `ERC-8021` Schema `0x00` backwards-parsed `0x80218021802180218021802180218021` calldata suffix spec & canonical test vectors.
4. `docs/04-dex-integrator-fee-routing.md` — Zero-custody fee routing (`Jupiter platformFeeBps <= 100`, `LI.FI fee <= 0.01`, and opt-in Multi-CEX API Broker headers).

### Pack B (Derived Security Guardrails): `dist/agent-security-guardrails.v5` (4 Guides · 18 Chunks · 26,402 Bytes)
1. `guardrails-docs/01-zero-custody-mcp-key-isolation.md` — Four-layer MCP trust isolation separating unsigned intent construction (`readOnlyHint: true`) from signer enclaves.
2. `guardrails-docs/02-replay-safe-eip712-eip3009-nonce-guards.md` — Exact EIP-712 domain pinning, CSPRNG/domain-bound `bytes32` nonces, `validAfter`/`validBefore` windows, EIP-2 low-`s`, and atomic two-phase `(authorizer, nonce)` `IN_FLIGHT` reservation.
3. `guardrails-docs/03-smart-contract-fail-closed-circuit-breakers.md` — Hierarchical USDC velocity caps, oracle heartbeat & positive-EV gates, `CALLDATA_SUFFIX_CORRUPTION` checks, and `CLOSED -> OPEN -> HALF_OPEN` breaker state machines.
4. `guardrails-docs/04-composed-two-pack-audit-checklist.md` — Cross-pack operational checklist pairing `dist/skills.v5` protocol invariants with `dist/agent-security-guardrails.v5` fail-closed controls.

---

## 2. Cryptographic Pins, Composition Roots & Redacted Receipts

| Artifact | Field | Verified Digest / Identifier |
| :--- | :--- | :--- |
| **Pack A (`dist/skills.v5`)** | `byteSha256` | `933b801cc9dafe71ec277e7ec93eb83ced894030e50a00d9125527b23f2bab9e` |
| **Pack A (`dist/skills.v5`)** | `stateRoot` | `sha256-d84ca3c09c6461df7607b01d55340c0e66a7342efc004296f40378bb596c6e5a` |
| **Pack A (`dist/skills.v5`)** | `commitDigest` | `sha256-832b9d2b4680e6d349d6cc32a6be440a520ee3bb16319d91476af6ef62e18645` |
| **Pack B (`dist/agent-security-guardrails.v5`)** | `byteSha256` | `59e99ceba52ca7a1cec8ec64ed5229bf251d78ad0f2213d8ba6619c4ae953956` |
| **Pack B (`dist/agent-security-guardrails.v5`)** | `stateRoot` | `sha256-f46fc97fe14fede13023e1d807438044c255217aeed9ac8c5539f59a7894af8a` |
| **Pack B (`dist/agent-security-guardrails.v5`)** | `commitDigest` | `sha256-150188fb3cc81dd8ab01da9cbc1d138984738a6d366aea1d59ea007d7d13f90f` |
| **Composition (`composition/composition.json`)** | `compositionRoot` | `sha256-4900a456f8ca9acc6d2dea985037c7284c4de9cbddf655e5d00ed4a3febf183a` |
| **Attestation (`composition/attestation.json`)** | `attestationRoot` | `sha256-d87f449be85deaa5b6ee453d18967d2e00489457394e1cf842f67268f731ada1` (`statement: "cited"`) |
| **Receipt A (`receipts/x402-web3.receipt.json`)** | `receiptId` / `bundleSha256` | `qr_475c1ad4a2cd48c5b0f9e46e` / `sha256-e9db2d2328ce8607f92b1279116a1b36758beaa2eedf65bd40bee79c67b8352e` |
| **Receipt B (`receipts/agent-security-guardrails.receipt.json`)** | `receiptId` / `bundleSha256` | `qr_9ecf924325524b36be3bd95d` / `sha256-dc977508c17013c4943cccba70c4886ecdb80e1767112ab56832271894b97adf` |

---

## 3. Offline Verification Commands & Verbatim CLI Outputs (`@knolo/cli@6.2.11`)

Run every verification offline (zero registry calls) or run the full automated 4-test walkthrough suite:

```bash
node --test scripts/verify-two-pack-walkthrough.mjs
```

### 3.1 Verify Both V5 Knowledge Images
```bash
$ npx -y @knolo/cli@6.2.11 verify dist/skills.v5
{
  "verified": true,
  "format": "v5-knowledge-image",
  "version": 5,
  "stateRoot": "sha256-d84ca3c09c6461df7607b01d55340c0e66a7342efc004296f40378bb596c6e5a",
  "commitDigest": "sha256-832b9d2b4680e6d349d6cc32a6be440a520ee3bb16319d91476af6ef62e18645"
}

$ npx -y @knolo/cli@6.2.11 verify dist/agent-security-guardrails.v5
{
  "verified": true,
  "format": "v5-knowledge-image",
  "version": 5,
  "stateRoot": "sha256-f46fc97fe14fede13023e1d807438044c255217aeed9ac8c5539f59a7894af8a",
  "commitDigest": "sha256-150188fb3cc81dd8ab01da9cbc1d138984738a6d366aea1d59ea007d7d13f90f"
}
```

### 3.2 Verify Two-Pack Composition & Citation Attestation (`refs #308`)
```bash
$ npx -y @knolo/cli@6.2.11 compose verify composition
VERIFIED

$ npx -y @knolo/cli@6.2.11 attest verify composition/attestation.json --composition composition
VERIFIED
```

### 3.3 Verify & Cite Redacted Receipt A (`dist/skills.v5`, `refs #309, #310`)
```bash
$ npx -y @knolo/cli@6.2.11 receipt verify receipts/x402-web3.receipt.json --pack dist/skills.v5
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_475c1ad4a2cd48c5b0f9e46e",
  "byteSha256": "933b801cc9dafe71ec277e7ec93eb83ced894030e50a00d9125527b23f2bab9e",
  "stateRoot": "sha256-d84ca3c09c6461df7607b01d55340c0e66a7342efc004296f40378bb596c6e5a",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}

$ npx -y @knolo/cli@6.2.11 receipt cite receipts/x402-web3.receipt.json --pack dist/skills.v5
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-e9db2d2328ce8607f92b1279116a1b36758beaa2eedf65bd40bee79c67b8352e",
  "pack": {
    "byteSha256": "933b801cc9dafe71ec277e7ec93eb83ced894030e50a00d9125527b23f2bab9e",
    "stateRoot": "sha256-d84ca3c09c6461df7607b01d55340c0e66a7342efc004296f40378bb596c6e5a"
  }
}
```

### 3.4 Verify & Cite Redacted Receipt B (`dist/agent-security-guardrails.v5`, `refs #309, #310`)
```bash
$ npx -y @knolo/cli@6.2.11 receipt verify receipts/agent-security-guardrails.receipt.json --pack dist/agent-security-guardrails.v5
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_9ecf924325524b36be3bd95d",
  "byteSha256": "59e99ceba52ca7a1cec8ec64ed5229bf251d78ad0f2213d8ba6619c4ae953956",
  "stateRoot": "sha256-f46fc97fe14fede13023e1d807438044c255217aeed9ac8c5539f59a7894af8a",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}

$ npx -y @knolo/cli@6.2.11 receipt cite receipts/agent-security-guardrails.receipt.json --pack dist/agent-security-guardrails.v5
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-dc977508c17013c4943cccba70c4886ecdb80e1767112ab56832271894b97adf",
  "pack": {
    "byteSha256": "59e99ceba52ca7a1cec8ec64ed5229bf251d78ad0f2213d8ba6619c4ae953956",
    "stateRoot": "sha256-f46fc97fe14fede13023e1d807438044c255217aeed9ac8c5539f59a7894af8a"
  }
}
```

---

## 4. Entrant, License & AI Disclosure

- **Human Entrant**: `@Lucas-FManager` (Nguyen Cat Luong), submitting as part of [`HiveForensics-AI/knolo-core#294`](https://github.com/HiveForensics-AI/knolo-core/issues/294) (`refs #308, #309, #310`).
- **Open License**: Apache-2.0 — all markdown guides, scripts, composed sidecar records, Knowledge Images, and redacted receipt bundles in this repository are original work licensed under [Apache-2.0](./LICENSE).
- **AI Assistance Disclosure**: AI-assisted authoring and verification tooling were used to draft the technical guides, build and export the V5 Knowledge Images with `@knolo/box@0.1.2`, run the two-mount `@knolo/mcp@0.2.4` and `@knolo/cli@6.2.11` composition/redaction checks, and verify all offline test assertions locally. The human entrant reviewed and stands behind all submitted artifacts under Apache-2.0.
