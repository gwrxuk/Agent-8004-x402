import { Router } from "express";
import { getDailyVolumes, getPeakDailyVolume } from "../lib/metrics.js";
import { getMonitorSnapshot } from "../lib/monitor.js";

export const router = Router();

router.get("/daily-volume", (_req, res) => {
  res.json({ dailyVolume: getDailyVolumes() });
});

router.get("/peak-volume", (_req, res) => {
  res.json({
    peak: getPeakDailyVolume(),
    monitor: getMonitorSnapshot()
  });
});

