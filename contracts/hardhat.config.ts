import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.26",
    settings: { optimizer: { enabled: true, runs: 200 } }
  },
  networks: {
    "base-sepolia": {
      url: process.env.RPC_URL || "",
      accounts: process.env.USER_KEY ? [process.env.USER_KEY] : []
    }
  }
};

export default config;
