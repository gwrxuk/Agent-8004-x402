import fetch from "cross-fetch";
import { ethers } from "ethers";

export class X402Client {
  constructor(signer) {
    this.signer = signer;
  }

  async getJson(url) {
    const r = await fetch(url);
    if (r.status !== 402) return r.json();

    const xpay = r.headers.get("x-payment");
    if (!xpay) throw new Error("402 without X-Payment");
    const invoice = JSON.parse(Buffer.from(xpay, "base64").toString("utf8"));

    const erc20 = new ethers.Contract(invoice.token, [
      "function transfer(address to, uint256 value) returns (bool)"
    ], this.signer);

    const tx = await erc20.transfer(invoice.receiver, invoice.amount);
    await tx.wait();

    const proofUrl = new URL(url);
    proofUrl.searchParams.set("invoiceId", invoice.invoiceId);
    proofUrl.searchParams.set("proofTx", tx.hash);
    const r2 = await fetch(proofUrl.toString());
    if (!r2.ok) throw new Error(`after pay: ${r2.status}`);
    return r2.json();
  }
}
