import { randomUUID } from "node:crypto";
import { state } from "../state.js";

function toNumber(value, { min } = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new Error("INVALID_NUMBER");
  }
  if (min !== undefined && num < min) {
    throw new Error("NUMBER_TOO_SMALL");
  }
  return num;
}

function normalizeSymbol(symbol) {
  if (!symbol || typeof symbol !== "string") {
    throw new Error("INVALID_SYMBOL");
  }
  return symbol.trim().toUpperCase();
}

export function createMarket(payload) {
  const now = new Date().toISOString();
  const symbol = normalizeSymbol(payload.symbol);
  if (state.markets.has(symbol)) {
    throw new Error("MARKET_ALREADY_EXISTS");
  }

  const market = {
    id: payload.id || randomUUID(),
    symbol,
    baseAsset: payload.baseAsset || symbol.replace(/-PERP$/, ""),
    quoteAsset: payload.quoteAsset || "USD",
    maxLeverage: toNumber(payload.maxLeverage ?? 20, { min: 1 }),
    makerFeeBps: toNumber(payload.makerFeeBps ?? 1, { min: 0 }),
    takerFeeBps: toNumber(payload.takerFeeBps ?? 5, { min: 0 }),
    markPrice: payload.initialPrice ? toNumber(payload.initialPrice, { min: 0 }) : null,
    fundingRateBps: payload.fundingRateBps ? Number(payload.fundingRateBps) : 0,
    status: "active",
    createdAt: now,
    updatedAt: now
  };

  state.markets.set(symbol, market);
  return toMarketView(market);
}

export function getMarket(symbol) {
  const normalized = normalizeSymbol(symbol);
  const market = state.markets.get(normalized);
  if (!market) {
    throw new Error("MARKET_NOT_FOUND");
  }
  return market;
}

export function listMarkets() {
  return Array.from(state.markets.values()).map(toMarketView);
}

export function updateMarketMarkPrice(symbol, price) {
  const market = getMarket(symbol);
  const now = new Date().toISOString();
  const next = { ...market, markPrice: price, updatedAt: now };
  state.markets.set(market.symbol, next);
  return next;
}

export function toMarketView(market) {
  return {
    id: market.id,
    symbol: market.symbol,
    baseAsset: market.baseAsset,
    quoteAsset: market.quoteAsset,
    maxLeverage: market.maxLeverage,
    makerFeeBps: market.makerFeeBps,
    takerFeeBps: market.takerFeeBps,
    markPrice: market.markPrice,
    fundingRateBps: market.fundingRateBps,
    status: market.status,
    createdAt: market.createdAt,
    updatedAt: market.updatedAt
  };
}

