import { z } from 'zod';

// Insight type enum
export const InsightType = {
  SPENDING_PATTERN: 'spending_pattern',
  BUDGET_ALERT: 'budget_alert',
  SAVINGS_OPPORTUNITY: 'savings_opportunity',
  UNUSUAL_ACTIVITY: 'unusual_activity',
} as const;

export type InsightType = typeof InsightType[keyof typeof InsightType];

// Insight priority enum
export const InsightPriority = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const;

export type InsightPriority = typeof InsightPriority[keyof typeof InsightPriority];

// Zod schema for insight
export const insightSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum([
    InsightType.SPENDING_PATTERN,
    InsightType.BUDGET_ALERT,
    InsightType.SAVINGS_OPPORTUNITY,
    InsightType.UNUSUAL_ACTIVITY,
  ]),
  priority: z.enum([
    InsightPriority.LOW,
    InsightPriority.MEDIUM,
    InsightPriority.HIGH,
  ]),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  actionable: z.boolean(),
  actionText: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  isRead: z.boolean().default(false),
  createdAt: z.date(),
  expiresAt: z.date().optional(),
});

export type Insight = z.infer<typeof insightSchema>;

// Schema for creating an insight
export const insightCreateSchema = insightSchema.omit({
  id: true,
  createdAt: true,
});

export type InsightCreateInput = z.infer<typeof insightCreateSchema>;
