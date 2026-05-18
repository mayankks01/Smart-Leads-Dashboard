import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { signAuthToken } from '../utils/token';
import { sendResponse } from '../utils/sendResponse';

const sanitizeUser = (user: { _id: unknown; name: string; email: string; role: 'admin' | 'sales' }) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
});

export const register = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body as { name: string; email: string; password: string; role?: 'admin' | 'sales' };
  const existingUserCount = await User.countDocuments();
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: existingUserCount === 0 ? role ?? 'admin' : 'sales',
  });

  const token = signAuthToken(sanitizeUser(user));
  return sendResponse(res, 201, { user: sanitizeUser(user), token });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signAuthToken(sanitizeUser(user));
  return sendResponse(res, 200, { user: sanitizeUser(user), token });
};

export const me = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  return sendResponse(res, 200, { user: req.user });
};
