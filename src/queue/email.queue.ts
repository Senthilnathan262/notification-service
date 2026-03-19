import { Queue } from "bullmq";
import { redisConnection } from "../config/redis.config";
import { logger } from "../utils/logger";
import { QUEUE_NAMES } from "../constants";

export const emailQueue = new Queue(QUEUE_NAMES.EMAIL, {
  connection: redisConnection as any,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnComplete: false,
    removeOnFail: false,
  },
});

logger.info(`📌 Queue ${QUEUE_NAMES.EMAIL} initialized`);
