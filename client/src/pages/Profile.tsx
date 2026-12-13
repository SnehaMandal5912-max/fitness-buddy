import { Bell, LogOut, Palette, Target, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ProfileForm } from '../components/ProfileForm';
import { Card, Chips, Field, PageHeader, Spinner } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';
import type { Settings } from '../types';

export default function ProfilePage() {
  const { user, profile, settings, saveSettings, logout } = useAuth();
  const { dark, setDark } = useTheme();
  const toast = useToast();
  const [s, setS] = useState<Settings>(settings!);
  const [busy, setBusy] = useState(false);
  const r = s.reminders;
  const setR = (patch: Partial<Settings['reminders']>) => setS({ ...s, reminders: { ...r, ...patch } });
  const bmiNote = `${profile!.heightCm} cm · ${profile!.weightKg} kg · ${profile!.activityLevel}`;

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (r.enabled && 'Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
      await saveSettings(s);
      toast('Settings saved.');
    } catch (x: any) { toast(x.message, 'error'); } finally { setBusy(false); }
  }
  const num = (label: string, key: 'waterGoal' | 'stepGoal' | 'activeGoal', min: number, max: number) => (
    <Field label={label}><input className="input" type="number" required min={min} max={max} value={s[key] || ''} onChange={(e) => setS({ ...s, [key]: Number(e.target.value) })} /></Field>
  );
  const toggle = (label: string, checked: boolean, on: (v: boolean) => void) => (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">{label}<input type="checkbox" className="size-5 accent-[var(--accent)]" checked={checked} onChange={(e) => on(e.target.checked)} /></label>
  );
  return (
    <div className="space-y-5">
      <PageHeader title="Profile & settings" text={`${user!.email} · ${bmiNote}`}>
        <button className="btn-ghost" onClick={logout}><LogOut className="size-4" />Logout</button>
      </PageHeader>
      <Card title="Personal information and fitness preferences" icon={User}><ProfileForm submitLabel="Save profile" /></Card>
      <Card title="Theme" icon={Palette}><Chips label="Appearance" options={['Light', 'Dark']} value={dark ? 'Dark' : 'Light'} onChange={(v) => setDark(v === 'Dark')} /></Card>
      <form onSubmit={save} className="space-y-5">
        <Card title="Daily targets" icon={Target}>
          <div className="grid gap-4 sm:grid-cols-3">{num('Water (glasses)', 'waterGoal', 4, 16)}{num('Steps', 'stepGoal', 1000, 30000)}{num('Active minutes', 'activeGoal', 10, 180)}</div>
        </Card>
        <Card title="Notifications and smart reminders" icon={Bell}>
          <div className="max-w-md space-y-4">
            {toggle('Enable reminders', r.enabled, (v) => setR({ enabled: v }))}
            {r.enabled && (
              <>
                {toggle('Water reminders (8 am to 10 pm)', r.water, (v) => setR({ water: v }))}
                <Field label="Water reminder every (minutes)"><input className="input" type="number" min={30} max={240} required value={r.waterEveryMinutes || ''} onChange={(e) => setR({ waterEveryMinutes: Number(e.target.value) })} /></Field>
                {toggle('Workout reminder', r.workout, (v) => setR({ workout: v }))}
                <Field label="Workout time"><input className="input" type="time" required value={r.workoutTime} onChange={(e) => setR({ workoutTime: e.target.value })} /></Field>
                {toggle('Sleep reminder', r.sleep, (v) => setR({ sleep: v }))}
                <Field label="Bedtime reminder"><input className="input" type="time" required value={r.sleepTime} onChange={(e) => setR({ sleepTime: e.target.value })} /></Field>
              </>
            )}
            <p className="text-xs text-muted">Reminders work while Fitness Buddy is open in a browser tab.</p>
          </div>
        </Card>
        <button className="btn-primary" disabled={busy}>{busy && <Spinner />}Save settings</button>
      </form>
    </div>
  );
}
