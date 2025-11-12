# agent-8004-x402

去中心化 AI 代理（Agent）結算與協調基礎設施範例專案。  
核心包含 **ERC‑8004 信任層（Identity / Reputation / Validation）** 與 **x402（HTTP 402 支付/結算）**。

## 快速開始

```bash
npm i -g pnpm
pnpm i

# 部署合約（Base Sepolia 範例）
cd contracts
pnpm hardhat compile
pnpm hardhat run scripts/deploy.ts --network base-sepolia

# 啟動 x402 gateway
cd ../services/x402-gateway
cp ../../.env.example ../../.env   # 回填你的 RPC/地址
pnpm dev

# 啟動 Echo Agent（受 x402 保護）
cd ../../agents/echo-agent
pnpm dev

# 啟動協調器
cd ../../services/coordinator
pnpm dev

# 啟動 Perps Platform
cd ../../services/perps-platform
pnpm dev
```

### 測試
```bash
# 發現 agent（示例依 Reputation 排序）
curl http://localhost:3000/agents/discover

# 調用 agent（遇 402 會自動支付再重試）
curl -X POST http://localhost:3000/agents/invoke   -H 'content-type: application/json'   -d '{"agentUrl":"http://localhost:9090/v1/echo","input":"你好，Agent"}'
```

### Perps Platform API 範例
```bash
# 建立市場
curl -X POST http://localhost:7070/v1/markets \
  -H 'content-type: application/json' \
  -d '{"symbol":"ETH-PERP","baseAsset":"ETH","quoteAsset":"USDC","maxLeverage":20,"takerFeeBps":5,"makerFeeBps":0,"initialPrice":3200}'

# 注資帳戶
curl -X POST http://localhost:7070/v1/accounts/alice/deposit \
  -H 'content-type: application/json' \
  -d '{"amount":10000}'

# 下單
curl -X POST http://localhost:7070/v1/orders \
  -H 'content-type: application/json' \
  -d '{"accountId":"alice","marketSymbol":"ETH-PERP","side":"long","size":1.5,"price":3205}'

# 查詢巔峰日交易量
curl http://localhost:7070/v1/metrics/peak-volume
```
