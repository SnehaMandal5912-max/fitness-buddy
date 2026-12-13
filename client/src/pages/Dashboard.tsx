import { Activity, Apple, Bot, Dumbbell, Flame, Footprints, LineChart, Minus, Plus, Quote, RefreshCw, Target, Timer, Trophy, Utensils } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Chart } from '../components/Charts';
import { RecipeCard } from '../components/RecipeCard';
import { Card, Empty, ErrorBox, PageHeader, Ring, Skeleton, Spinner } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useData, useDays } from '../hooks/useData';
import { useToast } from '../hooks/useToast';
import { api } from '../services/api';
import { iso, lastDays, weekday } from '../services/dates';
import { dayOf, percent, streak, weekStats } from '../services/stats';
import type { Day, MealPlan, Recipe, WorkoutLog, WorkoutPlan } from '../types';

const CHALLENGES = ['Hold a plank for 3 rounds of 20 seconds', 'Take a 15-minute brisk walk', 'Do 25 bodyweight squats', 'Stretch for 10 minutes before bed', 'Climb stairs for 5 minutes', 'Do 15 wall push-ups', 'Drink a glass of water before each meal', 'Stand and move for 2 minutes every hour', 'Dance to three songs', 'Practise 5 minutes of slow breathing'];

function Stepper({ label, icon: Icon, field, today, goal, update, unit }: { label: string; icon: any; field: 'steps' | 'calories' | 'activeMinutes'; today: Day; goal?: number; update: (p: Partial<Day>) => void; unit: string }) {
  const [value, setValue] = useState('');
  const toast = useToast();
  function submit(e: FormEvent) {
    e.preventDefault();
    const n = Number(value);
    const max = { steps: 100000, calories: 10000, activeMinutes: 1440 }[field];
    if (!value || !Number.isInteger(n) || n <= 0 || today[field] + n > max) return toast('Enter a positive whole number.', 'error');
    update({ [field]: today[field] + n });
    setValue('');
  }
  return (
    <Card>
      <p className="flex items-center gap-2 text-sm text-muted"><Icon className="size-4 text-accent" />{label}</p>
      <p className="font-display text-3xl font-bold">{today[field].toLocaleString()}<span className="ml-1 text-sm font-normal text-muted">{goal ? `/ ${goal.toLocaleString()} ` : ''}{unit}</span></p>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input className="input !py-1.5" type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Add" aria-label={`Add ${label}`} />
        <button className="icon-btn" aria-label={`Save ${label}`}><Plus className="size-4" /></button>
      </form>
      {today[field] > 0 && <button className="mt-2 cursor-pointer text-xs text-muted underline" onClick={() => update({ [field]: 0 })}>Reset today</button>}
    </Card>
  );
}

