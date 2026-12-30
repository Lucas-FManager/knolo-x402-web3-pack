# ERC-8004 Trustless Agent Cards & Static HTTPS Discovery

## Purpose
**ERC-8004** (`https://eips.ethereum.org/EIPS/eip-8004#registration-v1`) standardizes how autonomous AI agents advertise:
1. **Identity**: machine-readable manifest at `/.well-known/agent-card.json`
2. **Reputation**: verifiable settlement receipt format (`X-PAYMENT-RESPONSE`)
3. **Validation**: cryptographic proofs (such as Zero-Disclosure Walk-Forward OOS Merkle roots)

## Required Static Hosting Fix on GitHub Pages
By default, GitHub Pages runs Jekyll, which **silently ignores dot-prefixed directories** such as `.well-known/`, returning `HTTP 404` for automated ERC-8004 crawlers.

**Fix**: Commit an empty `docs/.nojekyll` file alongside `docs/.well-known/agent-card.json`.

## Recommended Safety Invariants to Declare
- `apiWithdrawalPermissionsEnabled: false`
- `publicX402WriteToolsAllowed: false` (expose strictly `readOnlyHint: true` tools over unauthenticated HTTP 402 endpoints)
- Explicit `paymentAddresses` isolating contest/revenue wallets from primary exchange accounts.
