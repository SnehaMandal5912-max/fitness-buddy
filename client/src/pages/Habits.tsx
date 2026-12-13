import { Check, Flame, ListChecks } from 'lucide-react';
import { Chart } from '../components/Charts';
import { Card, ErrorBox, PageHeader, Ring, Skeleton } from '../components/ui';
import { useDays } from '../hooks/useData';
import { useAuth } from '../hooks/useAuth';
import { iso, lastDays, weekday } from '../services/dates';
import { dayOf, doneCount, HABITS, percent, streak } from '../services/stats';

export default function Habits() {
  const { days, today, update, loading, error, reload } = useDays();
  const { settings } = useAuth();
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (loading || !settings) return <Skeleton className="h-96" />;
  const n = doneCount(today);
  const message = n === 0 ? 'A fresh day. Start with the easiest one.' : n < 3 ? 'Good start. A few more keeps your streak.' : n < HABITS.length ? 'Great going. You have secured today\'s streak.' : 'All done. Brilliant consistency!';
  const week = lastDays(7).map((d) => ({ label: weekday(d), done: percent(dayOf(days, d)) }));
  const toggle = (id: string) => {
    const on = !today.habits[id];
    // Ticking water fills the glass counter so both views agree.
    update(id === 'water' ? { habits: { water: on }, water: on ? Math.max(today.water, settings.waterGoal) : 0 } : { habits: { [id]: on } });
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Habit tracker" text={message} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Today" icon={ListChecks} className="lg:col-span-2">
          <ul className="grid gap-3 sm:grid-cols-2">
            {HABITS.map((h) => (
              <li key={h.id}>
                <button role="checkbox" aria-checked={!!today.habits[h.id]} onClick={() => toggle(h.id)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition hover:border-accent ${today.habits[h.id] ? 'border-accent bg-surface2' : 'border-line'}`}>
                  <span className={`flex size-7 items-center justify-center rounded-lg border-2 ${today.habits[h.id] ? 'border-accent bg-accent text-accent-ink' : 'border-line text-transparent'}`}><Check className="size-4" /></span>
                  <span className="font-semibold">{h.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="flex flex-col items-center justify-center gap-4 text-center">
          <Ring value={percent(today)} label="today" size={160} />
          <p className="flex items-center gap-2 font-display text-2xl font-bold"><Flame className="size-6 text-accent" />{streak(days)} day streak</p>
          <p className="text-xs text-muted">A day counts when 3 or more habits are done.</p>
        </Card>
      </div>
      <Card title="Weekly habit completion (%)"><Chart data={week} dataKey="done" name="Completed %" domain={[0, 100]} /></Card>
      <Card title="Last 7 days">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-center text-sm">
            <thead><tr><th className="text-left">Habit</th>{lastDays(7).map((d) => <th key={d} className="p-2 font-medium text-muted">{weekday(d)}</th>)}</tr></thead>
            <tbody>
              {HABITS.map((h) => (
                <tr key={h.id} className="border-t border-line"><td className="py-2 text-left">{h.label}</td>
                  {lastDays(7).map((d) => {
                    const on = !!dayOf(days, d).habits[h.id];
                    return <td key={d}><button aria-label={`${h.label} on ${d}`} aria-pressed={on} onClick={() => (d === iso() ? toggle(h.id) : update({ habits: { [h.id]: !on } }, d))} className={`my-1 size-6 cursor-pointer rounded-md ${on ? 'bg-accent' : 'bg-surface2'}`} /></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
