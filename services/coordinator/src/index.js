import express from "express";
import dotenv from "dotenv";
import { router as agents } from "./routes/agents.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use("/agents", agents);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("coordinator listening on", port));
