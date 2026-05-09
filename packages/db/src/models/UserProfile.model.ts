import mongoose, { Schema, Document } from 'mongoose';

/**
 * Category budget subdocument interface.
 */
export interface ICategoryBudget {
  category: string;
  amount: number; // In paise (integer)
}

/**
 * User profile document interface.
 * Extends mongoose Document for full type safety.
 */
export interface IUserProfile extends Document {
  _id: mongoose.Types.ObjectId;
  userId: string; // Clerk user ID
  clerkId: string; // Clerk user ID (duplicate for clarity)
  phoneNumber: string;
  monthlyBudget: number | null; // In paise (integer)
  categoryBudgets: ICategoryBudget[];
  currency: string;
  fcmToken: string | null;
  notificationsEnabled: boolean;
  insightFrequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  onboardingCompleted: boolean;
  smsPermissionGranted: boolean;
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
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    phoneNumber: {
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
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    smsPermissionGranted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────

// Unique indexes for user identification
userProfileSchema.index({ clerkId: 1 }, { unique: true });
userProfileSchema.index({ phoneNumber: 1 }, { unique: true });
userProfileSchema.index({ userId: 1 }, { unique: true });

// Index for FCM token lookups
userProfileSchema.index({ fcmToken: 1 }, { sparse: true });

// ─── Export Model ────────────────────────────────────────────────────────────

export const UserProfile = mongoose.model<IUserProfile>('UserProfile', userProfileSchema);
