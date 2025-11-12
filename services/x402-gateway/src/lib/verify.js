import { ethers } from "ethers";

export async function verifyPaid(invoiceId, proofTx) {
  if (!proofTx) return false;
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const receipt = await provider.getTransactionReceipt(proofTx);
  if (!receipt || receipt.status !== 1) return false;
  // TODO: 校驗 token 合約、轉入地址、金額、發票關聯
  return true;
}
