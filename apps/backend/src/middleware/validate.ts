import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/ApiError';

type Schemas = {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
};

export const validate = (schemas: Schemas) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const setReq = (key: string, value: unknown) => {
        try {
          // try normal assignment first
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (req as any)[key] = value;
        } catch {
          // when Express exposes a getter-only property, override it
          Object.defineProperty(req, key, {
            value,
            writable: true,
            configurable: true,
            enumerable: true,
          });
        }
      };

      if (schemas.body) {
        setReq('body', schemas.body.parse(req.body));
      }

      if (schemas.query) {
        setReq('query', schemas.query.parse(req.query));
      }

      if (schemas.params) {
        setReq('params', schemas.params.parse(req.params));
      }

      next();
    } catch (error) {
      next(error instanceof Error ? error : new ApiError(400, 'Invalid request payload'));
    }
  };
};
