import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

import { env } from './config';

/**
 * Redis connection for BullMQ.
 */
const redisConnection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

/**
 * Default job options for all queues.
 */
const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 1000,
  },
  removeOnComplete: 100,
  removeOnFail: 1000,
};

/**
 * Insight generation queue.
 * Processes batches of transactions to generate AI insights.
 */
export const insightQueue = new Queue('insights', {
  connection: redisConnection,
  defaultJobOptions: {
    ...defaultJobOptions,
    priority: 1,
  },
});

/**
 * Push notification queue.
 * Sends Firebase Cloud Messaging notifications to users.
 */
export const notificationQueue = new Queue('notifications', {
  connection: redisConnection,
  defaultJobOptions: {
    ...defaultJobOptions,
    priority: 2, // Higher priority than insights
  },
});

/**
 * Email queue.
 * Sends transactional emails via Postmark.
 */
export const emailQueue = new Queue('emails', {
  connection: redisConnection,
  defaultJobOptions: {
    ...defaultJobOptions,
    priority: 3, // Highest priority
  },
});

/**
 * Queue insight generation job.
 * 
 * @param userId - User ID to generate insights for
 * @param transactionIds - Array of transaction IDs to analyze
 */
export async function queueInsightGeneration(
  userId: string,
  transactionIds: string[],
): Promise<void> {
  if (transactionIds.length < 10) {
    throw new Error('Minimum 10 transactions required for insight generation');
  }

  await insightQueue.add(
    'generate-insights',
    { userId, transactionIds },
    {
      jobId: `insights:${userId}:${Date.now()}`,
      priority: 1,
    },
  );
}

/**
 * Queue push notification job.
 * 
 * @param userId - User ID to send notification to
 * @param title - Notification title
 * @param body - Notification body
 * @param data - Additional data payload
 */
export async function queuePushNotification(
  userId: string,
  title: string,
  body: string,
  data?: Record<string, string>,
): Promise<void> {
  await notificationQueue.add(
    'send-push',
    { userId, title, body, data },
    {
      jobId: `notification:${userId}:${Date.now()}`,
      priority: 2,
    },
  );
}

/**
 * Queue email job.
 * 
 * @param to - Recipient email address
 * @param subject - Email subject
 * @param template - Email template name
 * @param data - Template data
 */
export async function queueEmail(
  to: string,
  subject: string,
  template: string,
  data: Record<string, unknown>,
): Promise<void> {
  await emailQueue.add(
    'send-email',
    { to, subject, template, data },
    {
      jobId: `email:${to}:${Date.now()}`,
      priority: 3,
    },
  );
}
