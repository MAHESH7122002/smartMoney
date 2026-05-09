import { Queue, Worker, Job } from 'bullmq';
import axios from 'axios';

import { env } from '../config';
import { getRedisClient } from './redis-connection';
import { Transaction } from '../models/Transaction';
import { logger } from '../utils/logger';
import { enqueueInsightGeneration } from './insight-generation.queue';

/**
 * SMS message data.
 */
export interface SmsMessage {
  sender: string;
  body: string;
  timestamp: Date;
}

/**
 * SMS batch processing job data.
 */
export interface SmsProcessJobData {
  userId: string;
  messages: SmsMessage[];
}

/**
 * SMS batch processing queue.
 * Parses SMS messages and creates transactions.
 */
export const smsBatchQueue = new Queue<SmsProcessJobData>('sms-batch', {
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
 * Add SMS batch processing job.
 */
export async function enqueueSmsProcessing(
  userId: string,
  messages: SmsMessage[]
): Promise<void> {
  await smsBatchQueue.add(
    'process-sms-batch',
    { userId, messages },
    {
      priority: 2, // Higher priority than insights
    }
  );

  logger.info(
    { userId, messageCount: messages.length },
    'SMS batch processing job enqueued'
  );
}

/**
 * SMS batch processing worker.
 * Parses SMS messages and creates transactions.
 */
export const smsBatchWorker = new Worker<SmsProcessJobData>(
  'sms-batch',
  async (job: Job<SmsProcessJobData>) => {
    const { userId, messages } = job.data;

    logger.info(
      { userId, messageCount: messages.length, jobId: job.id },
      'Processing SMS batch job'
    );

    try {
      // 1. Call SMS parser microservice
      const smsParserUrl = env.SMS_PARSER_URL || 'http://localhost:8000';

      logger.info({ userId, url: smsParserUrl }, 'Calling SMS parser microservice');

      const response = await axios.post<{
        results: Array<{
          sender: string;
          body: string;
          timestamp: string;
          amount: number;
          category: string;
          subcategory: string | null;
          merchantName: string;
          confidence: number;
          smsId: string;
          parsed: boolean;
          error: string | null;
        }>;
      }>(
        `${smsParserUrl}/parse-sms`,
        { messages },
        {
          timeout: 30000, // 30 second timeout
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const parsedResults = response.data.results;

      logger.info(
        {
          userId,
          total: parsedResults.length,
          parsed: parsedResults.filter((r) => r.parsed).length,
          failed: parsedResults.filter((r) => !r.parsed).length,
        },
        'SMS parsing complete'
      );

      // 2. Save parsed transactions to MongoDB
      let created = 0;
      let duplicates = 0;
      let failed = 0;

      for (const result of parsedResults) {
        if (!result.parsed) {
          failed++;
          continue;
        }

        try {
          // Generate SMS hash for deduplication
          const smsHash = Transaction.generateSmsHash(
            result.sender,
            result.body,
            new Date(result.timestamp)
          );

          // Check for duplicates
          const duplicate = await Transaction.findOne({ smsHash }).lean();
          if (duplicate) {
            duplicates++;
            logger.debug({ userId, smsHash }, 'Duplicate SMS transaction found');
            continue;
          }

          // Create transaction
          const amountInPaise = Math.round(result.amount * 100);

          await Transaction.create({
            userId,
            amount: amountInPaise,
            category: result.category,
            subcategory: result.subcategory,
            merchantName: result.merchantName,
            description: result.body,
            date: new Date(result.timestamp),
            source: 'SMS',
            smsId: result.smsId,
            smsHash,
            categoryConfidence: result.confidence,
            parsedAt: new Date(),
          });

          created++;
        } catch (error) {
          logger.error(
            { userId, error, result },
            'Failed to create transaction from SMS'
          );
          failed++;
        }
      }

      logger.info(
        { userId, created, duplicates, failed },
        'SMS batch processing complete'
      );

      // 3. Enqueue insight generation if enough new transactions
      if (created >= 5) {
        logger.info(
          { userId, newTransactions: created },
          'Enqueueing insight generation due to new transactions'
        );
        await enqueueInsightGeneration(userId, 'WEEKLY');
      }

      return {
        success: true,
        created,
        duplicates,
        failed,
        total: parsedResults.length,
      };
    } catch (error) {
      logger.error({ userId, error, jobId: job.id }, 'SMS batch processing job failed');
      throw error;
    }
  },
  {
    connection: getRedisClient(),
    concurrency: 5, // Max 5 concurrent workers
  }
);

// Worker error handler
smsBatchWorker.on('failed', (job, error) => {
  if (job) {
    logger.error(
      {
        jobId: job.id,
        userId: job.data.userId,
        messageCount: job.data.messages.length,
        error: error.message,
        stack: error.stack,
      },
      'SMS batch worker failed'
    );
  }
});

smsBatchWorker.on('completed', (job) => {
  logger.info(
    {
      jobId: job.id,
      userId: job.data.userId,
      result: job.returnvalue,
    },
    'SMS batch worker completed'
  );
});

logger.info('✅ SMS batch worker started');
