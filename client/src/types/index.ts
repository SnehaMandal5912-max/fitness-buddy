export type Goal = 'Weight Loss' | 'Muscle Gain' | 'General Fitness' | 'Flexibility' | 'Maintaining a Healthy Lifestyle';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type Diet = 'Vegetarian' | 'Eggetarian' | 'Non-Vegetarian' | 'Vegan';
export const GOALS: Goal[] = ['Weight Loss', 'Muscle Gain', 'General Fitness', 'Flexibility', 'Maintaining a Healthy Lifestyle'];
export const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced'];
export const DIETS: Diet[] = ['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan'];
export const CATEGORIES = ['Full Body', 'Upper Body', 'Lower Body', 'Core & Abs', 'Cardio', 'Yoga & Stretching'];
export const EQUIPMENT = ['Dumbbells', 'Resistance Band', 'Chair'];
export const ALLERGENS = ['Dairy', 'Gluten', 'Peanuts', 'Tree nuts', 'Egg', 'Soy', 'Fish', 'Shellfish', 'Sesame'];

export interface User { id: string; email: string }
export interface Profile {
  name: string; age: number; gender: string; heightCm: number; weightKg: number; goal: Goal; activityLevel: Level;
  workoutMinutes: number; workoutPreference: string; diet: Diet; allergies: string[];
}
export interface Settings {
  waterGoal: number; stepGoal: number; activeGoal: number;
  reminders: { enabled: boolean; water: boolean; workout: boolean; sleep: boolean; workoutTime: string; sleepTime: string; waterEveryMinutes: number };
}
export interface Day { date: string; habits: Record<string, boolean>; water: number; steps: number; calories: number; activeMinutes: number; challengeDone: boolean }
export interface Entry { id: string; date: string; weightKg?: number; waistCm?: number; pushups?: number; plankSeconds?: number; energy?: number; note?: string }
export interface Exercise { name: string; icon: string; muscle: string; instructions: string; equipment: string; sets: number; reps: string | null; seconds: number; rest: number }
export interface WorkoutPlan { id: string; title: string; category: string; level: Level; goal: string; minutes: number; exercises: Exercise[]; warmup: string; cooldown: string }
export interface WorkoutLog { id: string; date: string; title: string; category: string; minutes: number; completed: number; total: number }
export interface Recipe { id: string; meal: string; name: string; ingredients: string[]; steps: string[]; calories: number; protein: number; carbs: number; fats: number }
export interface MealPlan { id: string; date: string; meals: Recipe[]; source: 'granite' | 'library'; notice: string }
export interface ChatMessage { id: string; role: 'user' | 'assistant'; content: string; createdAt: string; source?: string }
export interface Status { aiMode: 'granite' | 'demo'; model: string | null }
