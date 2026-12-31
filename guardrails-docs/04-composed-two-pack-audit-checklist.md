# Composed Two-Pack Operational Checklist (x402 Protocol + Security Guardrails)

## Purpose of Two-Pack Composition
This derived pack (`dist/agent-security-guardrails.v5`) pairs with the upstream protocol reference pack (`dist/skills.v5`) via `knolo compose` and `knolo attest` (`statement: "cited"`). Both V5 Knowledge Images preserve their independent `stateRoot` pins while `compositionRoot` cryptographically binds the citation relationship offline.

## Cross-Pack Pre-Deployment Verification Matrix

| Upstream Protocol Requirement (`dist/skills.v5`) | Paired Security Guardrail (`dist/agent-security-guardrails.v5`) | Fail-Closed Verification Check |
| :--- | :--- | :--- |
| `x402` + `EIP-3009` Circle USDC on Base (`8453` / `84532`) with Keccak-256 `DOMAIN_SEPARATOR` | Replay-safe `(authorizer, nonce)` atomic reservation, EIP-2 low-`s`, bounded `validBefore` | Reject duplicate `bytes32` nonces, `SHA3-256` domain mismatches, and unbounded expiry timestamps |
| `ERC-8004` `/.well-known/agent-card.json` with GitHub Pages `.nojekyll` | Zero-custody MCP key isolation (`readOnlyHint: true`, `publicX402WriteToolsAllowed: false`) | Refuse startup if writable wallet credentials or withdrawal-enabled API keys exist in the MCP process env |
| `ERC-8021` Schema `0x00` backwards-parsed `0x8021...` calldata suffix | Calldata & attribution suffix integrity breaker (`CALLDATA_SUFFIX_CORRUPTION`) | Halt signing if trailing marker, schema byte `0x00`, or `codesLength` byte disagrees with ABI payload bounds |
| Zero-custody DEX/CEX integrator fee rails (`platformFeeBps <= 100`, `LI.FI <= 0.01`) | Spend velocity & EV margin circuit breaker (`expectedAlphaBps > feeBps + slippageBps`) | Trip breaker to `OPEN` on stale oracle heartbeats, fee cap violations, or negative net-EV quotes |

## Portable Receipt & Privacy Discipline
- Query each mounted V5 Knowledge Image (`skills` and `guardrails`) over `@knolo/mcp` and export a dedicated `knolo-receipt-bundle-v1` per search so every printed receipt corresponds directly to the pack and hits it documents.
- Pass `--redact` during `knolo receipt export` before sharing receipts publicly: `--redact` removes `caller` and `recordDigest` (`redacted: { "caller": true }`) while preserving deterministic `queryResult` and `authorization` replay.
- **Privacy Warning**: Search terms remain in `receipt.query` and `receipt.queryResult.plan` because the query plan is part of the cryptographic replay check. **If the question itself is confidential, do not share the receipt.**
