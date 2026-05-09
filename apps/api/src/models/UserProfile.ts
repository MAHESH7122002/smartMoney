import mongoose, { Schema, Document } from 'mongoose';

/**
 * Category budget subdocument interface.
 */
interface ICategoryBudget {
  category: string;
  amount: number; // In paise (integer)
}

/**
 * User profile document interface.
 */
export interface IUserProfile extends Document {
  userId: string;
  monthlyBudget: number | null; // In paise (integer)
  categoryBudgets: ICategoryBudget[];
  currency: string;
  fcmToken: string | null;
  notificationsEnabled: boolean;
  insightFrequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Category budget schema.
 */
const categoryBudgetSchema = new Schema<ICategoryBudget>(
  {
    category: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

/**
 * User profile schema.
 */
const userProfileSchema = new Schema<IUserProfile>(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    monthlyBudget: {
      type: Number,
      default: null,
    },
    categoryBudgets: {
      type: [categoryBudgetSchema],
      default: [],
    },
    currency: {
      type: String,
      default: 'INR',
    },
    fcmToken: {
      type: String,
      default: null,
    },
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },
    insightFrequency: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY'],
      default: 'WEEKLY',
    },
  },
  {
    timestamps: true,
  }
);

export const UserProfile = mongoose.model<IUserProfile>('UserProfile', userProfileSchema);
