import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const signAuthToken = (payload: { id: string; email: string; name: string; role: 'admin' | 'sales' }) => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
};
