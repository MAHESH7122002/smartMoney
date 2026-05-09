/**
 * Smart Money Assistant - Shared Types
 * 
 * This module contains all shared TypeScript types and Zod schemas used across
 * the entire Smart Money Assistant system. These types form the contract between
 * mobile app, backend API, and Python microservices.
 * 
 * CRITICAL: All currency amounts MUST be stored as integer paise (1 INR = 100 paise)
 * to avoid floating-point arithmetic errors in financial calculations.
 */

import { z } from 'zod';

// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

/**
 * Transaction type - debit (money out) or credit (money in)
 */
export const TransactionType = {
  DEBIT: 'debit',
  CREDIT: 'credit',
} as const;

export type TransactionType = typeof TransactionType[keyof typeof TransactionType];

/**
 * Transaction categories for expense/income classification
 */
export const TransactionCategory = {
  FOOD: 'FOOD',
  TRANSPORT: 'TRANSPORT',
  UTILITIES: 'UTILITIES',
  ENTERTAINMENT: 'ENTERTAINMENT',
  HEALTHCARE: 'HEALTHCARE',
  SHOPPING: 'SHOPPING',
  TRANSFER: 'TRANSFER',
  OTHER: 'OTHER',
} as const;

export type TransactionCategory = typeof TransactionCategory[keyof typeof TransactionCategory];

/**
 * Insight generation period
 */
export const InsightPeriod = {
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY',
} as const;

export type InsightPeriod = typeof InsightPeriod[keyof typeof InsightPeriod];

/**
 * Types of AI-generated insights
 */
export const InsightType = {
  OVERSPEND_ALERT: 'OVERSPEND_ALERT',
  SAVING_OPPORTUNITY: 'SAVING_OPPORTUNITY',
  ANOMALY: 'ANOMALY',
  POSITIVE_TREND: 'POSITIVE_TREND',
  TAX_SAVING: 'TAX_SAVING',
} as const;

export type InsightType = typeof InsightType[keyof typeof InsightType];

/**
 * Insight severity levels
 */
export const InsightSeverity = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const;

export type InsightSeverity = typeof InsightSeverity[keyof typeof InsightSeverity];

/**
 * Supported locales for the app
 */
export const Locale = {
  EN: 'en', // English
  HI: 'hi', // Hindi
  TE: 'te', // Telugu
  TA: 'ta', // Tamil
} as const;

export type Locale = typeof Locale[keyof typeof Locale];

// ============================================================================
// TRANSACTION - Core Domain Model
// ============================================================================

/**
 * Transaction schema - represents a single financial transaction parsed from SMS
 * 
 * @property id - Unique transaction identifier
 * @property userId - User who owns this transaction (from Clerk)
 * @property amount - Transaction amount in paise (1 INR = 100 paise)
 * @property type - Whether money went out (debit) or came in (credit)
 * @property merchantRaw - Original merchant name from SMS
 * @property merchantNormalized - Cleaned/normalized merchant name
 * @property category - Primary category for this transaction
 * @property subcategory - Optional subcategory for finer classification
 * @property bankName - Name of the bank that sent the SMS
 * @property accountLast4 - Last 4 digits of account number
 * @property smsText - Original SMS text (for audit/debugging)
 * @property parsedAt - When this transaction was parsed from SMS
 * @property confidence - Confidence score (0-1) of the parsing accuracy
 * @property createdAt - Record creation timestamp
 * @property updatedAt - Record last update timestamp
 */
export const transactionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().min(1),
  amount: z.number().int().positive(),
  type: z.enum([TransactionType.DEBIT, TransactionType.CREDIT]),
  merchantRaw: z.string().min(1).max(500),
  merchantNormalized: z.string().min(1).max(200),
  category: z.enum([
    TransactionCategory.FOOD,
    TransactionCategory.TRANSPORT,
    TransactionCategory.UTILITIES,
    TransactionCategory.ENTERTAINMENT,
    TransactionCategory.HEALTHCARE,
    TransactionCategory.SHOPPING,
    TransactionCategory.TRANSFER,
    TransactionCategory.OTHER,
  ]),
  subcategory: z.string().max(100).optional(),
  bankName: z.string().min(1).max(100),
  accountLast4: z.string().length(4).optional(),
  smsText: z.string().min(1).max(2000),
  parsedAt: z.date(),
  confidence: z.number().min(0).max(1),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Transaction = z.infer<typeof transactionSchema>;

/**
 * Schema for creating a new transaction
 */
export const transactionCreateSchema = transactionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type TransactionCreateInput = z.infer<typeof transactionCreateSchema>;

/**
 * Schema for updating an existing transaction
 */
