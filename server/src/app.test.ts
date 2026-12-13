import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'fb-test-'));
process.env.IBM_CLOUD_API_KEY = '';
process.env.SUPABASE_URL = '';
const { createApp } = await import('./app.js');
const { conflict, allowed, recipeText } = await import('./services/meals.js');

let server: any;
let base = '';
before(() => new Promise<void>((done) => {
  server = createApp().listen(0, () => { base = `http://127.0.0.1:${server.address().port}/api`; done(); });
}));
after(() => { server.close(); });

async function api(method: string, url: string, body?: unknown, token?: string) {
  const res = await fetch(base + url, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data: any = text;
  try { data = JSON.parse(text); } catch { /* stream */ }
  return { status: res.status, data };
}
const profile = { name: 'Asha', age: 21, heightCm: 162, weightKg: 58, goal: 'General Fitness', activityLevel: 'Beginner', workoutMinutes: 20, workoutPreference: 'Home', diet: 'Vegetarian', allergies: ['peanut'] };
const d = '2026-01-15';

test('full user journey and data isolation', async () => {
  assert.equal((await api('GET', '/profile')).status, 401);
  assert.equal((await api('POST', '/auth/register', { email: 'a@x.com', password: 'short' })).status, 400);
  const a = (await api('POST', '/auth/register', { email: 'a@x.com', password: 'password1' })).data.token;
  assert.equal((await api('POST', '/auth/register', { email: 'a@x.com', password: 'password1' })).status, 409);
  assert.equal((await api('POST', '/auth/login', { email: 'a@x.com', password: 'wrongpass1' })).status, 401);
  assert.equal((await api('PUT', `/profile?date=${d}`, profile, a)).status, 200);

  const w = await api('POST', '/workouts/generate', { category: 'Full Body', level: 'Beginner', goal: 'General Fitness', minutes: 20, equipment: [] }, a);
  assert.equal(w.status, 201);
  assert.ok(w.data.plan.exercises.length >= 3);
  assert.ok(w.data.plan.exercises.every((e: any) => e.equipment === 'None'));
  assert.equal((await api('POST', '/workouts/history', { date: d, title: 'T', category: 'Full Body', minutes: 18, completed: 4, total: 5 }, a)).status, 201);
  const day = (await api('PATCH', `/days/${d}`, { water: 8 }, a)).data.day;
  assert.equal(day.activeMinutes, 18);
  assert.equal(day.habits.exercise, true);
  assert.equal(day.habits.water, true);

  const meals = (await api('POST', '/meals/generate', { diet: 'Vegetarian', allergies: ['peanut'], budget: false, date: d }, a)).data.plan.meals;
  assert.equal(meals.length, 4);
  assert.ok(meals.every((m: any) => !conflict(recipeText(m), 'Vegetarian', ['peanut'])));

  const chat = await api('POST', '/chat', { message: 'Give me a workout' }, a);
  assert.match(chat.data, /"type":"done"/);
  assert.equal((await api('GET', '/chat', undefined, a)).data.messages.length, 2);

  const entry = (await api('POST', '/progress', { date: d, pushups: 10 }, a)).data.entry;
  const b = (await api('POST', '/auth/register', { email: 'b@x.com', password: 'password1' })).data.token;
  assert.equal((await api('GET', '/chat', undefined, b)).data.messages.length, 0);
  await api('DELETE', `/progress/${entry.id}`, undefined, b);
  assert.equal((await api('GET', '/progress', undefined, a)).data.entries.length, 2);
  await api('DELETE', '/chat', undefined, a);
  assert.equal((await api('GET', '/chat', undefined, a)).data.messages.length, 0);
});

test('diet and allergy filters', () => {
  assert.ok(conflict('Paneer curry', 'Vegan', []));
  assert.ok(conflict('2 eggs', 'Vegetarian', []));
  assert.ok(conflict('roasted groundnuts', 'Vegan', ['peanut']));
  assert.equal(conflict('coconut milk, eggplant', 'Vegan', ['dairy']), null);
  for (const r of allowed('Vegan', ['gluten', 'soy'])) assert.ok(!/roti|paneer|tofu|soya/i.test(recipeText(r).replace(/jowar roti/gi, '')), r.name);
});
