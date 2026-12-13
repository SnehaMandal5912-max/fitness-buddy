import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Row, Store, Table } from './store.js';

/** Each table stores id, user_id, email, created_at plus a JSONB `data` column (see schema.sql). */
export class SupabaseStore implements Store {
  private client: SupabaseClient;
  constructor(url: string, key: string) {
    this.client = createClient(url, key, { auth: { persistSession: false } });
  }
  private column(key: string) {
    if (key === 'userId') return 'user_id';
    if (key === 'id' || key === 'email') return key;
    return `data->>${key}`;
  }
  private toRow = (r: any): Row => ({
    ...r.data, id: r.id, createdAt: r.created_at,
    ...(r.user_id ? { userId: r.user_id } : {}), ...(r.email ? { email: r.email } : {}),
  });
  private check<T>(res: { data: T; error: any }): T {
    if (res.error) throw new Error(`Database error: ${res.error.message}`);
    return res.data;
  }
  async insert(table: Table, row: Record<string, any>) {
    const { userId, email, ...data } = row;
    const record: any = { data };
    if (userId) record.user_id = userId;
    if (email) record.email = email;
    return this.toRow(this.check(await this.client.from(table).insert(record).select().single()));
  }
  async find(table: Table, where: Record<string, any>) {
    let q: any = this.client.from(table).select('*').order('created_at', { ascending: true }).limit(1000);
    for (const [k, v] of Object.entries(where)) q = q.eq(this.column(k), v);
    return (this.check<any>(await q) as any[]).map(this.toRow);
  }
  async update(table: Table, id: string, patch: Record<string, any>) {
    const current = this.check<any>(await this.client.from(table).select('*').eq('id', id).single());
    const { userId, email, id: _i, createdAt: _c, ...data } = patch;
    const res = await this.client.from(table).update({ data: { ...current.data, ...data } }).eq('id', id).select().single();
    return this.toRow(this.check(res));
  }
  async remove(table: Table, where: Record<string, any>) {
    let q: any = this.client.from(table).delete();
    for (const [k, v] of Object.entries(where)) q = q.eq(this.column(k), v);
    this.check(await q);
  }
}
