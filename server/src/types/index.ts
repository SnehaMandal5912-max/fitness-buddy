export interface Profile {
  name: string; age: number; gender?: string; heightCm: number; weightKg: number;
  goal: 'Weight Loss' | 'Muscle Gain' | 'General Fitness' | 'Flexibility' | 'Maintaining a Healthy Lifestyle';
  activityLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  workoutMinutes: number; workoutPreference: string;
  diet: 'Vegetarian' | 'Eggetarian' | 'Non-Vegetarian' | 'Vegan';
  allergies: string[];
}
