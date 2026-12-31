# Zero-Custody MCP Key Isolation & Unsigned Intent Boundaries

## Architectural Principle
Autonomous AI agent tooling exposed over the **Model Context Protocol (MCP)** must enforce a strict cryptographic boundary between **intent construction** (untrusted tool execution context) and **transaction signing** (isolated custody enclave). An MCP server that builds market queries, `x402` payment challenges, or swap quotes never requires access to private signing material.

## Four-Layer Key Isolation Model

| Layer | Trust Zone | Allowed Capabilities | Forbidden Artifacts |
| :--- | :--- | :--- | :--- |
| **1. Prompt & Context** | Untrusted LLM Session | Read public tool schemas, submit search/quote parameters | Raw credentials, seed phrases, session cookies |
| **2. MCP Tool Server** | Sandboxed Read-Only Process (`stdio` / `402` HTTP) | Query verified Knowledge Images, compute unsigned calldata, verify `EIP-3009` receipts | Signing keys, exchange withdrawal permissions, writable wallet keystores |
| **3. Policy Gatekeeper** | Deterministic Local Supervisor | Enforce per-call USDC caps, allowlisted `verifyingContract` addresses, slippage bounds | Arbitrary `eth_sign` or blind hash signing |
| **4. Signer Enclave** | Hardware Wallet / TEE / Isolated Keyring | Sign typed `EIP-712` payloads after policy approval | Unstructured shell or network tool execution |

## Required MCP Server Hardening Controls
1. **Tool Annotation Discipline**: Mark every query, verification, and unsigned quote tool with `readOnlyHint: true`, `destructiveHint: false`, and `openWorldHint` set accurately for local vs external RPC reads.
2. **Environment Scrubbing Before Subprocess Spawn**: When launching MCP servers over `stdio`, pass an explicit allowlisted environment (`PATH`, `HOME`, non-secret endpoint URLs) rather than inheriting ambient shell variables.
3. **Zero-Custody Unsigned Payloads**: Return structured unsigned transaction intents (`chainId`, `to`, `value: "0x0"`, `data`, expected `ERC-8021` attribution suffix) so the caller's policy supervisor can inspect every field prior to signing.
4. **Isolated Revenue & Payout Addresses**: Route `x402` micro-payments and DEX integrator fees (`platformFeeBps`, `LI.FI` fee shares) to dedicated receive-only addresses completely separate from operational hot wallets.
