import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  const Identity = await ethers.getContractFactory("AgentIdentity");
  const identity = await Identity.deploy();
  await identity.waitForDeployment();

  const Reputation = await ethers.getContractFactory("AgentReputation");
  const reputation = await Reputation.deploy(await identity.getAddress());
  await reputation.waitForDeployment();

  const Validation = await ethers.getContractFactory("AgentValidation");
  const validation = await Validation.deploy();
  await validation.waitForDeployment();

  console.log("AgentIdentity:", await identity.getAddress());
  console.log("AgentReputation:", await reputation.getAddress());
  console.log("AgentValidation:", await validation.getAddress());
}

main().catch((e) => { console.error(e); process.exit(1); });
