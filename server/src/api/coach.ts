import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { aiLive, config } from '../config.js';
import { db } from '../database/index.js';
import { h, HttpError, parse, type AuthedRequest } from '../middleware/index.js';
import { complete, stream, type Msg } from '../services/granite.js';
import { demoReply } from '../services/demo.js';
import { coachPrompt, mealPrompt } from '../services/prompts.js';
import { allowed, conflict, libraryPlan, MEALS, recipeText } from '../services/meals.js';
import { generateWorkout } from '../services/workouts.js';
import { getProfile, upsertDay } from './data.js';

export const coachRouter = Router();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const aiLimit = rateLimit({
  windowMs: 60_000, limit: 15, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => (req as AuthedRequest).userId,
  message: { error: 'You are sending requests very quickly. Wait a moment.' },
});

/* ---------- Chat ---------- */
coachRouter.get('/chat', h(async (req, res) => {
  res.json({ messages: await db.find('chat_history', { userId: req.userId }) });
}));
coachRouter.delete('/chat', h(async (req, res) => {
  await db.remove('chat_history', { userId: req.userId });
  res.json({ ok: true });
}));

// Streams newline-delimited JSON: {type:"delta"|"done"|"error"}
coachRouter.post('/chat', aiLimit, h(async (req, res) => {
  const { message } = parse(z.object({ message: z.string().trim().min(1, 'Type a message').max(1500) }), req.body);
  const profile = (await getProfile(req.userId))?.profile ?? null;
  const history = (await db.find('chat_history', { userId: req.userId })).slice(-12);
  const messages: Msg[] = [
    { role: 'system', content: coachPrompt(profile) },
    ...history.map((m) => ({ role: m.role, content: m.content }) as Msg),
    { role: 'user', content: message },
  ];
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  const send = (obj: unknown) => res.write(JSON.stringify(obj) + '\n');
  try {
    let reply: string;
    if (aiLive()) {
      reply = await stream(messages, (text) => send({ type: 'delta', text }));
    } else {
      reply = demoReply(message, profile);
      for (const text of reply.match(/\S+\s*/g) ?? []) {
        send({ type: 'delta', text });
        await new Promise((r) => setTimeout(r, 12));
      }
    }
    const source = aiLive() ? 'granite' : 'demo';
    await db.insert('chat_history', { userId: req.userId, role: 'user', content: message });
    const saved = await db.insert('chat_history', { userId: req.userId, role: 'assistant', content: reply, source });
    send({ type: 'done', message: saved });
  } catch (err: any) {
    console.error(err);
    send({ type: 'error', error: err.message || 'The coach could not reply.' });
  }
  res.end();
}));

/* ---------- Motivation & weekly summary ---------- */
const QUOTES = [
  'Small steps every day add up to big change.', 'You do not have to be extreme, just consistent.',
  'The workout you do beats the perfect one you skip.', 'Rest is part of training, not a break from it.',
  'Progress is strength, sleep and mood too, not only the scale.', 'Show up for five minutes. Momentum does the rest.',
  'Be the kind of friend to yourself that you are to others.',
];

