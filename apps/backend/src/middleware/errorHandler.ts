import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(404, 'Route not found'));
};

export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: error.flatten() });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ success: false, message: 'Invalid resource identifier' });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: error.errors });
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({ success: false, message: error.message, details: error.details });
  }

  const message = error instanceof Error ? error.message : 'Internal server error';
  return res.status(500).json({ success: false, message });
};