export default function Dashboard() {
  const { profile, settings } = useAuth();
  const toast = useToast();
  const { days, today, update, loading, error, reload } = useDays();
  const history = useData<{ history: WorkoutLog[] }>('/workouts/history');
  const workout = useData<{ plan: WorkoutPlan | null }>('/workouts/latest');
  const meals = useData<{ plan: MealPlan | null }>('/meals/latest');
  const recipe = useData<{ recipe: Recipe | null }>(`/meals/recipe-of-day?date=${iso()}`);
  const [quote, setQuote] = useState<{ text: string; source: string } | null>(null);
  const [summary, setSummary] = useState<{ text: string; source: string } | null>(null);
  const [busy, setBusy] = useState('');

  async function motivate(fresh = false) {
    setBusy('quote');
    try { setQuote(await api.post('/motivation', { date: iso(), fresh })); }
    catch (e: any) { setQuote({ text: 'Small steps every day add up to big change.', source: 'library' }); toast(e.message, 'error'); }
    finally { setBusy(''); }
  }
  useEffect(() => { motivate(); }, []);

  async function recommend() {
    setBusy('workout');
    try {
      const { plan } = await api.post<{ plan: WorkoutPlan }>('/workouts/generate', {
        category: profile!.goal === 'Flexibility' ? 'Yoga & Stretching' : profile!.goal === 'Weight Loss' ? 'Cardio' : 'Full Body',
        level: profile!.activityLevel, goal: profile!.goal, minutes: Math.min(90, profile!.workoutMinutes), equipment: [],
      });
      workout.setData({ plan });
    } catch (e: any) { toast(e.message, 'error'); } finally { setBusy(''); }
  }
  async function summarise() {
    setBusy('summary');
    try { setSummary(await api.post('/summary', { stats: weekStats(days, history.data?.history ?? []) })); }
    catch (e: any) { toast(e.message, 'error'); } finally { setBusy(''); }
  }

  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (loading || !settings) return <div className="grid gap-4 md:grid-cols-2"><Skeleton /><Skeleton /><Skeleton /><Skeleton /></div>;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const part = (v: number, g: number) => Math.min(1, v / g);
  const goalPct = Math.round(((part(today.water, settings.waterGoal) + part(today.steps, settings.stepGoal) + part(today.activeMinutes, settings.activeGoal) + percent(today) / 100) / 4) * 100);
  const week = lastDays(7).map((d) => ({ label: weekday(d), minutes: dayOf(days, d).activeMinutes }));
  const todaysLog = history.data?.history.filter((w) => w.date === iso()) ?? [];
  const meal = meals.data?.plan?.meals[hour < 11 ? 0 : hour < 16 ? 1 : hour < 19 ? 2 : 3] ?? meals.data?.plan?.meals[0];
  const challenge = CHALLENGES[Math.floor(Date.parse(iso()) / 86_400_000) % CHALLENGES.length];

  return (
    <div className="space-y-5">
      <PageHeader title={`${greeting}, ${profile!.name.split(' ')[0]}!`} text={`Goal: ${profile!.goal}. Streak: ${streak(days)} day${streak(days) === 1 ? '' : 's'}.`} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['/app/coach', 'Ask AI Coach', Bot], ['/app/workouts', 'Start Workout', Dumbbell], ['/app/nutrition', 'Plan My Meals', Apple], ['/app/progress', 'Track Progress', LineChart]].map(([to, label, Icon]: any, i) => (
          <Link key={to} to={to} className={`${i === 0 ? 'btn-primary' : 'btn-ghost'} !rounded-2xl !py-3.5`}><Icon className="size-4.5" />{label}</Link>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Daily goal" icon={Target}>
          <div className="flex justify-center"><Ring value={goalPct} label="complete" size={170} /></div>
          <p className="mt-3 text-center text-sm text-muted">Average of water, steps, active minutes and habits.</p>
        </Card>
        <Card title="Today's workout" icon={Dumbbell} className="lg:col-span-2"
          action={workout.data?.plan && <button className="btn-ghost !py-1.5" onClick={recommend} disabled={busy === 'workout'}>{busy === 'workout' ? <Spinner /> : <RefreshCw className="size-4" />}New</button>}>
          {todaysLog.length > 0 && <p className="mb-3 rounded-2xl bg-surface2 px-4 py-2 text-sm">Done today: {todaysLog.map((w) => `${w.title} (${w.minutes} min)`).join(', ')}</p>}
          {!workout.data ? <Skeleton /> : workout.data.plan ? (
            <>
              <h3 className="text-xl font-semibold">{workout.data.plan.title}</h3>
              <p className="text-sm text-muted">About {workout.data.plan.minutes} min · {workout.data.plan.exercises.length} exercises</p>
              <ul className="my-3 grid gap-2 sm:grid-cols-2">{workout.data.plan.exercises.slice(0, 4).map((e) => <li key={e.name} className="rounded-xl bg-surface2 px-3 py-2 text-sm">{e.name}<span className="float-right text-muted">{e.sets} × {e.reps ?? `${e.seconds}s`}</span></li>)}</ul>
              <Link to="/app/workouts" className="btn-primary">Start Workout</Link>
            </>
          ) : (
            <Empty icon={Dumbbell} title="No workout yet" text="Get a routine based on your goal, level and available time.">
              <button className="btn-primary" onClick={recommend} disabled={busy === 'workout'}>{busy === 'workout' && <Spinner />}Recommend a workout</button>
            </Empty>
          )}
        </Card>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-muted">Water intake</p>
          <p className="font-display text-3xl font-bold">{today.water}<span className="ml-1 text-sm font-normal text-muted">/ {settings.waterGoal} glasses</span></p>
          <div className="mt-3 flex gap-2">
            <button className="icon-btn" aria-label="Remove a glass" onClick={() => update({ water: Math.max(0, today.water - 1) })}><Minus className="size-4" /></button>
            <button className="btn-primary flex-1" onClick={() => update({ water: Math.min(30, today.water + 1) })}><Plus className="size-4" />Glass</button>
          </div>
        </Card>
        <Stepper label="Daily steps" icon={Footprints} field="steps" unit="steps" goal={settings.stepGoal} today={today} update={update} />
        <Stepper label="Active minutes" icon={Timer} field="activeMinutes" unit="min" goal={settings.activeGoal} today={today} update={update} />
        <Stepper label="Calories eaten (optional)" icon={Flame} field="calories" unit="kcal, approx." today={today} update={update} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Weekly activity" icon={Activity} className="lg:col-span-2"><Chart data={week} dataKey="minutes" name="Active minutes" /></Card>
        <div className="space-y-5">
          <Card title="Daily motivation" icon={Quote} action={<button className="icon-btn" aria-label="New message" onClick={() => motivate(true)} disabled={busy === 'quote'}>{busy === 'quote' ? <Spinner /> : <RefreshCw className="size-4" />}</button>}>
            {quote ? <><p className="font-display text-xl">{quote.text}</p><p className="mt-2 text-xs text-muted">{quote.source === 'granite' ? 'Written by IBM Granite' : 'From the built-in library'}</p></> : <Skeleton className="h-16" />}
          </Card>
          <Card title="Daily challenge" icon={Trophy}>
            <p className="mb-3 text-sm">{challenge}</p>
            <button className={today.challengeDone ? 'btn-ghost' : 'btn-primary'} onClick={() => { update({ challengeDone: !today.challengeDone }); if (!today.challengeDone) toast('Challenge complete. Nice work!'); }}>
              {today.challengeDone ? 'Completed. Undo' : 'Mark complete'}
            </button>
          </Card>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><Utensils className="size-5 text-accent" />Today's meal suggestion</h2>
          {!meals.data ? <Skeleton className="h-72" /> : meal ? <RecipeCard recipe={meal} /> : <Card><Empty icon={Utensils} title="No meal plan yet" text="Create one that fits your diet and allergies."><Link className="btn-primary" to="/app/nutrition">Plan My Meals</Link></Empty></Card>}
        </div>
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><Apple className="size-5 text-accent" />Healthy recipe of the day</h2>
          {!recipe.data ? <Skeleton className="h-72" /> : recipe.data.recipe ? <RecipeCard recipe={recipe.data.recipe} /> : <Card>No library recipe fits your restrictions.</Card>}
        </div>
      </div>

      <Card title="Weekly fitness summary" icon={LineChart} action={<button className="btn-ghost !py-1.5" onClick={summarise} disabled={busy === 'summary' || !history.data}>{busy === 'summary' && <Spinner />}{summary ? 'Refresh' : 'Generate'}</button>}>
        <p className="text-sm whitespace-pre-wrap">{summary?.text ?? 'See your last 7 days of workouts, habits, water and steps in a short review.'}</p>
      </Card>
    </div>
  );
}
