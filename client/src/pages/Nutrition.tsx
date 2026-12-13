import { Sparkles, Utensils } from 'lucide-react';
import { useState } from 'react';
import { RecipeCard } from '../components/RecipeCard';
import { Card, Chips, Empty, ErrorBox, PageHeader, Skeleton, Spinner } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useData } from '../hooks/useData';
import { useToast } from '../hooks/useToast';
import { api } from '../services/api';
import { iso, shortDate } from '../services/dates';
import { ALLERGENS, DIETS, type MealPlan } from '../types';

export default function Nutrition() {
  const { profile } = useAuth();
  const toast = useToast();
  const latest = useData<{ plan: MealPlan | null }>('/meals/latest');
  const [diet, setDiet] = useState<string>(profile!.diet);
  const [allergies, setAllergies] = useState<string[]>(profile!.allergies);
  const [budget, setBudget] = useState(true);
  const [busy, setBusy] = useState(false);
  const plan = latest.data?.plan;
  const total = (k: 'calories' | 'protein' | 'carbs' | 'fats') => plan!.meals.reduce((a, m) => a + m[k], 0);

  async function generate() {
    setBusy(true);
    try { latest.setData(await api.post('/meals/generate', { diet, allergies, budget, date: iso() })); toast('Meal plan ready.'); }
    catch (e: any) { toast(e.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <div className="space-y-5">
      <PageHeader title="Nutrition assistant" text="Indian, affordable meal ideas that respect your preferences." />
      <Card title="Preferences" icon={Sparkles}>
        <div className="space-y-4">
          <Chips label="Diet" options={DIETS} value={diet} onChange={setDiet} />
          <Chips label="Allergies to avoid" options={[...new Set([...ALLERGENS, ...profile!.allergies])]} value={allergies} onChange={setAllergies} multi />
          <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[var(--accent)]" checked={budget} onChange={(e) => setBudget(e.target.checked)} />Budget friendly</label>
          <button className="btn-primary" onClick={generate} disabled={busy}>{busy && <Spinner />}Generate My Meal Plan</button>
        </div>
      </Card>
      {latest.error && <ErrorBox message={latest.error} onRetry={latest.reload} />}
      {busy || (!latest.data && !latest.error) ? <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-80" /><Skeleton className="h-80" /></div> : !plan ? (
        <Card><Empty icon={Utensils} title="No meal plan yet" text="Set your preferences and generate a plan for today." /></Card>
      ) : (
        <>
          <div className="card flex flex-wrap items-center justify-between gap-2 text-sm">
            <span><strong>Plan for {shortDate(plan.date)}</strong> · {plan.source === 'granite' ? 'Suggested by IBM Granite' : 'From the built-in recipe library'}</span>
            <span className="text-muted">Total about {total('calories')} kcal · P {total('protein')}g · C {total('carbs')}g · F {total('fats')}g</span>
          </div>
          {plan.notice && <p className="rounded-2xl border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm">{plan.notice}</p>}
          <div className="grid items-start gap-5 sm:grid-cols-2">{plan.meals.map((m) => <RecipeCard key={plan.id + m.meal} recipe={m} />)}</div>
        </>
      )}
      <p className="text-xs text-muted">Calories and nutrients are rough estimates, not medical values. Always check ingredient labels if you have allergies, and consult a dietitian or doctor for medical diets.</p>
    </div>
  );
}
