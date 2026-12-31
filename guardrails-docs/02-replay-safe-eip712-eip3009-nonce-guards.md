# Replay-Safe EIP-712 & EIP-3009 Nonce Guards for x402 Settlement

## Why EIP-3009 Uses Random 32-Byte Nonces
Unlike sequential EVM account nonces, **EIP-3009** (`transferWithAuthorization` and `receiveWithAuthorization`) indexes authorizations by a 256-bit `bytes32 nonce` per authorizer (`authorizationState(address authorizer, bytes32 nonce)`). This enables concurrent, out-of-order `x402` micro-payments across parallel MCP tool calls without head-of-line blocking, provided both client and facilitator enforce strict replay guards.

## Five Mandatory Replay & Domain Guards

1. **Exact EIP-712 Domain Pinning**
   - Recompute or pin `DOMAIN_SEPARATOR()` per `(chainId, verifyingContract)` before accepting or signing an `X-PAYMENT` header.
   - Reject any payload whose `chainId` or `verifyingContract` deviates from the allowlisted Circle USDC contract (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` on Base `8453`; `0x036CbD53842c5426634e7929541eC2318f3dCF7e` on Base Sepolia `84532`).
   - Always compute `EIP-712` type hashes and selectors with Ethereum **Keccak-256** (`0x01` padding), never NIST FIPS 202 `SHA3-256` (`0x06` padding).

2. **Domain-Separated `bytes32` Nonce Derivation**
   - Generate 32 bytes from a OS CSPRNG (`crypto.randomBytes(32)`) or bind the nonce deterministically via `keccak256(abi.encode(clientRequestId, resourceUri, payTo, value, expiryEpoch))` so an authorization cannot be repurposed across distinct HTTP `402` endpoints.

3. **Bounded Validity Windows (`validAfter` / `validBefore`)**
   - Set `validAfter = now - maxClockSkewSeconds` (typically `30s`) and `validBefore = now + ttlSeconds` (typically `60s` to `300s`).
   - Reject open-ended authorizations (`validBefore == type(uint256).max`) at both the client policy supervisor and the facilitator ingress gate.

4. **Canonical EIP-2 Low-S Signature Enforcement**
   - Enforce `s <= 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0` (`SECP256K1_N / 2`) and `v in {27, 28}` before caching or relaying, preventing malleable duplicate payload hashes for the same `(authorizer, nonce)`.

5. **Atomic Two-Phase `(authorizer, nonce)` Reservation**
   - Reserve `(chainId, verifyingContract, lower(authorizer), lower(nonce))` atomically (`INSERT ... ON CONFLICT DO NOTHING` or single-threaded lock) with state `IN_FLIGHT` before invoking `authorizationState` or broadcasting settlement.
   - Transition to `SETTLED` only after confirmed receipt, or release only after `now >= validBefore` so transient RPC timeouts cannot trigger double- fulfillment of paid API responses.
