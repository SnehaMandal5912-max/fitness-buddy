import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z, type ZodTypeAny } from 'zod';
import { config } from '../config.js';
import { db } from '../database/index.js';
import { AIError } from '../services/granite.js';

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export interface AuthedRequest extends Request { userId: string }

export const h = (fn: (req: AuthedRequest, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { fn(req as AuthedRequest, res).catch(next); };

export function parse<S extends ZodTypeAny>(schema: S, input: unknown): z.infer<S> {
  const out = schema.safeParse(input);
  if (!out.success) {
    const first = out.error.issues[0];
    throw new HttpError(400, `${first.path.join('.') || 'input'}: ${first.message}`);
  }
  return out.data;
}

export async function auth(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, '') ?? '';
    const payload = jwt.verify(token, config.jwtSecret) as { sub: string; v: number };
    const [user] = await db.find('users', { id: payload.sub });
    if (!user || user.tokenVersion !== payload.v) throw new Error('stale');
    (req as AuthedRequest).userId = user.id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again.' });
  }
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = err instanceof HttpError ? err.status : err instanceof AIError ? 502 : err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong on the server.' : err.message });
}
