import Redis from 'ioredis';
import { config } from './env.config';
import { logger } from '../utils/logger';

export const redisConnection = new Redis({
  host: config.REDIS_HOST,
  port: config.REDIS_PORT,
  password: config.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
});

redisConnection.on('ready', () => {
  logger.info('✅ Redis connection initialized successfully');
});

redisConnection.on('error', (err) => {
  logger.error({ err }, '❌ Redis connection error');
});
