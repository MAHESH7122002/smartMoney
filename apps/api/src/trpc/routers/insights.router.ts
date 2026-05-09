import { z } from 'zod';
import { TRPCError } from '@trpc/server';

import { router, protectedProcedure } from '../init';
import { Insight } from '../../models/Insight';
import { queueInsightGeneration } from '../../queues';
import { Transaction } from '../../models/Transaction';

/**
 * Insight input/output schemas.
 */
const insightSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['SAVINGS_OPPORTUNITY', 'OVERSPEND_ALERT', 'TREND_INFO', 'WARNING_NUDGE', 'MILESTONE_WIN']),
  title: z.string(),
  body: z.string(),
  savingsAmount: z.number().int().nullable(),
  category: z.string().nullable(),
  period: z.enum(['WEEKLY', 'MONTHLY']),
  dismissed: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const insightListInputSchema = z.object({
  period: z.enum(['WEEKLY', 'MONTHLY']).optional(),
  dismissed: z.boolean().optional(),
});

/**
 * Insights router.
 * Handles AI-generated financial insights.
 */
export const insightsRouter = router({
  /**
   * List insights for the current user.
   */
  list: protectedProcedure
    .input(insightListInputSchema)
    .output(z.array(insightSchema))
    .query(async ({ ctx, input }): Promise<Array<z.infer<typeof insightSchema>>> => {
      const query: any = { userId: ctx.userId };

      if (input.period) {
        query.period = input.period;
      }

      if (input.dismissed !== undefined) {
        query.dismissed = input.dismissed;
      }

      const insights = await Insight.find(query)
        .sort({ createdAt: -1 })
        .limit(50)
        .select('-__v')
        .lean();

      return insights.map((insight) => ({
        id: insight._id.toString(),
        userId: insight.userId,
        type: insight.type,
        title: insight.title,
        body: insight.body,
        savingsAmount: insight.savingsAmount,
        category: insight.category,
        period: insight.period,
        dismissed: insight.dismissed,
        createdAt: insight.createdAt,
        updatedAt: insight.updatedAt,
      }));
    }),

  /**
   * Get insight by ID.
   */
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .output(insightSchema)
    .query(async ({ ctx, input }): Promise<z.infer<typeof insightSchema>> => {
      const insight = await Insight.findOne({
        _id: input.id,
        userId: ctx.userId,
      })
        .select('-__v')
        .lean();

      if (!insight) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Insight not found',
        });
      }

      return {
        id: insight._id.toString(),
        userId: insight.userId,
        type: insight.type,
        title: insight.title,
        body: insight.body,
        savingsAmount: insight.savingsAmount,
        category: insight.category,
        period: insight.period,
        dismissed: insight.dismissed,
        createdAt: insight.createdAt,
        updatedAt: insight.updatedAt,
      };
    }),

  /**
   * Generate insights (async fire-and-forget).
   * Enqueues BullMQ job and returns immediately.
   */
  generate: protectedProcedure
    .output(z.object({
      queued: z.boolean(),
      jobId: z.string(),
    }))
    .mutation(async ({ ctx }): Promise<{ queued: boolean; jobId: string }> => {
      // Check if user has enough transactions for insight generation
      const transactionCount = await Transaction.countDocuments({
        userId: ctx.userId,
      });

      if (transactionCount < 10) {
        throw new TRPCError({
          code: 'PRECONDITION_FAILED',
          message: 'Minimum 10 transactions required for insight generation',
        });
      }

      // Get recent transaction IDs (last 100)
      const transactions = await Transaction.find({ userId: ctx.userId })
        .sort({ date: -1 })
        .limit(100)
        .select('_id')
        .lean();

      const transactionIds = transactions.map((t) => t._id.toString());

      // Queue insight generation job
      await queueInsightGeneration(ctx.userId, transactionIds);

      // Generate job ID for tracking
      const jobId = `insights:${ctx.userId}:${Date.now()}`;

      ctx.req.log.info({ userId: ctx.userId, jobId }, 'Insight generation queued');

      return {
        queued: true,
        jobId,
      };
    }),

  /**
   * Dismiss insight.
   */
  dismiss: protectedProcedure
    .input(z.object({ id: z.string() }))
    .output(z.object({ success: z.boolean() }))
    .mutation(async ({ ctx, input }): Promise<{ success: boolean }> => {
      const result = await Insight.updateOne(
        {
          _id: input.id,
          userId: ctx.userId,
        },
        { dismissed: true }
      );

      if (result.matchedCount === 0) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Insight not found',
        });
      }

      return { success: true };
    }),
});
