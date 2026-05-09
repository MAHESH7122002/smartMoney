import mongoose, { Schema, Document } from 'mongoose';

/**
 * Insight document interface.
 */
export interface IInsight extends Document {
  userId: string;
  type: 'SAVINGS_OPPORTUNITY' | 'OVERSPEND_ALERT' | 'TREND_INFO' | 'WARNING_NUDGE' | 'MILESTONE_WIN';
  title: string;
  body: string;
  savingsAmount: number | null; // In paise (integer)
  category: string | null;
  period: 'WEEKLY' | 'MONTHLY';
  dismissed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Insight schema.
 */
const insightSchema = new Schema<IInsight>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['SAVINGS_OPPORTUNITY', 'OVERSPEND_ALERT', 'TREND_INFO', 'WARNING_NUDGE', 'MILESTONE_WIN'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    savingsAmount: {
      type: Number,
      default: null,
    },
    category: {
      type: String,
      default: null,
    },
    period: {
      type: String,
      enum: ['WEEKLY', 'MONTHLY'],
      required: true,
    },
    dismissed: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for common queries
insightSchema.index({ userId: 1, dismissed: 1, createdAt: -1 });
insightSchema.index({ userId: 1, period: 1, createdAt: -1 });

export const Insight = mongoose.model<IInsight>('Insight', insightSchema);
