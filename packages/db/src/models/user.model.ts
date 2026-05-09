import mongoose, { type Document, Schema } from 'mongoose';

export interface UserDocument extends Document {
  clerkId: string;
  phoneNumber: string;
  monthlyBudget: number;
  banks: string[];
  onboardingCompleted: boolean;
  smsReadingEnabled: boolean;
  notificationsEnabled: boolean;
  locale: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    phoneNumber: { type: String, required: true },
    monthlyBudget: { type: Number, required: true },
    banks: [{ type: String }],
    onboardingCompleted: { type: Boolean, default: false },
    smsReadingEnabled: { type: Boolean, default: false },
    notificationsEnabled: { type: Boolean, default: true },
    locale: { type: String, default: 'en' },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = (ret._id as mongoose.Types.ObjectId).toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const UserModel = mongoose.model<UserDocument>('User', userSchema);
