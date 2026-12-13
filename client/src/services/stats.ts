import type { Day, WorkoutLog } from '../types';
import { daysAgo, lastDays } from './dates';

export const HABITS = [
  { id: 'water', label: 'Drink water' }, { id: 'exercise', label: 'Daily exercise' }, { id: 'walking', label: 'Walking' },
  { id: 'sleep', label: 'Sleep on time' }, { id: 'eating', label: 'Healthy eating' }, { id: 'stretching', label: 'Stretching' },
];
export const emptyDay = (date: string): Day => ({ date, habits: {}, water: 0, steps: 0, calories: 0, activeMinutes: 0, challengeDone: false });
export const dayOf = (days: Day[], date: string) => days.find((d) => d.date === date) ?? emptyDay(date);
export const doneCount = (d: Day) => HABITS.filter((h) => d.habits[h.id]).length;
export const percent = (d: Day) => Math.round((doneCount(d) / HABITS.length) * 100);

/** A day keeps the streak when at least half the habits are done. Today only counts once it qualifies. */
export function streak(days: Day[]) {
  const good = new Set(days.filter((d) => doneCount(d) >= 3).map((d) => d.date));
  let n = 0;
  for (let i = good.has(daysAgo(0)) ? 0 : 1; good.has(daysAgo(i)); i++) n++;
  return n;
}

export function weekStats(days: Day[], history: WorkoutLog[]) {
  const dates = lastDays(7);
  const week = dates.map((d) => dayOf(days, d));
  const sum = (f: (d: Day) => number) => week.reduce((a, d) => a + f(d), 0);
  return {
    workouts: history.filter((w) => dates.includes(w.date)).length,
    minutes: sum((d) => d.activeMinutes),
    habitPercent: Math.round(sum(percent) / 7),
    waterAverage: Math.round((sum((d) => d.water) / 7) * 10) / 10,
    steps: sum((d) => d.steps),
    streak: streak(days),
  };
}
