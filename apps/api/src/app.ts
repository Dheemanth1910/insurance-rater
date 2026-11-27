import express from "express";
import { runsRouter } from "./routes/runs";

export const app = express();

app.use("/api/runs", runsRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});