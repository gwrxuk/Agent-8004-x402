import express from "express";
import dotenv from "dotenv";
import { buildInvoice, toPaymentRequired } from "./lib/invoice.js";
import { verifyPaid } from "./lib/verify.js";

dotenv.config();
const app = express();
app.use(express.json());

app.get("/v1/echo", async (req, res) => {
  const { invoiceId, proofTx } = req.query;
  if (!invoiceId || !(await verifyPaid(invoiceId, proofTx))) {
    const invoice = await buildInvoice({ priceUsdCents: 5, ttlSec: 300 });
    return toPaymentRequired(res, invoice);
  }
  return res.json({ ok: true, data: `echo: ${req.query.q || "empty"}` });
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log("x402 gateway listening on", port));
