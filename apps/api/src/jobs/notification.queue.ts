import { Queue, Worker, Job } from 'bullmq';
import { getMessaging } from 'firebase-admin/messaging';

import { getRedisClient } from './redis-connection';
import { UserProfile } from '../models/UserProfile';
import { logger } from '../utils/logger';

/**
 * Notification job data.
 */
export interface NotificationJobData {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

/**
 * Notification queue.
 * Sends push notifications via Firebase Cloud Messaging.
 */
export const notificationQueue = new Queue<NotificationJobData>('notifications', {
  connection: getRedisClient(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: 1000,
  },
});

/**
 * Add notification job.
 */
export async function enqueueNotification(
  userId: string,
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<void> {
  await notificationQueue.add(
    'send-notification',
    { userId, title, body, data },
    {
      priority: 3, // Highest priority
    }
  );

  logger.info({ userId, title }, 'Notification job enqueued');
}

/**
 * Notification worker.
 * Sends push notifications via FCM.
 */
export const notificationWorker = new Worker<NotificationJobData>(
  'notifications',
  async (job: Job<NotificationJobData>) => {
    const { userId, title, body, data } = job.data;

    logger.info({ userId, title, jobId: job.id }, 'Processing notification job');

    try {
      // 1. Get user FCM token
      const userProfile = await UserProfile.findOne({ userId })
        .select('fcmToken notificationsEnabled')
        .lean();

      if (!userProfile) {
        logger.warn({ userId }, 'User profile not found');
        return { success: false, reason: 'user_not_found' };
      }

      if (!userProfile.fcmToken) {
        logger.warn({ userId }, 'User FCM token not found');
        return { success: false, reason: 'fcm_token_not_found' };
      }

      if (!userProfile.notificationsEnabled) {
        logger.info({ userId }, 'User notifications disabled');
        return { success: false, reason: 'notifications_disabled' };
      }

      // 2. Send FCM notification
      const messaging = getMessaging();

      const result = await messaging.send({
        token: userProfile.fcmToken,
        notification: {
          title,
          body,
        },
        data: data || {},
        android: {
          priority: 'high',
          notification: {
            sound: 'default',
            channelId: 'default',
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      });

      logger.info({ userId, messageId: result }, 'FCM notification sent successfully');

      return {
        success: true,
        messageId: result,
      };
    } catch (error: any) {
      // Handle invalid FCM token
      if (
        error.code === 'messaging/invalid-registration-token' ||
        error.code === 'messaging/registration-token-not-registered'
      ) {
        logger.warn({ userId, error: error.code }, 'Invalid FCM token, clearing from profile');

        // Clear invalid token
        await UserProfile.updateOne({ userId }, { fcmToken: null });

        return { success: false, reason: 'invalid_token' };
      }

      logger.error({ userId, error, jobId: job.id }, 'Notification job failed');
      throw error;
    }
  },
  {
    connection: getRedisClient(),
    concurrency: 10, // Max 10 concurrent workers
  }
);

// Worker error handler
notificationWorker.on('failed', (job, error) => {
  if (job) {
    logger.error(
      {
        jobId: job.id,
        userId: job.data.userId,
        title: job.data.title,
        error: error.message,
        stack: error.stack,
      },
      'Notification worker failed'
    );
  }
});

notificationWorker.on('completed', (job) => {
  logger.info(
    {
      jobId: job.id,
      userId: job.data.userId,
      title: job.data.title,
      result: job.returnvalue,
    },
    'Notification worker completed'
  );
});

logger.info('✅ Notification worker started');
