import { config, dataDir } from '../config.js';
import { JsonStore } from './jsonStore.js';
import { SupabaseStore } from './supabaseStore.js';
import type { Store } from './store.js';

export const usingSupabase = Boolean(config.supabase.url && config.supabase.key);
export const db: Store = usingSupabase ? new SupabaseStore(config.supabase.url, config.supabase.key) : new JsonStore(dataDir);
