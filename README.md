# Knolo x402 & Web3 AI Agent Developer Tooling Pack (`Lane 3` · Apache-2.0)

An Apache-2.0 licensed, deterministic **V5 Knowledge Image** and **redacted portable receipt demo** built for the **Knolo Open-Source Challenge (`HiveForensics-AI/knolo-core#294`)** covering issues **#309** (open-license Knowledge Pack with `receipt verify` + `receipt cite`) and **#310** (search-to-share redacted receipt walkthrough).

> **Note**: A receipt is an integrity check (confirming bytes, pin, policy root, and deterministic query replay match). It does not mean a claim is proven.

## Included Technical Guides (4 Sources · 16 Chunks · 0 Findings)

1. `docs/01-x402-eip3009-usdc-settlement.md` — Coinbase `x402` v1 & Circle USDC `EIP-3009` on Base Mainnet (`8453`) & Base Sepolia (`84532`), Keccak-256 vs SHA3-256 pitfall, verified `DOMAIN_SEPARATOR()` snapshots, and replay defense.
2. `docs/02-erc8004-trustless-agent-cards.md` — `ERC-8004` `/.well-known/agent-card.json` discovery & GitHub Pages `.nojekyll` fix.
3. `docs/03-erc8021-base-builder-codes.md` — `ERC-8021` Schema `0x00` backwards-parsed calldata suffix spec & canonical test vectors.
4. `docs/04-dex-integrator-fee-routing.md` — Zero-custody fee routing (`Jupiter platformFeeBps`, `LI.FI integratorFee`, and opt-in Multi-CEX API Broker headers).

## Cryptographic Pins & Verified Receipt

| Field | Verified Value |
| :--- | :--- |
| **Format** | `v5-knowledge-image` (built via `@knolo/box@0.1.2`, exported Apache-2.0) |
| **`byteSha256`** | `933b801cc9dafe71ec277e7ec93eb83ced894030e50a00d9125527b23f2bab9e` |
| **`stateRoot`** | `sha256-d84ca3c09c6461df7607b01d55340c0e66a7342efc004296f40378bb596c6e5a` |
| **`commitDigest`** | `sha256-832b9d2b4680e6d349d6cc32a6be440a520ee3bb16319d91476af6ef62e18645` |
| **Receipt ID** | `qr_475c1ad4a2cd48c5b0f9e46e` (`redactedCaller: true`) |
| **Bundle `bundleSha256`** | `sha256-e9db2d2328ce8607f92b1279116a1b36758beaa2eedf65bd40bee79c67b8352e` |

## Reproduce Verification Locally (Offline, Zero Registry Calls)

```bash
npx -y @knolo/cli@6.2.11 verify dist/skills.v5
npx -y @knolo/cli@6.2.11 receipt verify receipts/x402-web3.receipt.json --pack dist/skills.v5
npx -y @knolo/cli@6.2.11 receipt cite receipts/x402-web3.receipt.json --pack dist/skills.v5
```

## Combined Multi-Lane Submission (`#294`)

- **Lane 1 (Core & Tooling PR)**: [`HiveForensics-AI/knolo-core#4815`](https://github.com/HiveForensics-AI/knolo-core/pull/4815) (`fix(reflex): enforce maxContextAtoms in online MRS subset selection`, `127/127` tests PASS).
- **Lane 3 (Open-License Pack & Redacted Portable Receipt)**: This repository (`Lucas-FManager/knolo-x402-web3-pack`, Apache-2.0).

## License
Apache-2.0 — see [`LICENSE`](./LICENSE).
