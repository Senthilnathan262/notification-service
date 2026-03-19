import express from "express";
import { createServer } from "http";
import cors from "cors";
import { config } from "./config/env.config";
import { notificationRoutes } from "./api/routes";
import { socketService } from "./socket/socket.service";
import { logger } from "./utils/logger";
import { globalExceptionFilter } from "./middlewares/error.middleware";

import "./workers/email.worker";

const app = express();

app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());

app.use("/notifications", notificationRoutes);

app.get("/health", (_req, res) => {
  return res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

app.use(globalExceptionFilter);

const port = config.PORT;
const httpServer = createServer(app);

// Initialize WebSockets
socketService.initialize(httpServer);
httpServer.listen(port, () => {
  logger.info(
    `🚀 Notification Service running on port ${port} in ${config.NODE_ENV} mode.`,
  );
});
