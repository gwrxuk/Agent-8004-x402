import express from "express";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.get("/v1/signal", async (req, res) => {
  // 示意：返回固定信號（實務連接行情/風控/模型）
  res.json({ symbol: "BTC-USD", side: "long", confidence: 0.62, note: "demo only" });
});

const port = process.env.PORT || 9191;
app.listen(port, () => console.log("trader agent listening on", port));
