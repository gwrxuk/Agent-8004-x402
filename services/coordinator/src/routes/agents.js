import { Router } from "express";
import { listAgents } from "../lib/registry.js";
import { fetchWith402 } from "../lib/pay.js";

export const router = Router();

router.get("/discover", async (req, res) => {
  const agents = await listAgents({
    identity: process.env.IDENTITY,
    reputation: process.env.REPUTATION,
    rpc: process.env.RPC_URL
  });
  res.json({ agents });
});

router.post("/invoke", async (req, res) => {
  const { agentUrl, input } = req.body || {};
  const result = await fetchWith402(`${agentUrl}?q=${encodeURIComponent(input || "")}`);
  res.json({ result });
});
