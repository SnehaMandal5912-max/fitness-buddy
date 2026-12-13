import { recipes, type Diet, type Meal, type Recipe } from '../data/recipes.js';

export const MEALS: Meal[] = ['breakfast', 'lunch', 'snack', 'dinner'];
const ORDER: Diet[] = ['Vegan', 'Vegetarian', 'Eggetarian', 'Non-Vegetarian'];
const MEAT = ['chicken', 'mutton', 'fish', 'prawn', 'meat', 'keema', 'beef', 'pork', 'crab', 'tuna', 'salmon'];
const EGG = ['egg', 'omelette', 'mayonnaise'];
const DAIRY = ['milk', 'paneer', 'curd', 'yogurt', 'yoghurt', 'ghee', 'butter', 'cheese', 'cream', 'buttermilk', 'whey', 'lassi', 'raita', 'khoa', 'honey'];

/** Words that suggest an allergen is present. Deliberately broad: a false rejection is safer than a miss. */
const ALLERGENS: Record<string, string[]> = {
  dairy: DAIRY.filter((w) => w !== 'honey'), lactose: DAIRY.filter((w) => w !== 'honey'), milk: DAIRY.filter((w) => w !== 'honey'),
  egg: EGG, eggs: EGG,
  peanut: ['peanut', 'groundnut'], peanuts: ['peanut', 'groundnut'],
  'tree nuts': ['almond', 'cashew', 'walnut', 'pistachio', 'hazelnut'],
  nuts: ['almond', 'cashew', 'walnut', 'pistachio', 'hazelnut', 'peanut', 'groundnut', 'nut'],
  gluten: ['wheat', 'roti', 'bread', 'atta', 'maida', 'semolina', 'suji', 'rava', 'oats', 'barley', 'paratha', 'chapati', 'pasta', 'noodle', 'soy sauce', 'daliya', 'dalia', 'toast'],
  wheat: ['wheat', 'roti', 'bread', 'atta', 'maida', 'semolina', 'suji', 'rava', 'paratha', 'chapati', 'pasta', 'noodle', 'daliya', 'dalia', 'toast'],
  soy: ['soy', 'soya', 'tofu'], fish: ['fish', 'tuna', 'salmon'], shellfish: ['prawn', 'shrimp', 'crab', 'lobster'],
  sesame: ['sesame', 'til', 'tahini'],
};

const has = (text: string, word: string) => new RegExp(`(^|[^a-z])${word}(e?s)?([^a-z]|$)`, 'i').test(text);

/** Returns the reason a meal breaks the user's diet or allergies, or null when no conflict is found. */
export function conflict(text: string, diet: Diet, allergies: string[]): string | null {
  // Plant milks and "peanut butter" are not dairy.
  const dairySafe = text.toLowerCase().replace(/(coconut|soy|soya|almond|oat|peanut)[ -](milk|butter|curd|yogurt)/g, '$1');
  const banned: string[] = [];
  if (diet !== 'Non-Vegetarian') banned.push(...MEAT);
  if (diet === 'Vegan' || diet === 'Vegetarian') banned.push(...EGG);
  if (diet === 'Vegan') banned.push(...DAIRY);
  for (const w of banned) if (has(dairySafe, w)) return w;
  for (const a of allergies) {
    const key = a.trim().toLowerCase();
    if (!key) continue;
    const words = ALLERGENS[key] ?? [key.replace(/s$/, '')];
    const haystack = ['dairy', 'lactose', 'milk'].includes(key) ? dairySafe : text.toLowerCase();
    for (const w of words) if (has(haystack, w)) return w;
  }
  return null;
}

export const recipeText = (r: { name: string; ingredients: string[]; steps?: string[] }) => [r.name, ...r.ingredients, ...(r.steps ?? [])].join(' ; ');

export function allowed(diet: Diet, allergies: string[], budgetOnly = false): Recipe[] {
  return recipes.filter((r) =>
    ORDER.indexOf(r.diet) <= ORDER.indexOf(diet) && (!budgetOnly || r.budget) &&
    !conflict(recipeText(r) + ' ; ' + r.allergens.join(' ; '), diet, allergies));
}

export function libraryPlan(diet: Diet, allergies: string[], budget: boolean, seed: number) {
  const pool = allowed(diet, allergies, budget);
  return MEALS.map((meal, i) => {
    const options = pool.filter((r) => r.meal === meal);
    if (!options.length) return null;
    const { diet: d, allergens, budget: b, ...rest } = options[(seed + i) % options.length];
    return rest;
  }).filter(Boolean);
}
