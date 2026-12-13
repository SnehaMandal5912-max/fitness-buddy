import { Router } from 'express';
import { z } from 'zod';
import { db } from '../database/index.js';
import { h, HttpError, parse } from '../middleware/index.js';

export const dataRouter = Router();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const HABITS = ['water', 'exercise', 'walking', 'sleep', 'eating', 'stretching'] as const;

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(60),
  age: z.coerce.number().int().min(13, 'You must be at least 13').max(100),
  gender: z.string().max(30).optional().default(''),
  heightCm: z.coerce.number().min(100).max(250),
  weightKg: z.coerce.number().min(25).max(300),
  goal: z.enum(['Weight Loss', 'Muscle Gain', 'General Fitness', 'Flexibility', 'Maintaining a Healthy Lifestyle']),
  activityLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  workoutMinutes: z.coerce.number().int().min(5).max(120),
  workoutPreference: z.string().max(60),
  diet: z.enum(['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan']),
  allergies: z.array(z.string().trim().max(30)).max(15),
});

const settingsSchema = z.object({
  waterGoal: z.number().int().min(4).max(16),
  stepGoal: z.number().int().min(1000).max(30000),
  activeGoal: z.number().int().min(10).max(180),
  reminders: z.object({
    enabled: z.boolean(),
    water: z.boolean(), workout: z.boolean(), sleep: z.boolean(),
    workoutTime: z.string().regex(/^\d{2}:\d{2}$/), sleepTime: z.string().regex(/^\d{2}:\d{2}$/),
    waterEveryMinutes: z.number().int().min(30).max(240),
  }),
});
export const DEFAULT_SETTINGS = {
  waterGoal: 8, stepGoal: 7000, activeGoal: 30,
  reminders: { enabled: false, water: true, workout: true, sleep: true, workoutTime: '18:00', sleepTime: '22:30', waterEveryMinutes: 90 },
};

export async function getProfile(userId: string) {
  const [row] = await db.find('user_profiles', { userId });
  return row ?? null;
}

dataRouter.get('/profile', h(async (req, res) => {
  const row = await getProfile(req.userId);
  res.json({ profile: row?.profile ?? null, settings: row?.settings ?? DEFAULT_SETTINGS });
}));

dataRouter.put('/profile', h(async (req, res) => {
  const profile = parse(profileSchema, req.body);
  const row = await getProfile(req.userId);
  if (row) await db.update('user_profiles', row.id, { profile });
  else {
    await db.insert('user_profiles', { userId: req.userId, profile, settings: DEFAULT_SETTINGS });
    await db.insert('progress_entries', { userId: req.userId, date: parse(date, req.query.date), weightKg: profile.weightKg, note: 'Starting point' });
  }
  res.json({ profile });
}));

dataRouter.put('/settings', h(async (req, res) => {
  const settings = parse(settingsSchema, req.body);
  const row = await getProfile(req.userId);
  if (!row) throw new HttpError(400, 'Complete your profile first.');
  await db.update('user_profiles', row.id, { settings });
  res.json({ settings });
}));

/* ---------- Daily log: habits, water, steps, calories, active minutes, challenge ---------- */
export const emptyDay = (d: string) => ({ date: d, habits: {} as Record<string, boolean>, water: 0, steps: 0, calories: 0, activeMinutes: 0, challengeDone: false });

export async function upsertDay(userId: string, d: string, change: (day: any) => any) {
  const [row] = await db.find('habit_tracking', { userId, date: d });
  const base = row ?? emptyDay(d);
  const patch = change(base);
  return row ? db.update('habit_tracking', row.id, patch) : db.insert('habit_tracking', { ...base, ...patch, userId });
}

dataRouter.get('/days', h(async (req, res) => {
  res.json({ days: await db.find('habit_tracking', { userId: req.userId }) });
}));

dataRouter.patch('/days/:date', h(async (req, res) => {
  const d = parse(date, req.params.date);
  const body = parse(z.object({
    habits: z.partialRecord(z.enum(HABITS), z.boolean()).optional(),
    water: z.number().int().min(0).max(30).optional(),
    steps: z.number().int().min(0).max(100000).optional(),
    calories: z.number().int().min(0).max(10000).optional(),
    activeMinutes: z.number().int().min(0).max(1440).optional(),
    challengeDone: z.boolean().optional(),
  }), req.body);
  const { waterGoal } = (await getProfile(req.userId))?.settings ?? DEFAULT_SETTINGS;
  const day = await upsertDay(req.userId, d, (cur) => {
    const habits = { ...cur.habits, ...body.habits };
    if (body.water !== undefined) habits.water = body.water >= waterGoal;
    return { ...body, habits };
  });
  res.json({ day });
}));

/* ---------- Progress entries ---------- */
dataRouter.get('/progress', h(async (req, res) => {
  const entries = await db.find('progress_entries', { userId: req.userId });
  res.json({ entries: entries.sort((a, b) => a.date.localeCompare(b.date)) });
}));

dataRouter.post('/progress', h(async (req, res) => {
  const measure = (min: number, max: number) => z.number().min(min).max(max).optional();
  const body = parse(z.object({
    date, weightKg: measure(25, 300), waistCm: measure(30, 250), pushups: measure(0, 500),
    plankSeconds: measure(0, 3600), energy: measure(1, 5), note: z.string().max(200).optional(),
  }).refine((b) => Object.keys(b).length > 1, 'Add at least one measurement or note'), req.body);
  res.status(201).json({ entry: await db.insert('progress_entries', { ...body, userId: req.userId }) });
}));

dataRouter.delete('/progress/:id', h(async (req, res) => {
  await db.remove('progress_entries', { id: String(req.params.id), userId: req.userId });
  res.json({ ok: true });
}));
