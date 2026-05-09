import { z } from 'zod';

// Notification type enum
export const NotificationType = {
  INSIGHT: 'insight',
  TRANSACTION: 'transaction',
  BUDGET_ALERT: 'budget_alert',
  SYSTEM: 'system',
} as const;

export type NotificationType = typeof NotificationType[keyof typeof NotificationType];

// Notification schema
export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum([
    NotificationType.INSIGHT,
    NotificationType.TRANSACTION,
    NotificationType.BUDGET_ALERT,
    NotificationType.SYSTEM,
  ]),
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(500),
  data: z.record(z.unknown()).optional(),
  isRead: z.boolean().default(false),
  createdAt: z.date(),
});

export type Notification = z.infer<typeof notificationSchema>;
