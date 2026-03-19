import { emailQueue } from '../queue/email.queue';
import { JOB_STATUS } from '../constants';
import { socketService } from '../socket/socket.service';
import { logger } from '../utils/logger';

export interface EmailPayload {
  to: string;
  subject: string;
  message: string;
  throwError?: boolean;
}

class QueueManagementService {
  async queueEmail(payload: EmailPayload) {
    const job = await emailQueue.add('send-email', payload);

    logger.info(`✅ Queued email job ${job.id} for ${payload.to}`);
    
    socketService.emitStatusChange(payload.to, JOB_STATUS.QUEUED);

    return job.id;
  }

  async getQueueStatus() {
    const [waiting, active, completed, failed] = await Promise.all([
      emailQueue.getWaitingCount(),
      emailQueue.getActiveCount(),
      emailQueue.getCompletedCount(),
      emailQueue.getFailedCount(),
    ]);

    return {
      waiting,
      active,
      completed,
      failed,
    };
  }
}

export const queueManagementService = new QueueManagementService();
