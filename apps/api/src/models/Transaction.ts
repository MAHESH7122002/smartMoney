import mongoose, { Schema, Document } from 'mongoose';

/**
 * Transaction document interface.
 */
export interface ITransaction extends Document {
  userId: string;
  amount: number; // In paise (integer)
  category: string;
  subcategory: string | null;
  merchantName: string;
  description: string | null;
  date: Date;
  source: 'SMS' | 'MANUAL' | 'BANK_SYNC';
  smsId: string | null;
  categoryConfidence: number; // 0.0 to 1.0
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Transaction schema.
 */
const transactionSchema = new Schema<ITransaction>(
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
      unique: true,
    },
    categoryConfidence: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
      default: 1.0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for common queries
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1, date: -1 });
transactionSchema.index({ userId: 1, smsId: 1 });

export const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
