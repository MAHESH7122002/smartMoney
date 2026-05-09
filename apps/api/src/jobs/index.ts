/**
 * BullMQ jobs barrel export.
 * Exports all queues, workers, and enqueue functions.
 */

// Insight generation
export {
  insightGenerationQueue,
  insightGenerationWorker,
  enqueueInsightGeneration,
  type InsightJobData,
} from './insight-generation.queue';

// SMS batch processing
export {
  smsBatchQueue,
  smsBatchWorker,
  enqueueSmsProcessing,
  type SmsProcessJobData,
  type SmsMessage,
} from './sms-batch.queue';

// Notifications
export {
  notificationQueue,
  notificationWorker,
  enqueueNotification,
  type NotificationJobData,
} from './notification.queue';

// Redis connection
export { getRedisClient, closeRedisConnection } from './redis-connection';

/**
 * Gracefully close all workers and connections.
 */
export async function closeAllWorkers(): Promise<void> {
  const { insightGenerationWorker } = await import('./insight-generation.queue');
  const { smsBatchWorker } = await import('./sms-batch.queue');
  const { notificationWorker } = await import('./notification.queue');
  const { closeRedisConnection } = await import('./redis-connection');

  await Promise.all([
    insightGenerationWorker.close(),
    smsBatchWorker.close(),
    notificationWorker.close(),
  ]);

  await closeRedisConnection();

  console.log('✅ All BullMQ workers closed');
}
