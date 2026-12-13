import { useState, type FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ALLERGENS, DIETS, GOALS, LEVELS, type Profile } from '../types';
import { Chips, Field, Spinner } from './ui';

const blank = { name: '', age: '', gender: '', heightCm: '', weightKg: '', goal: 'General Fitness', activityLevel: 'Beginner', workoutMinutes: 20, workoutPreference: 'Home workouts', diet: 'Vegetarian', allergies: [] as string[] };

export function ProfileForm({ submitLabel, onSaved }: { submitLabel: string; onSaved?: () => void }) {
  const { profile, saveProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState<any>(profile ?? blank);
  const [other, setOther] = useState((profile?.allergies ?? []).filter((a) => !ALLERGENS.includes(a)).join(', '));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e?.target ? e.target.value : e });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const err: Record<string, string> = {};
    const range = (k: string, min: number, max: number) => { const n = Number(form[k]); if (!form[k] || n < min || n > max) err[k] = `Enter a value from ${min} to ${max}`; };
    if (!form.name.trim()) err.name = 'Enter your name';
    range('age', 13, 100); range('heightCm', 100, 250); range('weightKg', 25, 300); range('workoutMinutes', 5, 120);
    setErrors(err);
    if (Object.keys(err).length) return toast('Please fix the highlighted fields.', 'error');
    setBusy(true);
    try {
      const custom = other.split(',').map((s) => s.trim()).filter(Boolean);
      await saveProfile({ ...form, age: Number(form.age), heightCm: Number(form.heightCm), weightKg: Number(form.weightKg), workoutMinutes: Number(form.workoutMinutes), allergies: [...form.allergies.filter((a: string) => ALLERGENS.includes(a)), ...custom] } as Profile);
      toast('Profile saved.');
      onSaved?.();
    } catch (x: any) { toast(x.message, 'error'); } finally { setBusy(false); }
  }

  const input = (k: string, label: string, props: object = {}) => (
    <Field label={label} error={errors[k]}><input className="input" value={form[k]} onChange={set(k)} {...props} /></Field>
  );
  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        {input('name', 'Name')}
        {input('age', 'Age', { type: 'number', min: 13 })}
        <Field label="Gender (optional)">
          <select className="input" value={form.gender} onChange={set('gender')}>{['', 'Female', 'Male', 'Non-binary', 'Prefer not to say'].map((g) => <option key={g} value={g}>{g || 'Select'}</option>)}</select>
        </Field>
        {input('heightCm', 'Height (cm)', { type: 'number' })}
        {input('weightKg', 'Weight (kg)', { type: 'number', step: '0.1' })}
        {input('workoutMinutes', 'Available workout time (minutes)', { type: 'number' })}
        <Field label="Workout preference">
          <select className="input" value={form.workoutPreference} onChange={set('workoutPreference')}>{['Home workouts', 'Strength training', 'Cardio', 'Yoga and mobility', 'Walking and outdoors', 'Mixed'].map((g) => <option key={g}>{g}</option>)}</select>
        </Field>
      </div>
      <Chips label="Fitness goal" options={GOALS} value={form.goal} onChange={set('goal')} />
      <Chips label="Activity level" options={LEVELS} value={form.activityLevel} onChange={set('activityLevel')} />
      <Chips label="Dietary preference" options={DIETS} value={form.diet} onChange={set('diet')} />
      <Chips label="Food allergies" options={ALLERGENS} value={form.allergies} onChange={set('allergies')} multi />
      <Field label="Other allergies (comma separated)"><input className="input" value={other} onChange={(e) => setOther(e.target.value)} placeholder="e.g. mushroom, kiwi" /></Field>
      <button className="btn-primary w-full sm:w-auto" disabled={busy}>{busy && <Spinner />}{submitLabel}</button>
    </form>
  );
}
