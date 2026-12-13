import { History, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Chart } from '../components/Charts';
import { Card, Chips, Empty, ErrorBox, Field, PageHeader, Skeleton, Spinner } from '../components/ui';
import { useData, useDays } from '../hooks/useData';
import { useToast } from '../hooks/useToast';
import { api } from '../services/api';
import { iso, lastDays, shortDate } from '../services/dates';
import { dayOf, percent, weekStats } from '../services/stats';
import type { Entry, WorkoutLog } from '../types';

const METRICS = [
  { key: 'weightKg', label: 'Weight (kg)' }, { key: 'pushups', label: 'Push-ups' }, { key: 'plankSeconds', label: 'Plank (sec)' },
  { key: 'waistCm', label: 'Waist (cm)' }, { key: 'energy', label: 'Energy (1-5)' },
] as const;

export default function Progress() {
  const toast = useToast();
  const entries = useData<{ entries: Entry[] }>('/progress');
  const history = useData<{ history: WorkoutLog[] }>('/workouts/history');
  const { days } = useDays();
  const [metric, setMetric] = useState<string>(METRICS[0].label);
  const [range, setRange] = useState('14 days');
  const [form, setForm] = useState<Record<string, string>>({ date: iso() });
  const [busy, setBusy] = useState(false);
  const list = entries.data?.entries ?? [];
  const logs = history.data?.history ?? [];
  const m = METRICS.find((x) => x.label === metric)!;
  const trend = list.filter((e) => e[m.key] !== undefined).map((e) => ({ label: shortDate(e.date), value: e[m.key] }));
  const dates = lastDays(parseInt(range));
  const series = dates.map((d) => {
    const day = dayOf(days, d);
    return { label: shortDate(d), workouts: logs.filter((w) => w.date === d).length, minutes: day.activeMinutes, habits: percent(day), water: day.water };
  });
  const stats = weekStats(days, logs);

  async function add(e: FormEvent) {
    e.preventDefault();
    const body: Record<string, any> = { date: form.date };
    for (const { key } of METRICS) if (form[key]) body[key] = Number(form[key]);
    if (form.note?.trim()) body.note = form.note.trim();
    if (Object.keys(body).length < 2) return toast('Add at least one measurement or note.', 'error');
    if (!form.date || form.date > iso()) return toast('Choose today or a past date.', 'error');
    setBusy(true);
    try { await api.post('/progress', body); setForm({ date: iso() }); entries.reload(); toast('Entry saved.'); }
    catch (x: any) { toast(x.message, 'error'); } finally { setBusy(false); }
  }
  async function remove(id: string) {
    try { await api.del(`/progress/${id}`); entries.reload(); toast('Entry deleted.'); } catch (x: any) { toast(x.message, 'error'); }
  }

  if (entries.error) return <ErrorBox message={entries.error} onRetry={entries.reload} />;
  return (
    <div className="space-y-5">
      <PageHeader title="Progress" text="Strength, stamina, energy and consistency matter as much as the scale." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['Workouts, 7 days', stats.workouts], ['Active minutes', stats.minutes], ['Habits done', `${stats.habitPercent}%`], ['Water per day', `${stats.waterAverage}`]].map(([k, v]) => (
          <div key={k} className="card"><p className="text-sm text-muted">{k}</p><p className="font-display text-3xl font-bold">{v}</p></div>
        ))}
      </div>
      <Card title="Body and fitness measures">
        <Chips label="Measure" options={METRICS.map((x) => x.label)} value={metric} onChange={setMetric} />
        <div className="mt-4">
          {!entries.data ? <Skeleton /> : trend.length ? <Chart type="area" data={trend} dataKey="value" name={metric} domain={['auto', 'auto']} /> : <Empty icon={History} title="No data for this measure" text="Add an entry below to start the chart." />}
        </div>
      </Card>
      <Chips label="Activity range" options={['7 days', '14 days', '30 days']} value={range} onChange={setRange} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Workout consistency"><Chart data={series} dataKey="workouts" name="Workouts" /></Card>
        <Card title="Weekly activity (minutes)"><Chart data={series} dataKey="minutes" name="Active minutes" /></Card>
        <Card title="Habit completion (%)"><Chart type="area" data={series} dataKey="habits" name="Habits %" domain={[0, 100]} /></Card>
        <Card title="Water intake (glasses)"><Chart data={series} dataKey="water" name="Glasses" /></Card>
      </div>
      <Card title="Add a progress entry" icon={Plus}>
        <form onSubmit={add} className="grid gap-4 sm:grid-cols-3" noValidate>
          <Field label="Date"><input className="input" type="date" max={iso()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          {METRICS.map((x) => <Field key={x.key} label={x.label}><input className="input" type="number" step="0.1" min="0" value={form[x.key] ?? ''} onChange={(e) => setForm({ ...form, [x.key]: e.target.value })} placeholder="Optional" /></Field>)}
          <div className="sm:col-span-3"><Field label="Note"><input className="input" maxLength={200} value={form.note ?? ''} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="How did you feel?" /></Field></div>
          <button className="btn-primary sm:w-fit" disabled={busy}>{busy && <Spinner />}Save entry</button>
        </form>
      </Card>
      <Card title="History" icon={History}>
        {!entries.data ? <Skeleton /> : !list.length ? <Empty icon={History} title="No entries" text="Your records will appear here." /> : (
          <ul className="divide-y divide-line text-sm">
            {[...list].reverse().map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                <div><strong>{shortDate(e.date)}</strong><span className="ml-3 text-muted">{METRICS.filter((x) => e[x.key] !== undefined).map((x) => `${x.label}: ${e[x.key]}`).join(' · ')}{e.note ? ` · ${e.note}` : ''}</span></div>
                <button className="icon-btn" aria-label={`Delete entry from ${e.date}`} onClick={() => remove(e.id)}><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
