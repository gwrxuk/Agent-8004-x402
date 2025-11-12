import { X402Client } from "../../../clients/ts-sdk/src/index.js";
import { ethers } from "ethers";

export async function fetchWith402(url) {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const signer = new ethers.Wallet(process.env.USER_KEY, provider);
  const c = new X402Client(signer);
  return c.getJson(url);
}
