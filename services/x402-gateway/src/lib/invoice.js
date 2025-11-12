import { randomUUID } from "crypto";

export async function buildInvoice(opts) {
  const tokenDecimals = 6;
  const amount = BigInt(opts.priceUsdCents) * 10n ** BigInt(tokenDecimals);
  return {
    version: "x402-1",
    chainId: Number(process.env.CHAIN_ID || 84532),
    token: process.env.USDC_ADDRESS,
    amount: amount.toString(),
    receiver: process.env.MERCHANT,
    invoiceId: randomUUID(),
    expiry: Math.floor(Date.now() / 1000) + (opts.ttlSec || 300),
    memo: "echo-api"
  };
}

export function toPaymentRequired(res, invoice) {
  res.setHeader("X-Payment", Buffer.from(JSON.stringify(invoice)).toString("base64"));
  res.status(402).json({ error: "Payment Required", invoiceId: invoice.invoiceId, chainId: invoice.chainId });
}
