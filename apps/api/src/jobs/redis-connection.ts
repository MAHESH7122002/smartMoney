import Redis from 'ioredis';
import { env } from '../config';

/**
 * Redis connection singleton for BullMQ.
 * Separate from main Redis client to avoid connection conflicts.
 */
let redisClient: Redis | null = null;

/**
 * Get Redis client for BullMQ.
 */
export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      retryStrategy(times: number) {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    redisClient.on('error', (error) => {
      console.error('❌ BullMQ Redis error:', error);
    });

    redisClient.on('connect', () => {
      console.log('✅ BullMQ Redis connected');
    });
  }

  return redisClient;
}

/**
 * Close Redis connection.
 */
export async function closeRedisConnection(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}
