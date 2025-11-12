export const state = {
  markets: new Map(),
  accounts: new Map(),
  trades: [],
  metrics: {
    dailyVolume: new Map(),
    peak: {
      date: null,
      volume: 0,
      breakdown: {}
    }
  }
};

