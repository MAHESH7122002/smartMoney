import { z } from 'zod';
import { TRPCError } from '@trpc/server';

import { router, protectedProcedure } from '../init';
import { Transaction } from '../../models/Transaction';
import { rupeesToPaise, paiseToRupees } from '../../utils/currency';

/**
 * Transaction input/output schemas.
 */
const transactionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  amount: z.number().int().positive(),
  category: z.string(),
  subcategory: z.string().nullable(),
  merchantName: z.string(),
  description: z.string().nullable(),
  date: z.date(),
  source: z.enum(['SMS', 'MANUAL', 'BANK_SYNC']),
  smsId: z.string().nullable(),
  categoryConfidence: z.number().min(0).max(1),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const transactionCreateInputSchema = z.object({
  amount: z.number().positive(),
  category: z.string(),
  subcategory: z.string().nullable().optional(),
  merchantName: z.string().min(1),
  description: z.string().nullable().optional(),
  date: z.date().optional(),
});

const smsParseResultSchema = z.object({
  sender: z.string(),
  body: z.string(),
  timestamp: z.date(),
  amount: z.number().positive(),
  category: z.string(),
  subcategory: z.string().nullable(),
  merchantName: z.string(),
  confidence: z.number().min(0).max(1),
  smsId: z.string(),
});

const transactionListInputSchema = z.object({
  cursor: z.string().optional(),
  limit: z.number().min(1).max(100).default(20),
  filters: z.object({
    category: z.string().optional(),
    dateRange: z.object({
      start: z.date(),
      end: z.date(),
    }).optional(),
    search: z.string().optional(),
  }).optional(),
});

const paginatedTransactionsSchema = z.object({
  items: z.array(transactionSchema),
  nextCursor: z.string().nullable(),
  total: z.number(),
});

/**
 * Transactions router.
 * Handles all transaction-related operations.
 */
