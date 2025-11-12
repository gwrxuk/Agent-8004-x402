import EventEmitter from "node:events";
import { state } from "../state.js";

export const metricsEvents = new EventEmitter();

export function recordTradeMetrics({ marketId, notional, timestamp }) {
  const tradeTime = timestamp ? new Date(timestamp) : new Date();
  if (Number.isNaN(tradeTime.valueOf())) {
    throw new Error("INVALID_TIMESTAMP");
  }
  const dayKey = tradeTime.toISOString().slice(0, 10);
  const metricsForDay =
    state.metrics.dailyVolume.get(dayKey) ||
    {
      date: dayKey,
      totalNotional: 0,
      perMarket: new Map()
    };

  metricsForDay.totalNotional += notional;
  const previous = metricsForDay.perMarket.get(marketId) || 0;
  metricsForDay.perMarket.set(marketId, previous + notional);

  state.metrics.dailyVolume.set(dayKey, metricsForDay);

  const peak = state.metrics.peak;
  if (metricsForDay.totalNotional > peak.volume) {
    const breakdown = Object.fromEntries(metricsForDay.perMarket.entries());
    const newPeak = {
      date: metricsForDay.date,
      volume: metricsForDay.totalNotional,
      breakdown
    };
    state.metrics.peak = newPeak;
    metricsEvents.emit("peakUpdated", newPeak);
  }
}

export function getPeakDailyVolume() {
  return state.metrics.peak;
}

export function getDailyVolumes() {
  return Array.from(state.metrics.dailyVolume.values()).map((entry) => ({
    date: entry.date,
    totalNotional: entry.totalNotional,
    perMarket: Object.fromEntries(entry.perMarket.entries())
  }));
}

