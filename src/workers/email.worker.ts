import { Worker, Job } from "bullmq";
import { redisConnection } from "../config/redis.config";
import { mailerService } from "../mail/mailer.service";
import { socketService } from "../socket/socket.service";
import { logger } from "../utils/logger";
import { QUEUE_NAMES, JOB_STATUS } from "../constants";

export interface EmailJobData {
  to: string;
  subject: string;
  message: string;
  throwError?: boolean;
}

export const emailWorker = new Worker<EmailJobData>(
  QUEUE_NAMES.EMAIL,
  async (job: Job<EmailJobData>) => {
    const { to, subject, message, throwError } = job.data;
    logger.info(`🔄 Processing job ${job.id} - sending email to ${to}`);

    if (throwError) {
      throw new Error("Simulated worker error");
    }

    socketService.emitStatusChange(to, JOB_STATUS.PROCESSING);

    try {
      await mailerService.sendMail(to, subject, message);
    } catch (err) {
      logger.error({ err }, `❌ Failed to send email to ${to}`);
      throw err;
    }
  },
  {
    connection: redisConnection as any,
    concurrency: 4,
  },
);

emailWorker.on("completed", (job: Job) => {
  logger.info(`✅ Job ${job.id} completed successfully`);
  socketService.emitStatusChange(job.data.to, JOB_STATUS.SENT);
});

emailWorker.on("failed", (job: Job | undefined, err: Error) => {
  if (job) {
    logger.error({ err }, `❌ Job ${job.id} failed: ${err.message}`);

    if (job.attemptsMade >= (job.opts.attempts || 3)) {
      socketService.emitStatusChange(job.data.to, JOB_STATUS.FAILED);
    }
  } else {
    logger.error({ err }, `❌ Worker failed globally: ${err.message}`);
  }
});

logger.info(`👷 Worker for ${QUEUE_NAMES.EMAIL} initialized`);
