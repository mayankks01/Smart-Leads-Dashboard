import bcrypt from 'bcryptjs';
import { model, Schema, type HydratedDocument } from 'mongoose';

export type UserRole = 'admin' | 'sales';

export interface UserDocument {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true, minlength: 2 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'sales'], default: 'sales' },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(password: string) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const { passwordHash, ...safeUser } = ret;
    return safeUser;
  },
});

export type UserHydratedDocument = HydratedDocument<UserDocument>;
export const User = model<UserDocument>('User', userSchema);
