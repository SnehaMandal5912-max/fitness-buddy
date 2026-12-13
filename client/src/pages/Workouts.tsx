import { motion } from 'framer-motion';
import { Activity, Check, Dumbbell, Flame, Footprints, HeartPulse, History, Pause, Play, SkipForward, Sparkles, StretchHorizontal, Trophy, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Card, Chips, Empty, ErrorBox, PageHeader, Ring, Skeleton, Spinner } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useData } from '../hooks/useData';
import { useToast } from '../hooks/useToast';
import { api } from '../services/api';
import { iso, shortDate } from '../services/dates';
import { CATEGORIES, EQUIPMENT, GOALS, LEVELS, type WorkoutLog, type WorkoutPlan } from '../types';

const ICONS: Record<string, any> = { strength: Dumbbell, cardio: HeartPulse, core: Flame, stretch: StretchHorizontal, legs: Footprints };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.connect(ctx.destination); osc.frequency.value = 880; osc.start(); osc.stop(ctx.currentTime + 0.18);
    osc.onended = () => ctx.close();
  } catch { /* audio unavailable */ }
}

interface Step { index: number; set: number; rest: boolean; seconds: number }
const stepsOf = (p: WorkoutPlan): Step[] => p.exercises.flatMap((e, index) =>
  Array.from({ length: e.sets }, (_, s) => [{ index, set: s + 1, rest: false, seconds: e.seconds }, { index, set: s + 1, rest: true, seconds: e.rest }]).flat()).slice(0, -1);

