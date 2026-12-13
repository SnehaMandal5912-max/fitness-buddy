import { exercises, type Category, type Equipment, type Level } from '../data/exercises.js';

export interface WorkoutRequest { category: Category; level: Level; goal: string; minutes: number; equipment: Equipment[]; seed?: number }

const LEVEL = { Beginner: 1, Intermediate: 2, Advanced: 3 };

function shuffle<T>(list: T[], seed: number): T[] {
  const a = [...list];
  let s = seed % 2147483647 || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateWorkout(req: WorkoutRequest) {
  const level = LEVEL[req.level];
  const owned = new Set<string>(['None', ...req.equipment]);
  const pool = exercises.filter((e) => e.cats.includes(req.category) && e.level <= level && owned.has(e.equipment));
  const seed = req.seed ?? Math.floor(Math.random() * 1e9);
  // Prefer exercises near the chosen level and ones that use the selected equipment.
  const ranked = shuffle(pool, seed).sort((a, b) =>
    (b.level + (b.equipment !== 'None' ? 1 : 0)) - (a.level + (a.equipment !== 'None' ? 1 : 0)));

  const yoga = req.category === 'Yoga & Stretching';
  const rest = yoga ? 15 : req.goal === 'Muscle Gain' ? 60 : req.goal === 'Weight Loss' ? 30 : 40;
  const work = [30, 40, 45][level - 1];
  const reps = req.goal === 'Muscle Gain' ? '8-12' : req.goal === 'Weight Loss' ? '12-18' : '10-15';
  let sets = yoga ? (req.minutes >= 30 ? 2 : 1) : [2, 3, 4][level - 1];

  const total = req.minutes * 60;
  const costOf = (s: number) => s * (work + rest) + 20;
  while (sets > 1 && total / costOf(sets) < 4) sets--;
  const count = Math.max(3, Math.min(ranked.length, Math.floor((total - 180) / costOf(sets))));
  let picked = ranked.slice(0, count);
  // If the library runs out before the time is filled, add rounds.
  while (picked.length && picked.length * costOf(sets) < total - 420 && sets < 5) sets++;
  picked = shuffle(picked, seed + 7);

  const list = picked.map((e) => ({
    name: e.name, icon: e.icon, muscle: e.muscle, instructions: e.how, equipment: e.equipment,
    sets, reps: e.mode === 'reps' ? reps : null, seconds: work, rest,
  }));
  const estimated = Math.max(1, Math.round((list.length * costOf(sets)) / 60) + 3);
  return {
    title: `${req.level} ${req.category}`,
    category: req.category, level: req.level, goal: req.goal, minutes: estimated, exercises: list,
    warmup: '2 minutes of marching on the spot, arm circles and hip circles before you start.',
    cooldown: '1-2 minutes of slow breathing and gentle stretching when you finish.',
  };
}
