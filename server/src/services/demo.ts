/**
 * DEMO MODE ONLY. Used when IBM credentials are missing. These are simple scripted tips, NOT AI,
 * and the UI labels them as such. Real answers come from services/granite.ts.
 */
import type { Profile } from '../types/index.js';
import { generateWorkout } from './workouts.js';
import { allowed } from './meals.js';

export function demoReply(message: string, p: Profile | null): string {
  const q = message.toLowerCase();
  const name = p?.name?.split(' ')[0] ?? 'there';
  let body: string;
  if (/chest pain|faint|can'?t breathe|suicid|self.?harm|starv|purg/.test(q)) {
    return 'Please pause exercise and reach out for help now. For chest pain, fainting or trouble breathing, call emergency services (112 in India). If you are struggling emotionally or with eating, talk to someone you trust, a doctor, or Tele-MANAS on 14416.';
  }
  if (/workout|exercise|muscle|lose weight/.test(q)) {
    const w = generateWorkout({ category: /upper/.test(q) ? 'Upper Body' : 'Full Body', level: p?.activityLevel ?? 'Beginner', goal: p?.goal ?? 'General Fitness', minutes: 20, equipment: [], seed: q.length });
    body = `Here is a sample 20-minute home routine:\n${w.exercises.map((e) => `- ${e.name}: ${e.sets} x ${e.reps ?? e.seconds + 's'}`).join('\n')}\nWarm up first and stop if anything hurts.`;
  } else if (/eat|breakfast|lunch|dinner|meal|food|snack/.test(q)) {
    const meal = /lunch/.test(q) ? 'lunch' : /dinner/.test(q) ? 'dinner' : /snack|before/.test(q) ? 'snack' : 'breakfast';
    const list = allowed(p?.diet ?? 'Vegetarian', p?.allergies ?? []).filter((r) => r.meal === meal).slice(0, 3);
    body = list.length ? `Some ${meal} ideas:\n${list.map((r) => `- ${r.name} (about ${r.calories} kcal, ${r.protein} g protein)`).join('\n')}\nNutrition values are approximate.` : 'I have no sample that fits your restrictions.';
  } else if (/water|hydrat/.test(q)) {
    body = 'A common starting point for healthy adults is about 2-3 litres of fluid a day, more in heat or during exercise. Needs vary, so ask a doctor if you have a heart or kidney condition.';
  } else if (/motivat|tired|lazy|give up/.test(q)) {
    body = 'Low-energy days are normal. Try the 5-minute rule: put on your shoes and move for just five minutes. Stopping after that still counts.';
  } else if (/sleep/.test(q)) {
    body = 'Aim for a regular bedtime, dim screens 30-60 minutes before, and keep the room cool and dark. Most adults need 7-9 hours.';
  } else {
    body = 'In demo mode I only cover workouts, meals, water, sleep and motivation. Connect IBM Granite (see README) for real conversation.';
  }
  return `Hi ${name}! ${body}`;
}
