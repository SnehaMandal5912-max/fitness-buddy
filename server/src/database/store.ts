/** Storage contract. Every row belongs to a user (userId) except `users` itself. */
export const TABLES = ['users', 'user_profiles', 'chat_history', 'workout_plans', 'workout_history', 'meal_plans', 'habit_tracking', 'progress_entries'] as const;
export type Table = (typeof TABLES)[number];
export interface Row { id: string; createdAt: string; [key: string]: any }

export interface Store {
  insert(table: Table, row: Record<string, any>): Promise<Row>;
  find(table: Table, where: Record<string, any>): Promise<Row[]>;
  update(table: Table, id: string, patch: Record<string, any>): Promise<Row>;
  remove(table: Table, where: Record<string, any>): Promise<void>;
}
