import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { TABLES, type Row, type Store, type Table } from './store.js';

/** Zero-setup file database for local development and demos (single server process only). */
export class JsonStore implements Store {
  private db: Record<string, Row[]>;
  private file: string;
  constructor(dir: string) {
    this.file = path.join(dir, 'db.json');
    this.db = fs.existsSync(this.file) ? JSON.parse(fs.readFileSync(this.file, 'utf8')) : {};
    for (const t of TABLES) this.db[t] ??= [];
  }
  private save() {
    fs.writeFileSync(this.file + '.tmp', JSON.stringify(this.db, null, 2));
    fs.renameSync(this.file + '.tmp', this.file);
  }
  private match = (where: Record<string, any>) => (r: Row) => Object.entries(where).every(([k, v]) => r[k] === v);
  async insert(table: Table, data: Record<string, any>) {
    const row: Row = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    this.db[table].push(row);
    this.save();
    return { ...row };
  }
  async find(table: Table, where: Record<string, any>) {
    return structuredClone(this.db[table].filter(this.match(where)));
  }
  async update(table: Table, id: string, patch: Record<string, any>) {
    const row = this.db[table].find((r) => r.id === id);
    if (!row) throw new Error('Record not found');
    Object.assign(row, patch);
    this.save();
    return { ...row };
  }
  async remove(table: Table, where: Record<string, any>) {
    const m = this.match(where);
    this.db[table] = this.db[table].filter((r) => !m(r));
    this.save();
  }
}
