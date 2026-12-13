import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config.js';
import { db } from '../database/index.js';
import { auth, h, HttpError, parse } from '../middleware/index.js';

export const authRouter = Router();
authRouter.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again in a few minutes.' } }));

const email = z.string().trim().toLowerCase().email('Enter a valid email');
const password = z.string().min(8, 'Use at least 8 characters').max(72)
  .regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number');
const sign = (u: any) => jwt.sign({ sub: u.id, v: u.tokenVersion }, config.jwtSecret, { expiresIn: '7d' });
const sha = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const publicUser = (u: any) => ({ id: u.id, email: u.email });

authRouter.post('/register', h(async (req, res) => {
  const body = parse(z.object({ email, password }), req.body);
  if ((await db.find('users', { email: body.email })).length) throw new HttpError(409, 'An account with this email already exists.');
  const user = await db.insert('users', { email: body.email, passwordHash: await bcrypt.hash(body.password, 12), tokenVersion: 0 });
  res.status(201).json({ token: sign(user), user: publicUser(user) });
}));

authRouter.post('/login', h(async (req, res) => {
  const body = parse(z.object({ email, password: z.string().min(1, 'Enter your password') }), req.body);
  const [user] = await db.find('users', { email: body.email });
  if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) throw new HttpError(401, 'Incorrect email or password.');
  res.json({ token: sign(user), user: publicUser(user) });
}));

/** No e-mail service is bundled: the reset link is printed in the server terminal for whoever runs the app. */
authRouter.post('/forgot', h(async (req, res) => {
  const body = parse(z.object({ email }), req.body);
  const [user] = await db.find('users', { email: body.email });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    await db.update('users', user.id, { resetHash: sha(token), resetExpires: Date.now() + 30 * 60 * 1000 });
    console.log(`\n[password reset] ${body.email}\n${config.clientUrl}/reset-password?token=${token}&email=${encodeURIComponent(body.email)}\n(valid for 30 minutes)\n`);
  }
  res.json({ message: 'If that account exists, a reset link has been created. In this local setup it appears in the server terminal.' });
}));

authRouter.post('/reset', h(async (req, res) => {
  const body = parse(z.object({ email, token: z.string().min(10), password }), req.body);
  const [user] = await db.find('users', { email: body.email });
  if (!user?.resetHash || user.resetHash !== sha(body.token) || Date.now() > user.resetExpires) throw new HttpError(400, 'This reset link is invalid or has expired.');
  await db.update('users', user.id, { passwordHash: await bcrypt.hash(body.password, 12), resetHash: null, tokenVersion: user.tokenVersion + 1 });
  res.json({ message: 'Password updated. You can log in now.' });
}));

authRouter.get('/me', auth, h(async (req, res) => {
  const [user] = await db.find('users', { id: req.userId });
  res.json({ user: publicUser(user) });
}));
