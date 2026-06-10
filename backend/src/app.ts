import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { authRouter } from "./routes/auth.routes.js";
import { vehicleRouter } from "./routes/vehicle.routes.js";
import { errorHandler } from "./middleware/error-handler.js";
import { env } from "./config/env.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 120 }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "dynamic-vehicle-qr-manager" });
});

app.use("/api", authRouter);
app.use("/api/vehicles", vehicleRouter);
app.use(errorHandler);
