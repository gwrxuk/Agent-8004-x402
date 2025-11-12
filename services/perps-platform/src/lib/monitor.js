import { metricsEvents, getPeakDailyVolume } from "./metrics.js";

let started = false;
let latestPeak = getPeakDailyVolume();

export function startMonitor() {
  if (started) {
    return;
  }
  started = true;
  metricsEvents.on("peakUpdated", (peak) => {
    latestPeak = peak;
    console.log(
      `[perps-monitor] new peak daily notional ${peak.volume.toFixed(
        2
      )} recorded on ${peak.date}`
    );
  });
}

export function getMonitorSnapshot() {
  return latestPeak;
}

