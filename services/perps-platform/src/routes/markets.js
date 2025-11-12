import { Router } from "express";
import { createMarket, listMarkets, toMarketView, getMarket } from "../lib/markets.js";

export const router = Router();

router.get("/", (_req, res) => {
  res.json({ markets: listMarkets() });
});

router.get("/:symbol", (req, res, next) => {
  try {
    const market = toMarketView(getMarket(req.params.symbol));
    res.json({ market });
  } catch (err) {
    next(err);
  }
});

router.post("/", (req, res, next) => {
  try {
    const market = createMarket(req.body || {});
    res.status(201).json({ market });
  } catch (err) {
    next(err);
  }
});

