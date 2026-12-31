# Smart Contract & Agent Runtime Fail-Closed Circuit Breakers

## Fail-Closed Design Mandate
When an autonomous agent encounters degraded RPC telemetry, stale price feeds, malformed calldata suffixes, or anomalous spend velocity, the runtime must **fail closed** (halt execution and emit a structured diagnostic) rather than falling back to unconstrained defaults.

## Core Circuit Breaker Tripwires

### 1. Hierarchical USDC Spend Velocity Breakers
Enforce three independent monotonic counters inside the local policy supervisor before signing any `EIP-3009` authorization:
- **Per-Call Ceiling (`maxUsdcPerCallAtomic`)**: Hard cap per HTTP `402` challenge (for example `100_000` atomic units = `0.10 USDC` at 6 decimals).
- **Rolling Window Budget (`maxUsdcPerHourAtomic`)**: Sliding-window accumulator across all tool hosts; trips into `COOLDOWN` on breach.
- **Recipient Allowlist & Concentration Cap**: Require explicit approval when a single `payTo` address exceeds its configured share of the session budget.

### 2. Oracle Heartbeat & Slippage Sanity Breakers
- Reject any price or liquidity observation whose `updatedAt` timestamp exceeds `maxHeartbeatAgeSeconds` or whose cross-venue mid-price spread exceeds `maxVenueDivergenceBps`.
- Enforce the positive expected-value gate from the fee-routing specification: abort execution whenever `expectedAlphaBps <= platformFeeBps + estimatedSlippageBps`.
- Clamp integrator fee parameters locally (`platformFeeBps` within `[0, 100]`, fractional fee within `[0.0, 0.01]`) and trip if upstream quote responses exceed those bounds.

### 3. Calldata & Attribution Suffix Integrity Breaker
- Prior to dispatching EVM calldata carrying an **ERC-8021 Schema `0x00`** suffix, verify that:
  1. The trailing 16 bytes match `0x80218021802180218021802180218021`.
  2. The preceding schema byte equals `0x00` and `codesLength` (`1..255`) matches the exact ASCII builder code slice.
  3. Stripping the suffix leaves valid ABI-encoded selector + arguments of length `4 + 32 * k` (or exact dynamic ABI layout).
- Any mismatch aborts broadcast immediately with `CALLDATA_SUFFIX_CORRUPTION`.

### 4. Deterministic Breaker State Machine
```text
CLOSED (normal) --[tripwire breached]--> OPEN (all signing halted, read-only allowed)
OPEN            --[manual / cooled + quorum healthy]--> HALF_OPEN (single dry-run probe)
HALF_OPEN       --[probe verified]-----> CLOSED
HALF_OPEN       --[probe failed]-------> OPEN
```
RPC timeouts, HTTP `5xx` responses, or block-number regressions across redundant endpoints always evaluate as a tripwire breach (`OPEN`).
