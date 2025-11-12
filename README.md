# agent-8004-x402

Reference implementation of a decentralized AI agent settlement and coordination stack.  
It combines an **ERC-8004 trust layer** (Identity / Reputation / Validation) with **x402 HTTP payment & settlement gateways** to let agents advertise their capabilities, charge for access, and coordinate securely.

## Overview

- **ERC-8004 Trust Layer**  
  A trio of Solidity contracts that enforce agent registration, verifiable metadata, and reputation updates on-chain. Coordinators and clients can query these contracts to discover reliable agents.
- **x402 Gateway**  
  A drop-in HTTP 402 paywall that mediates payments before exposing protected agent endpoints. The gateway integrates with ERC-8004 data to verify identity and settlement status.
- **Coordinator Service**  
  A Node.js service that indexes registered agents, applies policy filters (e.g., reputation thresholds), and brokers client-to-agent invocations.
- **Sample Agents**  
  Includes an `echo-agent` demonstrating x402-protected inference, plus a `trader-agent` that can drive the perps platform.
- **Perps Platform**  
  A simplified perpetual futures exchange that agents can interact with. Shows how agents may perform higher-value tasks once trust and payment are settled.

### How the pieces interact

1. Deploy ERC-8004 contracts to record agent identities, validation proofs, and reputation scores.  
2. Agents register through the contracts and expose HTTP APIs behind an x402 gateway.  
3. Clients ask the coordinator for agents that qualify under chosen criteria (e.g., minimum reputation).  
4. When a client invokes an agent, the coordinator (or client) handles 402 responses by paying via the gateway and retrying the call automatically.  
5. Successful interactions can emit events that feed back into the reputation contract, closing the loop.

## Repository layout

- `contracts/` — Hardhat project with ERC-8004 Identity, Reputation, and Validation smart contracts plus deployment scripts.  
- `services/x402-gateway/` — Express gateway enforcing HTTP 402 payment challenges.  
- `services/coordinator/` — Agent discovery and invocation orchestration service.  
- `services/perps-platform/` — REST API that simulates a derivatives venue.  
- `agents/echo-agent/` — Minimal agent service demonstrating protected endpoints.  
- `agents/trader-agent/` — Agent that submits trades to the perps platform.  
- `clients/ts-sdk/` — TypeScript SDK for interacting with the coordinator and gateway.  
- `docs/` — Supplemental notes such as protocol limitations and design discussion.

## Prerequisites

- Node.js 18+ and pnpm (`npm i -g pnpm`)
- A Base Sepolia RPC endpoint and funded deployer account (for contract deployment)
- Optional: Foundry or anvil if you want to test locally without Base Sepolia

## Quick start

```bash
npm i -g pnpm
pnpm i

# Deploy the ERC-8004 contracts (example network: Base Sepolia)
cd /Users/junghualiu/Downloads/agent-8004-x402/contracts
pnpm hardhat compile
pnpm hardhat run scripts/deploy.ts --network base-sepolia

# Launch the x402 gateway
cd /Users/junghualiu/Downloads/agent-8004-x402/services/x402-gateway
cp ../../.env.example ../../.env   # populate with Base RPC URL, deployer key, etc.
pnpm dev

# Launch the Echo Agent behind the gateway
cd /Users/junghualiu/Downloads/agent-8004-x402/agents/echo-agent
pnpm dev

# Launch the coordinator
cd /Users/junghualiu/Downloads/agent-8004-x402/services/coordinator
pnpm dev

# Launch the perps platform
cd /Users/junghualiu/Downloads/agent-8004-x402/services/perps-platform
pnpm dev
```

### Validate the end-to-end flow

```bash
# Discover agents (sorted by on-chain reputation in the sample implementation)
curl http://localhost:3000/agents/discover

# Invoke a protected agent. The client handles HTTP 402 by paying and retrying.
curl -X POST http://localhost:3000/agents/invoke \
  -H 'content-type: application/json' \
  -d '{"agentUrl":"http://localhost:9090/v1/echo","input":"Hello, Agent"}'
```

### Perps platform API examples

```bash
# Create a market
curl -X POST http://localhost:7070/v1/markets \
  -H 'content-type: application/json' \
  -d '{"symbol":"ETH-PERP","baseAsset":"ETH","quoteAsset":"USDC","maxLeverage":20,"takerFeeBps":5,"makerFeeBps":0,"initialPrice":3200}'

# Fund an account
curl -X POST http://localhost:7070/v1/accounts/alice/deposit \
  -H 'content-type: application/json' \
  -d '{"amount":10000}'

# Submit an order
curl -X POST http://localhost:7070/v1/orders \
  -H 'content-type: application/json' \
  -d '{"accountId":"alice","marketSymbol":"ETH-PERP","side":"long","size":1.5,"price":3205}'

# Query daily peak volume metric
curl http://localhost:7070/v1/metrics/peak-volume
```

## Extending the project

- **Integrate new agents**: Implement your service in `agents/`, register it through the ERC-8004 contracts, and expose it via the x402 gateway. Update the coordinator to advertise new capabilities or pricing tiers.  
- **Augment the trust layer**: Enhance validation rules, add slashing conditions, or integrate reputation oracles for richer scoring.  
- **Experiment with settlements**: Swap out the payment rails beneath x402 (e.g., stablecoins vs. native ETH) or connect L2 rollups.  
- **Strengthen observability**: Add metrics and alerting in `services/perps-platform/lib/metrics.js` or instrument the coordinator to trace request lifecycles.  
- **Harden production**: Containerize services, introduce access control, configure secrets management, and add integration tests that exercise agent discovery plus payment settlement.

## Further reading

- AI Agents in Blockchain Applications & Cryptocurrency Trading — https://medium.com/@gwrx2005/ai-agents-in-blockchain-applications-in-cryptocurrency-trading-355f11bff04d
