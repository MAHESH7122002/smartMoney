import { z } from 'zod';

// Transaction type enum
export const TransactionType = {
  DEBIT: 'debit',
  CREDIT: 'credit',
} as const;

export type TransactionType = typeof TransactionType[keyof typeof TransactionType];

// Transaction category enum
export const TransactionCategory = {
  FOOD: 'food',
  TRANSPORT: 'transport',
  SHOPPING: 'shopping',
  BILLS: 'bills',
  ENTERTAINMENT: 'entertainment',
  HEALTHCARE: 'healthcare',
  EDUCATION: 'education',
  INVESTMENT: 'investment',
  SALARY: 'salary',
  OTHER: 'other',
} as const;

export type TransactionCategory = typeof TransactionCategory[keyof typeof TransactionCategory];

// Zod schema for transaction
export const transactionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  amount: z.number().int().positive(), // Amount in paise
  type: z.enum([TransactionType.DEBIT, TransactionType.CREDIT]),
  category: z.enum([
    TransactionCategory.FOOD,
    TransactionCategory.TRANSPORT,
    TransactionCategory.SHOPPING,
    TransactionCategory.BILLS,
    TransactionCategory.ENTERTAINMENT,
    TransactionCategory.HEALTHCARE,
    TransactionCategory.EDUCATION,
    TransactionCategory.INVESTMENT,
    TransactionCategory.SALARY,
    TransactionCategory.OTHER,
  ]),
  description: z.string().min(1).max(500),
  date: z.date(),
  source: z.enum(['manual', 'sms', 'bank_sync']),
  merchantName: z.string().optional(),
  accountNumber: z.string().optional(),
  balance: z.number().int().optional(), // Balance in paise
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Transaction = z.infer<typeof transactionSchema>;

// Schema for creating a transaction
export const transactionCreateSchema = transactionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type TransactionCreateInput = z.infer<typeof transactionCreateSchema>;

// Schema for updating a transaction
export const transactionUpdateSchema = transactionSchema.partial().omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>;

// Schema for transaction list query
export const transactionListQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
  category: z.enum([
    TransactionCategory.FOOD,
    TransactionCategory.TRANSPORT,
    TransactionCategory.SHOPPING,
    TransactionCategory.BILLS,
    TransactionCategory.ENTERTAINMENT,
    TransactionCategory.HEALTHCARE,
    TransactionCategory.EDUCATION,
    TransactionCategory.INVESTMENT,
    TransactionCategory.SALARY,
    TransactionCategory.OTHER,
  ]).optional(),
  type: z.enum([TransactionType.DEBIT, TransactionType.CREDIT]).optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

export type TransactionListQuery = z.infer<typeof transactionListQuerySchema>;
