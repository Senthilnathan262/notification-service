export const QUEUE_NAMES = {
  EMAIL: 'email_queue',
} as const;

export const SOCKET_TOPICS = {
  NOTIFICATION_STATUS: 'notification-status',
} as const;

export const JOB_STATUS = {
  QUEUED: 'queued',
  PROCESSING: 'processing',
  SENT: 'sent',
  FAILED: 'failed',
} as const;

export type JobStatusType = typeof JOB_STATUS[keyof typeof JOB_STATUS];
