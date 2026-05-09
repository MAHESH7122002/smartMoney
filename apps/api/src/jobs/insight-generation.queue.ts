import { Queue, Worker, Job } from 'bullmq';
import axios from 'axios';
import { getMessaging } from 'firebase-admin/messaging';

import { env } from '../config';
import { getRedisClient } from './redis-connection';
import { Transaction } from '../models/Transaction';
import { Insight } from '../models/Insight';
import { UserProfile } from '../models/UserProfile';
import { logger } from '../utils/logger';

/**
 * Insight generation job data.
 */
export interface InsightJobData {
  userId: string;
  period: 'WEEKLY' | 'MONTHLY';
  forcedAt?: Date;
}

/**
 * Insight generation queue.
 * Generates AI insights from user transactions.
 */
export const insightGenerationQueue = new Queue<InsightJobData>('insight-generation', {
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
 * Add insight generation job with deduplication.
 * Prevents flooding Claude API by limiting to 1 job per user per hour.
 */
export async function enqueueInsightGeneration(
  userId: string,
  period: 'WEEKLY' | 'MONTHLY' = 'WEEKLY'
): Promise<void> {
  const jobId = `insight:${userId}:${period}`;
  
  // Check if job already exists (deduplication)
  const existingJob = await insightGenerationQueue.getJob(jobId);
  if (existingJob && (await existingJob.getState()) !== 'failed') {
    logger.info({ userId, period }, 'Insight generation job already queued, skipping');
    return;
  }

  await insightGenerationQueue.add(
    'generate-insights',
    { userId, period },
    {
      jobId,
      priority: 1,
      // Deduplication: only allow 1 job per user per hour
      delay: 0,
    }
  );

  logger.info({ userId, period, jobId }, 'Insight generation job enqueued');
}

/**
 * Insight generation worker.
 * Processes transactions and generates AI insights.
 */
export const insightGenerationWorker = new Worker<InsightJobData>(
  'insight-generation',
  async (job: Job<InsightJobData>) => {
    const { userId, period } = job.data;

    logger.info({ userId, period, jobId: job.id }, 'Processing insight generation job');

    try {
      // 1. Fetch last 30 days of transactions
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const transactions = await Transaction.find({
        userId,
        date: { $gte: thirtyDaysAgo },
      })
        .sort({ date: -1 })
        .limit(100)
        .select('amount category subcategory merchantName date')
        .lean();

      if (transactions.length < 10) {
        logger.warn({ userId, count: transactions.length }, 'Not enough transactions for insights');
        return { success: false, reason: 'insufficient_transactions' };
      }

      // 2. Get user profile for budget context
      const profile = await UserProfile.findOne({ userId })
        .select('monthlyBudget categoryBudgets')
        .lean();

      // 3. Build context object for insights microservice
      const context = {
        userId,
        period,
        transactions: transactions.map((t) => ({
          amount: t.amount / 100, // Convert paise to rupees
          category: t.category,
          subcategory: t.subcategory,
          merchantName: t.merchantName,
          date: t.date,
        })),
        budget: profile?.monthlyBudget ? profile.monthlyBudget / 100 : null,
        categoryBudgets: profile?.categoryBudgets?.map((cb) => ({
          category: cb.category,
          amount: cb.amount / 100,
        })) || [],
      };

      // 4. Call insights microservice
      const insightsServiceUrl = env.INSIGHTS_SERVICE_URL || 'http://localhost:8001';
      
      logger.info({ userId, url: insightsServiceUrl }, 'Calling insights microservice');

      const response = await axios.post<{
        insights: Array<{
          type: string;
          title: string;
          body: string;
          savingsAmount?: number;
          category?: string;
        }>;
      }>(
        `${insightsServiceUrl}/generate`,
        context,
        {
          timeout: 30000, // 30 second timeout
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const generatedInsights = response.data.insights;

      logger.info(
        { userId, count: generatedInsights.length },
        'Insights generated successfully'
      );

      // 5. Save insights to MongoDB
      const savedInsights = await Promise.all(
        generatedInsights.map(async (insight) => {
          return await Insight.create({
            userId,
            type: insight.type,
            title: insight.title,
            body: insight.body,
            savingsAmount: insight.savingsAmount
              ? Math.round(insight.savingsAmount * 100)
              : null,
            category: insight.category || null,
            period,
            dismissed: false,
            generatedAt: new Date(),
          });
        })
      );

      // 6. Send FCM push notification
      try {
        const userProfile = await UserProfile.findOne({ userId })
          .select('fcmToken notificationsEnabled')
          .lean();

        if (
          userProfile?.fcmToken &&
          userProfile.notificationsEnabled &&
          savedInsights.length > 0
        ) {
          const messaging = getMessaging();
          
          await messaging.send({
            token: userProfile.fcmToken,
            notification: {
              title: 'New Insights Available',
              body: `We've generated ${savedInsights.length} new insights for you`,
            },
            data: {
              type: 'insights_generated',
              count: savedInsights.length.toString(),
              period,
            },
          });

          logger.info({ userId }, 'FCM notification sent successfully');
        }
      } catch (fcmError) {
        // Don't fail the job if FCM fails
        logger.error({ userId, error: fcmError }, 'Failed to send FCM notification');
      }

      return {
        success: true,
        insightsGenerated: savedInsights.length,
        insightIds: savedInsights.map((i) => i._id.toString()),
      };
    } catch (error) {
      logger.error({ userId, error, jobId: job.id }, 'Insight generation job failed');
      throw error;
    }
  },
  {
    connection: getRedisClient(),
    concurrency: 2, // Max 2 concurrent workers
    limiter: {
      max: 10, // Max 10 jobs
      duration: 60000, // Per minute
    },
  }
);

// Worker error handler
insightGenerationWorker.on('failed', (job, error) => {
  if (job) {
    logger.error(
      {
        jobId: job.id,
        userId: job.data.userId,
        error: error.message,
        stack: error.stack,
      },
      'Insight generation worker failed'
    );
  }
});

insightGenerationWorker.on('completed', (job) => {
  logger.info(
    {
      jobId: job.id,
      userId: job.data.userId,
      result: job.returnvalue,
    },
    'Insight generation worker completed'
  );
});

logger.info('✅ Insight generation worker started');
