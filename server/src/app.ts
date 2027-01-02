import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
/* ROUTE IMPORTS */
import dashboardRoutes from "./routes/dashboardRoutes";
import productRoutes from "./routes/productRoutes";
import userRoutes from "./routes/userRoutes";
import expenseRoutes from "./routes/expenseRoutes";

import { prisma } from "./prisma";

type CheckDatabase = () => Promise<unknown>;
const checkDatabase: CheckDatabase = () => prisma.$queryRaw`SELECT 1`;

export function createApp(probe: CheckDatabase = checkDatabase) {
  const app = express();
  app.use(helmet());
  app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
  app.use(morgan("common"));
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Liveness only: confirms HTTP process responsiveness, not database readiness.
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  // A separate readiness probe detects database unavailability without changing liveness.
  app.get("/ready", async (_req, res) => {
    try {
      await probe();
      res.json({ status: "ready" });
    } catch {
      res.status(503).json({ status: "unavailable" });
    }
  });
  app.use("/dashboard", dashboardRoutes);
  app.use("/products", productRoutes);
  app.use("/users", userRoutes);
  app.use("/expenses", expenseRoutes);
  app.use((_req, res) => res.status(404).json({ message: "Route not found" }));

  const handleError: express.ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    // Do not echo parser errors, request bodies, or stacks back to callers.
    const status = error.status === 400 || error.status === 413 || error.status === 415
      ? error.status : 500;
    const message = { 400: "Invalid request body", 413: "Request body too large",
      415: "Unsupported media type", 500: "Internal server error" }[status as 400 | 413 | 415 | 500];
    res.status(status).json({ message });
  };
  app.use(handleError);
  return app;
}
