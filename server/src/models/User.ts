import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'admin' | 'waiter' | 'kitchen';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  branch?: string;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'waiter', 'kitchen'], required: true },
  branch: { type: String },
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);