coachRouter.post('/motivation', aiLimit, h(async (req, res) => {
  const { date: d, fresh } = parse(z.object({ date, fresh: z.boolean().optional() }), req.body);
  if (!aiLive()) {
    const i = fresh ? Math.floor(Math.random() * QUOTES.length) : [...d].reduce((a, c) => a + c.charCodeAt(0), 0) % QUOTES.length;
    return res.json({ text: QUOTES[i], source: 'library' });
  }
  const profile = (await getProfile(req.userId))?.profile ?? null;
  const text = await complete([
    { role: 'system', content: coachPrompt(profile) },
    { role: 'user', content: `Write one short, original motivational message (max 25 words) for me for ${d}. No quotation marks, no attribution.` },
  ], 80);
  res.json({ text: text.trim().replace(/^["']|["']$/g, ''), source: 'granite' });
}));

coachRouter.post('/summary', aiLimit, h(async (req, res) => {
  const { stats } = parse(z.object({ stats: z.object({
    workouts: z.number(), minutes: z.number(), habitPercent: z.number(), waterAverage: z.number(), steps: z.number(), streak: z.number(),
  }) }), req.body);
  const facts = `${stats.workouts} workouts, ${stats.minutes} active minutes, ${stats.habitPercent}% habits done, ${stats.waterAverage} glasses of water per day on average, ${stats.steps} steps, ${stats.streak}-day streak`;
  if (!aiLive()) {
    const tip = stats.workouts === 0 ? 'Plan one short session this week.' : stats.habitPercent < 50 ? 'Pick one habit to focus on next week.' : 'Great consistency. Keep your rest days too.';
    return res.json({ text: `Last 7 days: ${facts}. ${tip}`, source: 'library' });
  }
  const profile = (await getProfile(req.userId))?.profile ?? null;
  const text = await complete([
    { role: 'system', content: coachPrompt(profile) },
    { role: 'user', content: `My last 7 days: ${facts}. Give a 3-sentence weekly summary with one achievable focus for next week. Use only these numbers.` },
  ], 220);
  res.json({ text: text.trim(), source: 'granite' });
}));

/* ---------- Workouts ---------- */
coachRouter.post('/workouts/generate', h(async (req, res) => {
  const body = parse(z.object({
    category: z.enum(['Full Body', 'Upper Body', 'Lower Body', 'Core & Abs', 'Cardio', 'Yoga & Stretching']),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    goal: z.string().max(60), minutes: z.number().int().min(5).max(90),
    equipment: z.array(z.enum(['None', 'Dumbbells', 'Resistance Band', 'Chair'])).max(4),
    seed: z.number().int().optional(),
  }), req.body);
  const plan = await db.insert('workout_plans', { userId: req.userId, ...generateWorkout(body) });
  res.status(201).json({ plan });
}));

coachRouter.get('/workouts/latest', h(async (req, res) => {
  const plans = await db.find('workout_plans', { userId: req.userId });
  res.json({ plan: plans.at(-1) ?? null });
}));

coachRouter.get('/workouts/history', h(async (req, res) => {
  const rows = await db.find('workout_history', { userId: req.userId });
  res.json({ history: rows.reverse() });
}));

coachRouter.post('/workouts/history', h(async (req, res) => {
  const body = parse(z.object({
    date, title: z.string().max(80), category: z.string().max(40),
    minutes: z.number().int().min(0).max(600), completed: z.number().int().min(1, 'Complete at least one exercise'), total: z.number().int().min(1).max(40),
  }), req.body);
  const entry = await db.insert('workout_history', { userId: req.userId, ...body });
  await upsertDay(req.userId, body.date, (day) => ({
    activeMinutes: day.activeMinutes + body.minutes,
    habits: { ...day.habits, exercise: true },
  }));
  res.status(201).json({ entry });
}));

/* ---------- Meals ---------- */
const num = z.coerce.number().min(0).max(3000).transform(Math.round);
const aiMeals = z.array(z.object({
  meal: z.enum(['breakfast', 'lunch', 'snack', 'dinner']), name: z.string().min(2).max(100),
  ingredients: z.array(z.string()).min(1).max(20), steps: z.array(z.string()).min(1).max(12),
  calories: num, protein: num, carbs: num, fats: num,
})).length(4);

coachRouter.post('/meals/generate', aiLimit, h(async (req, res) => {
  const body = parse(z.object({
    diet: z.enum(['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan']),
    allergies: z.array(z.string().trim().max(30)).max(15), budget: z.boolean(), date,
  }), req.body);
  const profile = (await getProfile(req.userId))?.profile ?? null;
  let meals: any[] | null = null;
  let notice = '';
  if (aiLive()) {
    try {
      const raw = await complete([
        { role: 'system', content: mealPrompt(profile, body.diet, body.allergies, body.budget) },
        { role: 'user', content: `Plan my meals for ${body.date}. Variation ${Math.floor(Math.random() * 1000)}.` },
      ], 1800);
      const parsed = aiMeals.parse(JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1)));
      if (new Set(parsed.map((m) => m.meal)).size !== 4) throw new Error('missing meal');
      const bad = parsed.map((m) => conflict(recipeText(m), body.diet, body.allergies)).find(Boolean);
      if (bad) throw new Error(`unsafe ingredient: ${bad}`);
      meals = parsed.sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal)).map((m) => ({ ...m, id: `ai-${m.meal}` }));
    } catch (err: any) {
      console.error('[meal plan]', err.message);
      notice = 'IBM Granite could not produce a plan that passed our checks, so these come from the recipe library.';
    }
  }
  const source = meals ? 'granite' : 'library';
  meals ??= libraryPlan(body.diet, body.allergies, body.budget, Math.floor(Math.random() * 1000));
  if (!meals.length) throw new HttpError(422, 'No recipes match those restrictions. Remove a filter or connect IBM Granite.');
  if (!notice && meals.length < 4) notice = 'Some meals are missing because no recipe fits all your restrictions.';
  const plan = await db.insert('meal_plans', { userId: req.userId, date: body.date, meals, source, notice, diet: body.diet, allergies: body.allergies });
  res.status(201).json({ plan });
}));

coachRouter.get('/meals/latest', h(async (req, res) => {
  const profile = (await getProfile(req.userId))?.profile;
  const latest = (await db.find('meal_plans', { userId: req.userId })).at(-1) ?? null;
  // Hide a saved plan that no longer fits the current diet or allergies.
  const stale = latest && profile && latest.meals.some((m: any) => conflict(recipeText(m), profile.diet, profile.allergies));
  res.json({ plan: stale ? null : latest });
}));

coachRouter.get('/meals/recipe-of-day', h(async (req, res) => {
  const d = parse(date, req.query.date);
  const profile = (await getProfile(req.userId))?.profile;
  const pool = allowed(profile?.diet ?? 'Vegetarian', profile?.allergies ?? []);
  const i = Math.floor(Date.parse(d) / 86_400_000);
  res.json({ recipe: pool.length ? pool[(i * 7) % pool.length] : null });
}));

coachRouter.get('/status', (_req, res) => {
  res.json({ aiMode: aiLive() ? 'granite' : 'demo', model: aiLive() ? config.ibm.modelId : null });
});
