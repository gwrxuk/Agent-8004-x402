import express from "express";
import fetch from "cross-fetch";
import dotenv from "dotenv";

dotenv.config();
const GATEWAY = process.env.X402_GATEWAY || "http://localhost:8080/v1/echo";
const app = express();

app.get("/v1/echo", async (req, res) => {
  const q = req.query.q || "empty";
  const url = new URL(GATEWAY);
  url.searchParams.set("q", String(q));
  if (req.query.invoiceId) url.searchParams.set("invoiceId", String(req.query.invoiceId));
  if (req.query.proofTx) url.searchParams.set("proofTx", String(req.query.proofTx));

  const r = await fetch(url.toString());
  res.status(r.status);
  r.headers.forEach((v, k) => res.setHeader(k, v));
  const body = await r.text();
  res.send(body);
});

const port = process.env.PORT || 9090;
app.listen(port, () => console.log("echo agent listening on", port));
