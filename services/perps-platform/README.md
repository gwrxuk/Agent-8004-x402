# Perps Platform Service

In-memory perpetual futures matching and risk engine exposing REST endpoints for markets, accounts, orders, and monitoring.

## Development

```bash
cd services/perps-platform
pnpm install
pnpm dev
```

Server listens on `PORT` (defaults to `7070`).

## REST API

- `POST /v1/markets` – create a new perpetual market (fields: `symbol`, `baseAsset`, `quoteAsset`, `maxLeverage`, `makerFeeBps`, `takerFeeBps`, optional `initialPrice`).
- `GET /v1/markets` – list markets.
- `POST /v1/accounts/:accountId/deposit` – deposit collateral into an account.
- `POST /v1/accounts/:accountId/withdraw` – withdraw if sufficient free collateral remains.
- `GET /v1/accounts/:accountId` – fetch account state with margin usage and open positions.
- `POST /v1/orders` – submit immediate-or-cancel order (`accountId`, `marketSymbol`, `side`=`long|short`, `size`, `price`, optional `leverage`).
- `GET /v1/orders/trades?limit=50` – retrieve recent trades.
- `GET /v1/metrics/daily-volume` – aggregated notional volumes per day and per market.
- `GET /v1/metrics/peak-volume` – current peak daily notional (also used by the monitor).

## Monitoring

`metrics` module emits an event when a new all-time peak daily notional volume is observed. `monitor` listens and logs updates while exposing the latest snapshot via `GET /v1/metrics/peak-volume`.

