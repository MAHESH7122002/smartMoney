import mongoose, { Schema, Document, Model } from 'mongoose';
import crypto from 'crypto';

/**
 * Transaction document interface.
 * Extends mongoose Document for full type safety.
 */
export interface ITransaction extends Document {
  _id: mongoose.Types.ObjectId;
  userId: string;
  amount: number; // In paise (integer)
  category: string;
  subcategory: string | null;
  merchantName: string;
  description: string | null;
  date: Date;
  source: 'SMS' | 'MANUAL' | 'BANK_SYNC';
  smsId: string | null;
  smsHash: string | null; // SHA256 hash for deduplication
  categoryConfidence: number; // 0.0 to 1.0
  parsedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Virtual
  amountFormatted: string;
}

/**
 * Transaction model interface with static methods.
 */
export interface ITransactionModel extends Model<ITransaction> {
  findDuplicates(
    userId: string,
    amount: number,
    timestamp: Date,
    sender?: string,
    body?: string
  ): Promise<ITransaction | null>;
  
  generateSmsHash(sender: string, body: string, timestamp: Date): string;
}

/**
 * Transaction schema.
 */
const transactionSchema = new Schema<ITransaction, ITransactionModel>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    subcategory: {
      type: String,
      default: null,
    },
    merchantName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: null,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    source: {
      type: String,
      enum: ['SMS', 'MANUAL', 'BANK_SYNC'],
      required: true,
    },
    smsId: {
      type: String,
      default: null,
      sparse: true,
    },
    smsHash: {
      type: String,
      default: null,
      unique: true,
      sparse: true,
    },
    categoryConfidence: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
      default: 1.0,
    },
    parsedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────

// Compound index for listing user transactions by date
transactionSchema.index({ userId: 1, parsedAt: -1 });

// Compound index for category filtering
transactionSchema.index({ userId: 1, category: 1 });

// Unique index for SMS deduplication
transactionSchema.index({ smsHash: 1 }, { unique: true, sparse: true });

// Index for date range queries
transactionSchema.index({ userId: 1, date: -1 });

// ─── Virtual Properties ──────────────────────────────────────────────────────

/**
 * Virtual property: formatted amount in INR.
 * Converts paise to rupees with Indian formatting.
 */
transactionSchema.virtual('amountFormatted').get(function (this: ITransaction): string {
  const rupees = this.amount / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
});

// ─── Static Methods ──────────────────────────────────────────────────────────

/**
 * Generate SHA256 hash for SMS deduplication.
 * 
 * @param sender - SMS sender ID
 * @param body - SMS message body
 * @param timestamp - SMS timestamp
 * @returns SHA256 hash string
 */
transactionSchema.statics.generateSmsHash = function (
  sender: string,
  body: string,
  timestamp: Date
): string {
  const data = `${sender}|${body}|${timestamp.toISOString()}`;
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Find duplicate transaction by SMS hash or similar transaction.
 * 
 * @param userId - User ID
 * @param amount - Transaction amount in paise
 * @param timestamp - Transaction timestamp
 * @param sender - Optional SMS sender for hash generation
 * @param body - Optional SMS body for hash generation
 * @returns Duplicate transaction or null
 */
transactionSchema.statics.findDuplicates = async function (
  userId: string,
  amount: number,
  timestamp: Date,
  sender?: string,
  body?: string
): Promise<ITransaction | null> {
  // If SMS data provided, check by hash first
  if (sender && body) {
    const smsHash = this.generateSmsHash(sender, body, timestamp);
    const hashDuplicate = await this.findOne({ smsHash }).lean();
    if (hashDuplicate) {
      return hashDuplicate;
    }
  }

  // Fallback: check for similar transaction (same user, amount, within 5 minutes)
  const timeWindow = 5 * 60 * 1000; // 5 minutes in milliseconds
  const startTime = new Date(timestamp.getTime() - timeWindow);
  const endTime = new Date(timestamp.getTime() + timeWindow);

  const similarTransaction = await this.findOne({
    userId,
    amount,
    date: {
      $gte: startTime,
      $lte: endTime,
    },
  }).lean();

  return similarTransaction;
};

// ─── Export Model ────────────────────────────────────────────────────────────

export const Transaction = mongoose.model<ITransaction, ITransactionModel>(
  'Transaction',
  transactionSchema
);
