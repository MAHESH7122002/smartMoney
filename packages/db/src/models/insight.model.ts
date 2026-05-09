import mongoose, { Schema, Document } from 'mongoose';

/**
 * Insight document interface.
 * Extends mongoose Document for full type safety.
 */
export interface IInsight extends Document {
  _id: mongoose.Types.ObjectId;
  userId: string;
  type: 'SAVINGS_OPPORTUNITY' | 'OVERSPEND_ALERT' | 'TREND_INFO' | 'WARNING_NUDGE' | 'MILESTONE_WIN';
  title: string;
  body: string;
  savingsAmount: number | null; // In paise (integer)
  category: string | null;
  period: 'WEEKLY' | 'MONTHLY';
  dismissed: boolean;
  generatedAt: Date;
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
    generatedAt: {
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

// Compound index for listing user insights by period and date
insightSchema.index({ userId: 1, period: 1, generatedAt: -1 });

// Compound index for filtering dismissed insights
insightSchema.index({ userId: 1, dismissed: 1, generatedAt: -1 });

// TTL index: automatically delete insights after 90 days
insightSchema.index(
  { generatedAt: 1 },
  {
    expireAfterSeconds: 90 * 24 * 60 * 60, // 90 days in seconds
  }
);

// ─── Export Model ────────────────────────────────────────────────────────────

export const Insight = mongoose.model<IInsight>('Insight', insightSchema);