export const transactionUpdateSchema = transactionSchema.partial().omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>;

/**
 * Query parameters for listing transactions
 */
export const transactionListQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
  category: z.enum([
    TransactionCategory.FOOD,
    TransactionCategory.TRANSPORT,
    TransactionCategory.UTILITIES,
    TransactionCategory.ENTERTAINMENT,
    TransactionCategory.HEALTHCARE,
    TransactionCategory.SHOPPING,
    TransactionCategory.TRANSFER,
    TransactionCategory.OTHER,
  ]).optional(),
  type: z.enum([TransactionType.DEBIT, TransactionType.CREDIT]).optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

export type TransactionListQuery = z.infer<typeof transactionListQuerySchema>;

// ============================================================================
// INSIGHT - AI-Generated Financial Insights
// ============================================================================

/**
 * Insight schema - AI-generated financial insights from Claude API
 * 
 * @property id - Unique insight identifier
 * @property userId - User who owns this insight
 * @property period - Time period this insight covers (weekly/monthly)
 * @property generatedAt - When this insight was generated
 * @property type - Type of insight (overspend, saving opportunity, etc.)
 * @property title - Short, actionable title (max 100 chars)
 * @property body - Detailed explanation (max 1000 chars)
 * @property affectedCategories - Categories involved in this insight
 * @property deltaAmount - Amount difference in paise (positive or negative)
 * @property severity - How urgent/important this insight is
 * @property isRead - Whether user has viewed this insight
 * @property createdAt - Record creation timestamp
 */
export const insightSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().min(1),
  period: z.enum([InsightPeriod.WEEKLY, InsightPeriod.MONTHLY]),
  generatedAt: z.date(),
  type: z.enum([
    InsightType.OVERSPEND_ALERT,
    InsightType.SAVING_OPPORTUNITY,
    InsightType.ANOMALY,
    InsightType.POSITIVE_TREND,
    InsightType.TAX_SAVING,
  ]),
  title: z.string().min(1).max(100),
  body: z.string().min(1).max(1000),
  affectedCategories: z.array(z.enum([
    TransactionCategory.FOOD,
    TransactionCategory.TRANSPORT,
    TransactionCategory.UTILITIES,
    TransactionCategory.ENTERTAINMENT,
    TransactionCategory.HEALTHCARE,
    TransactionCategory.SHOPPING,
    TransactionCategory.TRANSFER,
    TransactionCategory.OTHER,
  ])),
  deltaAmount: z.number().int(),
  severity: z.enum([InsightSeverity.LOW, InsightSeverity.MEDIUM, InsightSeverity.HIGH]),
  isRead: z.boolean().default(false),
  createdAt: z.date(),
});

export type Insight = z.infer<typeof insightSchema>;

/**
 * Schema for creating a new insight
 */
export const insightCreateSchema = insightSchema.omit({
  id: true,
  createdAt: true,
});

export type InsightCreateInput = z.infer<typeof insightCreateSchema>;

// ============================================================================
// USER PROFILE
// ============================================================================

/**
 * User profile schema - user settings and preferences
 * 
 * @property id - Unique user identifier
 * @property clerkId - Clerk authentication ID
 * @property phoneNumber - User's phone number (for SMS reading)
 * @property monthlyBudget - User's monthly budget in paise
 * @property banks - List of banks user has accounts with
 * @property onboardingCompleted - Whether user finished onboarding
 * @property smsReadingEnabled - Whether SMS reading permission granted
 * @property notificationsEnabled - Whether push notifications enabled
 * @property locale - User's preferred language
 * @property createdAt - Account creation timestamp
 * @property updatedAt - Profile last update timestamp
 */
