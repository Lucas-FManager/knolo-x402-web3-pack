# Coinbase x402 v1 & Circle USDC EIP-3009 Settlement on Base

## Overview
The **x402** protocol revives HTTP `402 Payment Required` so autonomous AI agents can pay per API or MCP tool call in **USDC** without API keys, subscriptions, or gas balances on the caller side.

## Network Parameters (Verified On-Chain)
| Network | CAIP-2 | Chain ID | Circle USDC Contract | Token `name()` | `version()` |
| :--- | :--- | ---: | :--- | :--- | :--- |
| Base Mainnet | `eip155:8453` | `8453` | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | `"USD Coin"` | `"2"` |
| Base Sepolia | `eip155:84532` | `84532` | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` | `"USDC"` | `"2"` |

## Critical Implementation Pitfall: Keccak-256 vs NIST SHA3-256
Python's `hashlib.sha3_256` implements **NIST FIPS 202 SHA3-256** (padding byte `0x06`), NOT **Ethereum Keccak-256** (padding byte `0x01`). Using `sha3_256` breaks every EIP-712 `DOMAIN_SEPARATOR()` and function selector hash:
- `name()`: `0x06fdde03`
- `version()`: `0x54fd4d50`
- `DOMAIN_SEPARATOR()`: `0x3644e515`
- `authorizationState(address,bytes32)`: `0xe94a0102`
- `transferWithAuthorization`: `0xe3ee160e`

## Verified `DOMAIN_SEPARATOR()` Snapshots
- Base Mainnet (`8453`, Block `#77016022`): `0x02fa7265e7c5d81118673727957699e4d68f74cd74b7db77da710fe8a2c7834f`
- Base Sepolia (`84532`, Block `#78358567`): `0x71f17a3b2ff373b803d70a5a07c046c1a2bc8e89c09ef722fcb047abe94c9818`

## Replay Defense Requirements
1. Track `(authorizer, nonce)` pairs in a bounded LRU/DB store and reject duplicate `X-PAYMENT` payloads.
2. Enforce `validAfter < now < validBefore` and EIP-2 low-S ECDSA signature bounds (`s <= SECP256K1_N // 2`).
3. Verify `authorizationState(authorizer, nonce) == false` on-chain before accepting settlement.
