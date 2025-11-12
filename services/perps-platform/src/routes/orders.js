import { Router } from "express";
import { submitOrder, listRecentTrades } from "../lib/engine.js";

export const router = Router();

router.get("/trades", (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : 100;
  res.json({ trades: listRecentTrades(limit) });
});

router.post("/", (req, res, next) => {
  try {
    const result = submitOrder({
      accountId: req.body?.accountId,
      marketSymbol: req.body?.marketSymbol,
      side: req.body?.side,
      size: req.body?.size,
      price: req.body?.price,
      leverage: req.body?.leverage
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