export const userProfileSchema = z.object({
  id: z.string().uuid(),
  clerkId: z.string().min(1),
  phoneNumber: z.string().regex(/^\+91[6-9]\d{9}$/),
  monthlyBudget: z.number().int().positive(),
  banks: z.array(z.string().min(1).max(100)),
  onboardingCompleted: z.boolean().default(false),
  smsReadingEnabled: z.boolean().default(false),
  notificationsEnabled: z.boolean().default(true),
  locale: z.enum([Locale.EN, Locale.HI, Locale.TE, Locale.TA]).default(Locale.EN),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type UserProfile = z.infer<typeof userProfileSchema>;

/**
 * Schema for creating a new user profile
 */
export const userProfileCreateSchema = userProfileSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type UserProfileCreateInput = z.infer<typeof userProfileCreateSchema>;

/**
 * Schema for updating user profile
 */
export const userProfileUpdateSchema = userProfileSchema.partial().omit({
  id: true,
  clerkId: true,
  createdAt: true,
});

export type UserProfileUpdateInput = z.infer<typeof userProfileUpdateSchema>;

// ============================================================================
// SMS PARSE RESULT
// ============================================================================

/**
 * SMS parse result - output from SMS parsing service
 * 
 * @property raw - Original SMS text
 * @property parsed - Parsed transaction (null if parsing failed)
 * @property confidence - Confidence score (0-1) of parsing accuracy
 * @property error - Error message if parsing failed
 */
export const smsParseResultSchema = z.object({
  raw: z.string().min(1).max(2000),
  parsed: transactionCreateSchema.nullable(),
  confidence: z.number().min(0).max(1),
  error: z.string().optional(),
});

export type SmsParseResult = z.infer<typeof smsParseResultSchema>;

// ============================================================================
// BULLMQ JOB TYPES
// ============================================================================

/**
 * Job data for insight generation
 * 
 * @property userId - User to generate insights for
 * @property period - Time period to analyze
 * @property forceRegenerate - Force regeneration even if cached
 */
export const insightJobDataSchema = z.object({
  userId: z.string().min(1),
  period: z.enum([InsightPeriod.WEEKLY, InsightPeriod.MONTHLY]),
  forceRegenerate: z.boolean().default(false),
});

export type InsightJobData = z.infer<typeof insightJobDataSchema>;

/**
 * Job data for SMS processing
 * 
 * @property userId - User who received the SMS
 * @property smsText - Raw SMS text to parse
 * @property senderId - SMS sender ID (bank identifier)
 * @property receivedAt - When SMS was received
 */
export const smsProcessJobDataSchema = z.object({
  userId: z.string().min(1),
  smsText: z.string().min(1).max(2000),
  senderId: z.string().min(1).max(20),
  receivedAt: z.date(),
});

export type SmsProcessJobData = z.infer<typeof smsProcessJobDataSchema>;

/**
 * Job data for sending notifications
 * 
 * @property userId - User to send notification to
 * @property title - Notification title
 * @property body - Notification body text
 * @property data - Additional data payload
 */
export const notificationJobDataSchema = z.object({
  userId: z.string().min(1),
  title: z.string().min(1).max(100),
  body: z.string().min(1).max(500),
  data: z.record(z.unknown()).optional(),
});

export type NotificationJobData = z.infer<typeof notificationJobDataSchema>;

// ============================================================================
// API RESPONSE WRAPPERS
// ============================================================================

/**
 * Pagination metadata
 * 
 * @property total - Total number of items
 * @property limit - Items per page
 * @property offset - Current offset
 * @property hasMore - Whether more items exist
 */
export const paginationMetaSchema = z.object({
  total: z.number().int().min(0),
  limit: z.number().int().min(1),
  offset: z.number().int().min(0),
  hasMore: z.boolean(),
});

export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

/**
 * Generic API response wrapper
 * 
 * @property data - Response payload
 * @property meta - Optional metadata (pagination, etc.)
 */
export function apiResponseSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    data: dataSchema,
    meta: paginationMetaSchema.optional(),
  });
}

export type ApiResponse<T> = {
  data: T;
  meta?: PaginationMeta;
};

/**
 * API error response
 * 
 * @property code - Error code (HTTP status or custom code)
 * @property message - Human-readable error message
 * @property details - Additional error details
 */
export const apiErrorSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  details: z.record(z.unknown()).optional(),
});

export type ApiError = z.infer<typeof apiErrorSchema>;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Convert rupees to paise (integer representation)
 * 
 * @param rupees - Amount in rupees (can have decimals)
 * @returns Amount in paise (integer)
 * 
 * @example
 * rupeesToPaise(100.50) // returns 10050
 * rupeesToPaise(1234.56) // returns 123456
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Convert paise to rupees (decimal representation)
 * 
 * @param paise - Amount in paise (integer)
 * @returns Amount in rupees (decimal)
 * 
 * @example
 * paiseToRupees(10050) // returns 100.50
 * paiseToRupees(123456) // returns 1234.56
 */
export function paiseToRupees(paise: number): number {
  return paise / 100;
}

/**
 * Format amount in paise as Indian Rupee currency string
 * 
 * @param paise - Amount in paise (integer)
 * @param locale - Locale for formatting (default: 'en-IN')
 * @returns Formatted currency string
 * 
 * @example
 * formatINR(10050) // returns "₹100.50"
 * formatINR(123456) // returns "₹1,234.56"
 */
export function formatINR(paise: number, locale: string = 'en-IN'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paiseToRupees(paise));
}

// ============================================================================
// RE-EXPORTS (for backward compatibility)
// ============================================================================

// Note: Individual type files are not exported to avoid circular dependencies
// All types are defined in this file
