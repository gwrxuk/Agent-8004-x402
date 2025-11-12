import { randomUUID } from "node:crypto";
import { state } from "../state.js";
import {
  ensureAccount,
  copyAccount,
  computeMarginUsage,
  commitAccount,
  toAccountView
} from "./accounts.js";
import { getMarket, updateMarketMarkPrice, toMarketView } from "./markets.js";
import { recordTradeMetrics } from "./metrics.js";

const EPSILON = 1e-9;

export function submitOrder({
  accountId,
  marketSymbol,
  side,
  size,
  price,
  leverage
}) {
  if (!accountId) {
    throw new Error("ACCOUNT_ID_REQUIRED");
  }
  const market = getMarket(marketSymbol);
  const direction = normalizeSide(side);
  const numericSize = toPositiveNumber(size);
  const numericPrice = toPositiveNumber(price);
  const effectiveLeverage = normalizeLeverage(
    leverage ?? market.maxLeverage,
    market.maxLeverage
  );

  const now = new Date().toISOString();
  const baseAccount = ensureAccount(accountId);
  const account = copyAccount(accountId);

  const orderSize = numericSize * direction;
  const notional = Math.abs(orderSize) * numericPrice;

  const fee = (notional * market.takerFeeBps) / 10000;
  let realizedPnl = 0;

  const existing = account.positions[market.symbol];

  if (!existing || Math.abs(existing.size) < EPSILON) {
    account.positions[market.symbol] = {
      marketId: market.symbol,
      size: orderSize,
      entryPrice: numericPrice,
      marginRequirement: computeMarginRequirement(
        Math.abs(orderSize),
        numericPrice,
        market.maxLeverage
      ),
      leverage: effectiveLeverage,
      createdAt: now,
      updatedAt: now
    };
  } else {
    const prevSize = existing.size;
    const newSize = prevSize + orderSize;
    const isOpposite = prevSize * orderSize < 0;

    if (isOpposite) {
      const closed = Math.min(Math.abs(orderSize), Math.abs(prevSize));
      const pnlPerUnit = (numericPrice - existing.entryPrice) * Math.sign(prevSize);
      realizedPnl += pnlPerUnit * closed;
    }

    const remainingSize = newSize;
    if (Math.abs(remainingSize) < EPSILON) {
      delete account.positions[market.symbol];
    } else if (!isOpposite || Math.sign(prevSize) === Math.sign(remainingSize)) {
      // Increase exposure in same direction or partially close
      const absPrev = Math.abs(prevSize);
      const absOrder = Math.abs(orderSize);
      const absRemaining = Math.abs(remainingSize);
      let entryPrice = existing.entryPrice;
      if (!isOpposite) {
        entryPrice =
          (existing.entryPrice * absPrev + numericPrice * absOrder) / absRemaining;
      }
      account.positions[market.symbol] = {
        ...existing,
        size: remainingSize,
        entryPrice,
        marginRequirement: computeMarginRequirement(
          absRemaining,
          numericPrice,
          market.maxLeverage
        ),
        leverage: effectiveLeverage,
        updatedAt: now
      };
    } else {
      // Flip direction
      const absRemaining = Math.abs(remainingSize);
      account.positions[market.symbol] = {
        marketId: market.symbol,
        size: remainingSize,
        entryPrice: numericPrice,
        marginRequirement: computeMarginRequirement(
          absRemaining,
          numericPrice,
          market.maxLeverage
        ),
        leverage: effectiveLeverage,
        createdAt: now,
        updatedAt: now
      };
    }
  }

  account.collateral += realizedPnl - fee;
  account.realizedPnl += realizedPnl - fee;
  account.feesPaid += fee;
  account.updatedAt = now;

  if (account.collateral < -EPSILON) {
    throw new Error("ACCOUNT_COLLATERAL_NEGATIVE");
  }

  const marginUsed = computeMarginUsage(account);
  if (marginUsed - account.collateral > EPSILON) {
    throw new Error("INSUFFICIENT_COLLATERAL");
  }

  commitAccount(account);
  const updatedMarket = updateMarketMarkPrice(market.symbol, numericPrice);

  const trade = {
    id: randomUUID(),
    accountId,
    marketId: market.symbol,
    side: side.toLowerCase(),
    size: numericSize,
    direction: direction > 0 ? "long" : "short",
    price: numericPrice,
    notional,
    feePaid: fee,
    realizedPnl,
    timestamp: now
  };

  state.trades.unshift(trade);
  if (state.trades.length > 200) {
    state.trades.pop();
  }

  recordTradeMetrics({
    marketId: market.symbol,
    notional,
    timestamp: now
  });

  return {
    trade,
    account: toAccountView(state.accounts.get(accountId)),
    market: toMarketView(updatedMarket),
    position: state.accounts.get(accountId).positions[market.symbol] || null
  };
}

export function listRecentTrades(limit = 100) {
  return state.trades.slice(0, limit);
}

function normalizeSide(side) {
  const normalized = String(side || "").toLowerCase();
  if (normalized === "buy" || normalized === "long") {
    return 1;
  }
  if (normalized === "sell" || normalized === "short") {
    return -1;
  }
  throw new Error("INVALID_SIDE");
}

function toPositiveNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error("INVALID_NUMBER");
  }
  return num;
}

function normalizeLeverage(value, maxLeverage) {
  const lev = Number(value);
  if (!Number.isFinite(lev) || lev <= 0) {
    throw new Error("INVALID_LEVERAGE");
  }
  if (lev > maxLeverage) {
    return maxLeverage;
  }
  return lev;
}

function computeMarginRequirement(size, price, maxLeverage) {
  if (size < EPSILON) {
    return 0;
  }
  return (size * price) / maxLeverage;
}

