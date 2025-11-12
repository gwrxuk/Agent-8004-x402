import express from "express";
import dotenv from "dotenv";
import { router as marketsRouter } from "./routes/markets.js";
import { router as accountsRouter } from "./routes/accounts.js";
import { router as ordersRouter } from "./routes/orders.js";
import { router as metricsRouter } from "./routes/metrics.js";
import { startMonitor } from "./lib/monitor.js";

dotenv.config();

const app = express();
app.use(express.json());

startMonitor();

app.use("/v1/markets", marketsRouter);
app.use("/v1/accounts", accountsRouter);
app.use("/v1/orders", ordersRouter);
app.use("/v1/metrics", metricsRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.message?.includes("NOT_FOUND") ? 404 : 400;
  res.status(status).json({ error: err.message || "UNKNOWN_ERROR" });
});

const port = process.env.PORT || 7070;
app.listen(port, () => {
  console.log(`perps platform listening on ${port}`);
});