export default function Workouts() {
  const { profile } = useAuth();
  const toast = useToast();
  const latest = useData<{ plan: WorkoutPlan | null }>('/workouts/latest');
  const history = useData<{ history: WorkoutLog[] }>('/workouts/history');
  const [form, setForm] = useState({ category: 'Full Body', goal: profile!.goal as string, level: profile!.activityLevel as string, minutes: Math.min(60, profile!.workoutMinutes), equipment: [] as string[] });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<boolean[]>([]);
  const [session, setSession] = useState<{ step: number; left: number; running: boolean; elapsed: number } | null>(null);
  const [summary, setSummary] = useState<WorkoutLog | null>(null);
  const started = useRef(0);
  const plan = latest.data?.plan ?? null;
  const steps = plan ? stepsOf(plan) : [];

  useEffect(() => { setDone(plan ? plan.exercises.map(() => false) : []); setSession(null); }, [plan?.id]);

  function advance() {
    if (!session) return;
    const cur = steps[session.step];
    const next = steps[session.step + 1];
    if (!cur.rest && (!next || next.index !== cur.index || (next.rest && steps[session.step + 2]?.index !== cur.index))) {
      // Last work set of this exercise finished.
      if (cur.set === plan!.exercises[cur.index].sets) setDone((d) => d.map((v, i) => (i === cur.index ? true : v)));
    }
    beep();
    if (next) setSession({ ...session, step: session.step + 1, left: next.seconds });
    else { setSession({ ...session, left: 0, running: false }); toast('Timer complete. Save your workout below.'); }
  }
  useEffect(() => {
    if (!session?.running) return;
    const t = setTimeout(() => {
      if (session.left <= 1) advance();
      else setSession({ ...session, left: session.left - 1, elapsed: session.elapsed + 1 });
    }, 1000);
    return () => clearTimeout(t);
  });

  async function generate() {
    setBusy(true); setSummary(null);
    try { latest.setData(await api.post('/workouts/generate', form)); toast('Your routine is ready.'); }
    catch (e: any) { toast(e.message, 'error'); } finally { setBusy(false); }
  }
  async function finish() {
    const completed = done.filter(Boolean).length;
    if (!completed) return toast('Tick at least one exercise first.', 'error');
    setBusy(true);
    const timed = session?.elapsed ?? (started.current ? Math.round((Date.now() - started.current) / 1000) : 0);
    // Use the timed duration when the timer ran; otherwise the estimate for the exercises ticked.
    const minutes = timed >= 60 ? Math.min(600, Math.round(timed / 60)) : Math.max(1, Math.round((plan!.minutes * completed) / done.length));
    try {
      const { entry } = await api.post<{ entry: WorkoutLog }>('/workouts/history', { date: iso(), title: plan!.title, category: plan!.category, minutes, completed, total: done.length });
      setSummary(entry); setSession(null); setDone(done.map(() => false)); started.current = 0; history.reload();
    } catch (e: any) { toast(e.message, 'error'); } finally { setBusy(false); }
  }

  const cur = session ? steps[session.step] : null;
  const exercise = cur && plan ? plan.exercises[cur.index] : null;

  return (
    <div className="space-y-5">
      <PageHeader title="Workout planner" text="Build a routine, start the timer and tick off each exercise." />
      <Card title="Customise" icon={Sparkles}>
        <div className="space-y-4">
          <Chips label="Category" options={CATEGORIES} value={form.category} onChange={(category) => setForm({ ...form, category })} />
          <Chips label="Difficulty" options={LEVELS} value={form.level} onChange={(level) => setForm({ ...form, level })} />
          <Chips label="Fitness goal" options={GOALS} value={form.goal} onChange={(goal) => setForm({ ...form, goal })} />
          <Chips label="Available equipment (none selected = bodyweight)" options={EQUIPMENT} value={form.equipment} onChange={(equipment) => setForm({ ...form, equipment })} multi />
          <label className="block text-sm font-semibold">Duration: {form.minutes} minutes
            <input type="range" min={5} max={60} step={5} value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.target.value) })} className="mt-2 block w-full max-w-md accent-[var(--accent)]" />
          </label>
          <button className="btn-primary" onClick={generate} disabled={busy}>{busy && <Spinner />}Generate workout</button>
        </div>
      </Card>

      {summary && (
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card !border-accent text-center">
          <Trophy className="mx-auto size-10 text-accent" /><h2 className="mt-2 text-2xl font-bold">Workout complete!</h2>
          <p className="text-muted">{summary.title}: {summary.completed} of {summary.total} exercises, about {summary.minutes} minutes. Hydrate and take a short stretch.</p>
          <button className="btn-ghost mt-3" onClick={() => setSummary(null)}>Close summary</button>
        </motion.div>
      )}

      {session && exercise && cur && (
        <div className="card sticky top-20 z-20 !border-accent">
          <div className="flex flex-wrap items-center gap-5">
            <Ring value={Math.round((1 - session.left / cur.seconds) * 100)} size={110} label={cur.rest ? 'rest' : 'work'} />
            <div className="min-w-40 flex-1">
              <p className="text-sm font-semibold text-accent">{cur.rest ? 'Rest' : `Set ${cur.set} of ${exercise.sets}`} · exercise {cur.index + 1}/{plan!.exercises.length}</p>
              <h2 className="text-2xl font-bold">{exercise.name}</h2>
              <p className="font-display text-4xl font-extrabold tabular-nums" role="timer">{clock(session.left)}</p>
              {!cur.rest && exercise.reps && <p className="text-sm text-muted">Aim for {exercise.reps} reps at your own pace.</p>}
            </div>
            <div className="flex gap-2">
              <button className="btn-primary" onClick={() => setSession({ ...session, running: !session.running })} disabled={session.left === 0}>{session.running ? <Pause className="size-4" /> : <Play className="size-4" />}{session.running ? 'Pause' : 'Resume'}</button>
              <button className="icon-btn" aria-label="Skip to next step" onClick={advance}><SkipForward className="size-4" /></button>
              <button className="icon-btn" aria-label="Close timer" onClick={() => setSession(null)}><X className="size-4" /></button>
            </div>
          </div>
        </div>
      )}

      {latest.error && <ErrorBox message={latest.error} onRetry={latest.reload} />}
      {!latest.data ? !latest.error && <Skeleton className="h-64" /> : !plan ? (
        <Card><Empty icon={Dumbbell} title="No routine yet" text="Choose your options above and generate your first workout." /></Card>
      ) : (
        <Card title={plan.title} icon={Activity} action={<span className="text-sm text-muted">~{plan.minutes} min</span>}>
          <p className="mb-4 rounded-2xl bg-surface2 p-3 text-sm"><strong>Warm up:</strong> {plan.warmup}</p>
          <button className="btn-primary mb-4" onClick={() => { started.current = Date.now(); setSummary(null); setSession({ step: 0, left: steps[0].seconds, running: true, elapsed: 0 }); }}><Play className="size-4" />{session ? 'Restart' : 'Start Workout'}</button>
          <ul className="space-y-3">
            {plan.exercises.map((e, i) => {
              const Icon = ICONS[e.icon] ?? Dumbbell;
              return (
                <li key={e.name} className={`flex gap-4 rounded-2xl border p-4 ${cur?.index === i ? 'border-accent' : 'border-line'} ${done[i] ? 'opacity-65' : ''}`}>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface2"><Icon className="size-6 text-accent" /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{e.name}</h3>
                    <p className="text-xs font-semibold text-accent">{e.muscle}</p>
                    <p className="my-1 text-sm text-muted">{e.instructions}</p>
                    <p className="text-sm">{e.sets} sets × {e.reps ? `${e.reps} reps (${e.seconds}s window)` : `${e.seconds}s`} · rest {e.rest}s</p>
                  </div>
                  <button role="checkbox" aria-checked={done[i] ?? false} aria-label={`Mark ${e.name} complete`} onClick={() => { started.current ||= Date.now(); setDone(done.map((v, j) => (j === i ? !v : v))); }}
                    className={`icon-btn ${done[i] ? '!border-accent !bg-accent !text-accent-ink' : 'text-transparent'}`}><Check className="size-5" /></button>
                </li>
              );
            })}
          </ul>
          <p className="my-4 rounded-2xl bg-surface2 p-3 text-sm"><strong>Cool down:</strong> {plan.cooldown}</p>
          <button className="btn-primary" onClick={finish} disabled={busy}>Finish and save ({done.filter(Boolean).length}/{plan.exercises.length})</button>
          <p className="mt-3 text-xs text-muted">Stop if you feel pain, dizziness or chest discomfort. Check with a doctor if you have a health condition.</p>
        </Card>
      )}

      <Card title="Workout history" icon={History}>
        {history.error ? <ErrorBox message={history.error} onRetry={history.reload} /> : !history.data ? <Skeleton /> : !history.data.history.length ? (
          <Empty icon={History} title="Nothing logged yet" text="Finished workouts appear here." />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {history.data.history.slice(0, 20).map((w) => <li key={w.id} className="flex flex-wrap justify-between gap-2 py-3"><span className="font-semibold">{w.title}</span><span className="text-muted">{shortDate(w.date)} · {w.minutes} min · {w.completed}/{w.total} exercises</span></li>)}
          </ul>
        )}
      </Card>
    </div>
  );
}
