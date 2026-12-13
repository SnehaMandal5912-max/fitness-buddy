import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { FoodArt } from '../assets/FoodArt';
import type { Recipe } from '../types';

export function RecipeCard({ recipe: r }: { recipe: Recipe }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="card card-hover flex flex-col gap-3">
      <FoodArt id={r.id} meal={r.meal} name={r.name} />
      <div><span className="text-xs font-semibold tracking-wide text-accent uppercase">{r.meal}</span><h3 className="text-lg font-semibold">{r.name}</h3></div>
      <dl className="grid grid-cols-4 gap-2 text-center">
        {[['kcal', r.calories], ['protein', `${r.protein}g`], ['carbs', `${r.carbs}g`], ['fats', `${r.fats}g`]].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-surface2 py-2"><dd className="font-semibold">~{v}</dd><dt className="text-xs text-muted">{k}</dt></div>
        ))}
      </dl>
      <button className="flex cursor-pointer items-center gap-1 text-sm font-semibold text-accent" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide recipe' : 'Ingredients and steps'}<ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-3 text-sm">
          <div><h4 className="font-semibold">Ingredients</h4><ul className="list-disc pl-5 text-muted">{r.ingredients.map((i) => <li key={i}>{i}</li>)}</ul></div>
          <div><h4 className="font-semibold">Preparation</h4><ol className="list-decimal pl-5 text-muted">{r.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
        </div>
      )}
    </article>
  );
}
