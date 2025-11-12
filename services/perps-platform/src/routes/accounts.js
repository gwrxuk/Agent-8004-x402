import { Router } from "express";
import {
  deposit,
  withdraw,
  listAccounts,
  getAccountView
} from "../lib/accounts.js";

export const router = Router();

router.get("/", (_req, res) => {
  res.json({ accounts: listAccounts() });
});

router.get("/:accountId", (req, res, next) => {
  try {
    const account = getAccountView(req.params.accountId);
    res.json({ account });
  } catch (err) {
    next(err);
  }
});

router.post("/:accountId/deposit", (req, res, next) => {
  try {
    const account = deposit(req.params.accountId, req.body?.amount);
    res.json({ account });
  } catch (err) {
    next(err);
  }
});

router.post("/:accountId/withdraw", (req, res, next) => {
  try {
    const account = withdraw(req.params.accountId, req.body?.amount);
    res.json({ account });
  } catch (err) {
    next(err);
  }
});

