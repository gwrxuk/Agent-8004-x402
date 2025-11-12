import { ethers } from "ethers";

export async function listAgents(cfg) {
  const provider = new ethers.JsonRpcProvider(cfg.rpc);
  const idc = new ethers.Contract(cfg.identity, [
    "function nextId() view returns (uint256)",
    "function ownerOf(uint256) view returns (address)",
    "function tokenURI(uint256) view returns (string)",
    "function controllerOf(uint256) view returns (address)"
  ], provider);

  const rep = new ethers.Contract(cfg.reputation, [
    "function score(uint256) view returns (uint8)"
  ], provider);

  const nextId = await idc.nextId();
  const out = [];
  for (let i = 1n; i < nextId; i++) {
    try {
      const [owner, uri, controller, s] = await Promise.all([
        idc.ownerOf(i), idc.tokenURI(i), idc.controllerOf(i), rep.score(i)
      ]);
      out.push({ id: i.toString(), owner, controller, uri, score: Number(s) });
    } catch {}
  }
  return out.sort((a,b)=>b.score - a.score);
}
