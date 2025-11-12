# Why Current On-Chain Perpetual Futures Often Fail

This note summarises the most common structural issues observed in deployed on-chain perpetual futures (perps) protocols and explains how they map to the design choices made for the local `perps-platform` service in this repository.

## 1. Latency, Liquidity, and Inventory Risk

- **Fragmented Liquidity:** On-chain order books suffer from thin depth and wide spreads because market makers cannot continuously stream quotes without incurring high gas costs. The resulting slippage compounds during volatile periods, forcing makers to withdraw or widen spreads.
- **Slow Cancel/Replace:** Block finality times are orders of magnitude slower than CeFi, exposing liquidity providers to adverse selection. Makers that cannot cancel stale quotes in time frequently unwind at a loss, eroding incentive to provide liquidity.
- **Inventory Risk Without Hedging:** Hedging inventory on-chain is slow and expensive. When makers accumulate exposure, they often cannot delta-hedge quickly enough, so they either quit providing quotes or price risk aggressively, reducing venue competitiveness.

## 2. Oracle Dependencies and Manipulation

- **Single-Source Oracles:** Many perps rely on a single oracle feed (e.g., a TWAP from a DEX pool). Attackers can manipulate the reference price temporarily, triggering liquidations or unfair fills.
- **Latency vs. Freshness:** Lower latency oracles are more expensive and harder to decentralise. High-latency oracles reduce manipulation risk but lag real prices, causing unfair liquidations or missed margin calls.
- **Cost of Robustness:** Secure oracle designs (multi-source, medianised, with commit-reveal) increase complexity and gas costs, making the protocol expensive or slow to update.

## 3. Funding Rate Instability

- **Discrete Funding Windows:** On-chain funding often clears at discrete intervals due to gas constraints. During fast moves, imbalances remain unresolved, causing directional skew and promoting toxic flow as traders time funding events.
- **Governance-Tuned Parameters:** Funding caps, clamps, and interest rates are frequently governance parameters that lag market conditions. Misconfigured settings can lead to runaway exposure or unfair transfers between longs and shorts.

## 4. Liquidation and Risk Management Gaps

- **Keepers and Incentives:** Liquidations rely on third-party keepers. When network congestion spikes, keepers fail to liquidate in time, causing bad debt that must be socialised.
- **Capital Inefficient Margining:** Protocols often apply static maintenance margin requirements that fail to scale with volatility. Traders can lever up aggressively during quiet periods and blow through buffers when volatility reverts.
- **Cross-Margin Complexity:** Implementing robust cross-margin with portfolio offsets is compute-intensive on-chain. Many protocols settle for isolated margin per market, fragmenting capital and reducing competitiveness.

## 5. UX Friction and Cost Structure

- **Gas Costs:** Each interaction (place order, cancel, adjust margin) incurs gas fees, making active management prohibitively expensive for smaller traders.
- **Reverts and MEV:** Transactions can revert due to price movement within the block, and MEV bots may sandwich orders, further degrading fills and user trust.

## 6. Governance and Upgrade Constraints

- **Slow Response:** Upgrades often require governance votes with long timelocks. Protocols cannot react quickly to new market conditions or threats.
- **Composable Risk:** Integrations with other DeFi protocols inherit external risk (e.g., lending pools used for margin can suffer insolvency, cascading into perps).

## Mitigations Reflected in `perps-platform`

| Failure Mode | Local Mitigation Strategy |
| --- | --- |
| Latency and liquidity | The local engine keeps an in-memory matching model with instant fills to focus on risk logic rather than matching latency. |
| Oracle brittleness | The service accepts trade prices directly in requests, allowing integration tests to stub deterministic oracles. |
| Funding instability | Funding is abstracted for now; future iterations can simulate continuous funding in-memory without gas constraints. |
| Liquidation gaps | Risk checks happen synchronously on each order (`submitOrder`) with explicit collateral and margin accounting. |
| Capital inefficiency | Accounts track margin usage vs. collateral, making it easier to experiment with cross-margin logic without on-chain limits. |
| Governance drag | Configuration is code-driven, enabling rapid iteration during local testing before committing to on-chain parameters. |

While these mitigations are purely off-chain and for simulation/test purposes, they illustrate how much engineering effort is needed to overcome structural shortcomings of existing on-chain deployments.