export const transactionsRouter = router({
  /**
   * List transactions with pagination and filters.
   */
  list: protectedProcedure
    .input(transactionListInputSchema)
    .output(paginatedTransactionsSchema)
    .query(async ({ ctx, input }): Promise<z.infer<typeof paginatedTransactionsSchema>> => {
      const { cursor, limit, filters } = input;

      // Build query
      const query: any = { userId: ctx.userId };

      if (filters?.category) {
        query.category = filters.category;
      }

      if (filters?.dateRange) {
        query.date = {
          $gte: filters.dateRange.start,
          $lte: filters.dateRange.end,
        };
      }

      if (filters?.search) {
        query.$or = [
          { merchantName: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } },
        ];
      }

      if (cursor) {
        query._id = { $lt: cursor };
      }

      // Execute query
      const [items, total] = await Promise.all([
        Transaction.find(query)
          .sort({ date: -1, _id: -1 })
          .limit(limit + 1)
          .select('-__v')
          .lean(),
        Transaction.countDocuments({ userId: ctx.userId }),
      ]);

      // Determine next cursor
      const hasMore = items.length > limit;
      const transactions = hasMore ? items.slice(0, limit) : items;
      const nextCursor = hasMore ? transactions[transactions.length - 1]._id.toString() : null;

      return {
        items: transactions.map((t) => ({
          id: t._id.toString(),
          userId: t.userId,
          amount: t.amount,
          category: t.category,
          subcategory: t.subcategory,
          merchantName: t.merchantName,
          description: t.description,
          date: t.date,
          source: t.source,
          smsId: t.smsId,
          categoryConfidence: t.categoryConfidence,
          createdAt: t.createdAt,
          updatedAt: t.updatedAt,
        })),
        nextCursor,
        total,
      };
    }),

  /**
   * Get transaction by ID.
   */
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .output(transactionSchema)
    .query(async ({ ctx, input }): Promise<z.infer<typeof transactionSchema>> => {
      const transaction = await Transaction.findOne({
        _id: input.id,
        userId: ctx.userId,
      })
        .select('-__v')
        .lean();

      if (!transaction) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Transaction not found',
        });
      }

      return {
        id: transaction._id.toString(),
        userId: transaction.userId,
        amount: transaction.amount,
        category: transaction.category,
        subcategory: transaction.subcategory,
        merchantName: transaction.merchantName,
        description: transaction.description,
        date: transaction.date,
        source: transaction.source,
        smsId: transaction.smsId,
        categoryConfidence: transaction.categoryConfidence,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      };
    }),

  /**
   * Create manual transaction.
   */
  create: protectedProcedure
    .input(transactionCreateInputSchema)
    .output(transactionSchema)
    .mutation(async ({ ctx, input }): Promise<z.infer<typeof transactionSchema>> => {
      const amountInPaise = rupeesToPaise(input.amount);

      const transaction = await Transaction.create({
        userId: ctx.userId,
        amount: amountInPaise,
        category: input.category,
        subcategory: input.subcategory || null,
        merchantName: input.merchantName,
        description: input.description || null,
        date: input.date || new Date(),
        source: 'MANUAL',
        smsId: null,
        categoryConfidence: 1.0, // Manual entries are 100% confident
      });

      const doc = transaction.toObject();

      return {
        id: doc._id.toString(),
        userId: doc.userId,
        amount: doc.amount,
        category: doc.category,
        subcategory: doc.subcategory,
        merchantName: doc.merchantName,
        description: doc.description,
        date: doc.date,
        source: doc.source,
        smsId: doc.smsId,
        categoryConfidence: doc.categoryConfidence,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      };
    }),

  /**
   * Bulk create transactions from SMS parsing.
   */
  bulkCreate: protectedProcedure
    .input(z.object({ transactions: z.array(smsParseResultSchema) }))
    .output(z.object({
      created: z.number(),
      failed: z.number(),
      duplicates: z.number(),
    }))
    .mutation(async ({ ctx, input }): Promise<{ created: number; failed: number; duplicates: number }> => {
      let created = 0;
      let failed = 0;
      let duplicates = 0;

      for (const sms of input.transactions) {
        try {
          // Check for duplicate by smsId
          const existing = await Transaction.findOne({
            userId: ctx.userId,
            smsId: sms.smsId,
          }).lean();

          if (existing) {
            duplicates++;
            continue;
          }

          const amountInPaise = rupeesToPaise(sms.amount);

          await Transaction.create({
            userId: ctx.userId,
            amount: amountInPaise,
            category: sms.category,
            subcategory: sms.subcategory,
            merchantName: sms.merchantName,
            description: sms.body,
            date: sms.timestamp,
            source: 'SMS',
            smsId: sms.smsId,
            categoryConfidence: sms.confidence,
          });

          created++;
        } catch (error) {
          ctx.req.log.error({ error, sms }, 'Failed to create transaction from SMS');
          failed++;
        }
      }

      return { created, failed, duplicates };
    }),

  /**
   * Update transaction category.
   * Resets confidence to 1.0 (user override).
   */
  updateCategory: protectedProcedure
    .input(z.object({
      id: z.string(),
      category: z.string(),
      subcategory: z.string().nullable().optional(),
    }))
    .output(transactionSchema)
    .mutation(async ({ ctx, input }): Promise<z.infer<typeof transactionSchema>> => {
      const transaction = await Transaction.findOneAndUpdate(
        {
          _id: input.id,
          userId: ctx.userId,
        },
        {
          category: input.category,
          subcategory: input.subcategory || null,
          categoryConfidence: 1.0, // User override = 100% confidence
        },
        { new: true }
      ).lean();

      if (!transaction) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Transaction not found',
        });
      }

      return {
        id: transaction._id.toString(),
        userId: transaction.userId,
        amount: transaction.amount,
        category: transaction.category,
        subcategory: transaction.subcategory,
        merchantName: transaction.merchantName,
        description: transaction.description,
        date: transaction.date,
        source: transaction.source,
        smsId: transaction.smsId,
        categoryConfidence: transaction.categoryConfidence,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      };
    }),

  /**
   * Delete transaction.
   */
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .output(z.object({ success: z.boolean() }))
    .mutation(async ({ ctx, input }): Promise<{ success: boolean }> => {
      const result = await Transaction.deleteOne({
        _id: input.id,
        userId: ctx.userId,
      });

      if (result.deletedCount === 0) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Transaction not found',
        });
      }

      return { success: true };
    }),
});
