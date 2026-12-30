# Zero-Custody DEX & Cross-Chain Integrator Fee Routing

## Permissionless On-Chain Developer Monetization Rails
Developer tools, wallets, and MCP servers can earn sustainable fees without custodying user funds:

1. **Solana — Jupiter Swap API v2 (`platformFeeBps`)**
   - Clamp `platformFeeBps` strictly to `[0, 100]` bps (0%–1%).
   - Route fees directly to the integrator's Solana `feeAccount`.
   - Enforce a fail-closed EV margin gate whenever alpha estimates exist: `expected_alpha_bps > platform_fee_bps + slippage_bps`.

2. **Cross-Chain EVM + Solana — LI.FI (`integrator` + `fee`)**
   - Pass `integrator` identifier and fractional `fee` ratio clamped to `[0.0, 0.01]` on `/v1/quote`.

3. **Opt-In Multi-CEX API Broker Attribution**
   - Bitget: HTTP header `X-CHANNEL-API-CODE`
   - OKX V5 Agent TradeKit: order parameter `tag` (strictly 1–16 alphanumeric characters)
   - Bybit V5 Broker: HTTP header `Referer`
   - Binance Link: HTTP header `X-MBX-API-BROKER-ID`
   - Leave headers empty when env vars are unset to avoid interfering with live trading keys.
