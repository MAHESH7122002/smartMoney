import { z } from 'zod';
import { TRPCError } from '@trpc/server';

import { router, protectedProcedure } from '../init';
import { UserProfile } from '../../models/UserProfile';
import { rupeesToPaise } from '../../utils/currency';

/**
 * User profile input/output schemas.
 */
const categoryBudgetSchema = z.object({
  category: z.string(),
  amount: z.number().int().positive(),
});

const userProfileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  monthlyBudget: z.number().int().positive().nullable(),
  categoryBudgets: z.array(categoryBudgetSchema),
  currency: z.string().default('INR'),
  fcmToken: z.string().nullable(),
  notificationsEnabled: z.boolean(),
  insightFrequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const userProfileUpdateInputSchema = z.object({
  fcmToken: z.string().nullable().optional(),
  notificationsEnabled: z.boolean().optional(),
  insightFrequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']).optional(),
});

const setBudgetInputSchema = z.object({
  monthlyBudget: z.number().positive(),
  categoryBudgets: z.record(z.string(), z.number().positive()).optional(),
});

/**
 * Profile router.
 * Handles user profile and settings.
 */
export const profileRouter = router({
  /**
   * Get user profile.
   * Creates profile if it doesn't exist.
   */
  get: protectedProcedure
    .output(userProfileSchema)
    .query(async ({ ctx }): Promise<z.infer<typeof userProfileSchema>> => {
      let profile = await UserProfile.findOne({ userId: ctx.userId })
        .select('-__v')
        .lean();

      // Create profile if it doesn't exist
      if (!profile) {
        const newProfile = await UserProfile.create({
          userId: ctx.userId,
          monthlyBudget: null,
          categoryBudgets: [],
          currency: 'INR',
          fcmToken: null,
          notificationsEnabled: true,
          insightFrequency: 'WEEKLY',
        });

        profile = newProfile.toObject();
      }

      return {
        id: profile._id.toString(),
        userId: profile.userId,
        monthlyBudget: profile.monthlyBudget,
        categoryBudgets: profile.categoryBudgets.map((cb: any) => ({
          category: cb.category,
          amount: cb.amount,
        })),
        currency: profile.currency,
        fcmToken: profile.fcmToken,
        notificationsEnabled: profile.notificationsEnabled,
        insightFrequency: profile.insightFrequency,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      };
    }),

  /**
   * Update user profile.
   */
  update: protectedProcedure
    .input(userProfileUpdateInputSchema)
    .output(userProfileSchema)
    .mutation(async ({ ctx, input }): Promise<z.infer<typeof userProfileSchema>> => {
      const profile = await UserProfile.findOneAndUpdate(
        { userId: ctx.userId },
        { $set: input },
        { new: true, upsert: true }
      ).lean();

      if (!profile) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update profile',
        });
      }

      return {
        id: profile._id.toString(),
        userId: profile.userId,
        monthlyBudget: profile.monthlyBudget,
        categoryBudgets: profile.categoryBudgets.map((cb: any) => ({
          category: cb.category,
          amount: cb.amount,
        })),
        currency: profile.currency,
        fcmToken: profile.fcmToken,
        notificationsEnabled: profile.notificationsEnabled,
        insightFrequency: profile.insightFrequency,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      };
    }),

  /**
   * Set monthly and category budgets.
   */
  setBudget: protectedProcedure
    .input(setBudgetInputSchema)
    .output(userProfileSchema)
    .mutation(async ({ ctx, input }): Promise<z.infer<typeof userProfileSchema>> => {
      const monthlyBudgetInPaise = rupeesToPaise(input.monthlyBudget);

      const categoryBudgets = input.categoryBudgets
        ? Object.entries(input.categoryBudgets).map(([category, amount]) => ({
            category,
            amount: rupeesToPaise(amount),
          }))
        : [];

      const profile = await UserProfile.findOneAndUpdate(
        { userId: ctx.userId },
        {
          $set: {
            monthlyBudget: monthlyBudgetInPaise,
            categoryBudgets,
          },
        },
        { new: true, upsert: true }
      ).lean();

      if (!profile) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to set budget',
        });
      }

      ctx.req.log.info(
        { userId: ctx.userId, monthlyBudget: monthlyBudgetInPaise },
        'Budget updated'
      );

      return {
        id: profile._id.toString(),
        userId: profile.userId,
        monthlyBudget: profile.monthlyBudget,
        categoryBudgets: profile.categoryBudgets.map((cb: any) => ({
          category: cb.category,
          amount: cb.amount,
        })),
        currency: profile.currency,
        fcmToken: profile.fcmToken,
        notificationsEnabled: profile.notificationsEnabled,
        insightFrequency: profile.insightFrequency,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      };
    }),
});
