import { z } from 'zod';

// User preferences schema
export const userPreferencesSchema = z.object({
  currency: z.string().default('INR'),
  language: z.string().default('en'),
  notificationsEnabled: z.boolean().default(true),
  insightFrequency: z.enum(['daily', 'weekly', 'monthly']).default('weekly'),
});

export type UserPreferences = z.infer<typeof userPreferencesSchema>;

// User schema
export const userSchema = z.object({
  id: z.string(),
  clerkId: z.string(),
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phoneNumber: z.string().optional(),
  preferences: userPreferencesSchema,
  fcmToken: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof userSchema>;

// Schema for creating a user
export const userCreateSchema = userSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type UserCreateInput = z.infer<typeof userCreateSchema>;

// Schema for updating a user
export const userUpdateSchema = userSchema.partial().omit({
  id: true,
  clerkId: true,
  createdAt: true,
});

export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
