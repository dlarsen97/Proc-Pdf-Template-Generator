import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { promisify } from 'util';

// note: using sqlite wrapper to get promise-based API
const dbPath = process.env.DATABASE_URL?.replace(/^file:/, '') || './pdf_exports.db';
// we use `any` for the database handle to avoid mismatches between
// types exported by `sqlite` and the runtime `sqlite3` driver.
let db: any;

(async () => {
  // open database with sqlite3 driver
  db = await open({ filename: dbPath, driver: sqlite3.Database }) as any;

  // create tables if they don't exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      procoreId TEXT UNIQUE,
      accessToken TEXT,
      refreshToken TEXT,
      expiresAt TEXT,
      createdAt TEXT,
      updatedAt TEXT
    );
    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL,
      schema TEXT NOT NULL,
      userId TEXT NOT NULL,
      createdAt TEXT,
      updatedAt TEXT,
      FOREIGN KEY(userId) REFERENCES users(id)
    );
  `);
})();

// helper types
export interface UserRecord {
  id: string;
  procoreId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}
export interface TemplateRecord {
  id: string;
  name: string;
  description: string | null;
  type: string;
  schema: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// common convenience functions (db is assigned asynchronously above)
async function get<T>(sql: string, params: any[] = []): Promise<T | undefined> {
  return (await db.get(sql, params)) as T | undefined;
}
async function all<T>(sql: string, params: any[] = []): Promise<T[]> {
  // `db.all` returns `any` at compile time
  return (await db.all(sql, params)) as unknown as T[];
}
async function run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
  return (await db.run(sql, params)) as unknown as sqlite3.RunResult;
}

export async function getUserByProcoreId(procoreId: string): Promise<UserRecord | undefined> {
  return get<UserRecord>('SELECT * FROM users WHERE procoreId = ?', [procoreId]);
}

export async function getUserById(id: string): Promise<UserRecord | undefined> {
  return get<UserRecord>('SELECT * FROM users WHERE id = ?', [id]);
}

export async function upsertUser(user: Partial<UserRecord> & { procoreId: string }): Promise<UserRecord> {
  const existing = await getUserByProcoreId(user.procoreId);
  const now = new Date().toISOString();
  if (existing) {
    await run(`UPDATE users SET accessToken = ?, refreshToken = ?, expiresAt = ?, updatedAt = ? WHERE procoreId = ?`,
      [user.accessToken, user.refreshToken, user.expiresAt, now, user.procoreId]);
    return { ...existing, ...user, updatedAt: now } as UserRecord;
  } else {
    const id = user.id || crypto.randomUUID();
    await run(`INSERT INTO users (id, procoreId, accessToken, refreshToken, expiresAt, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, user.procoreId, user.accessToken, user.refreshToken, user.expiresAt, now, now]);
    return { id, procoreId: user.procoreId, accessToken: user.accessToken!, refreshToken: user.refreshToken!, expiresAt: user.expiresAt!, createdAt: now, updatedAt: now };
  }
}

export async function getTemplatesForUser(userId: string): Promise<TemplateRecord[]> {
  return all<TemplateRecord>('SELECT id, name, description, type, createdAt, updatedAt FROM templates WHERE userId = ?', [userId]);
}

export async function getTemplateById(id: string): Promise<TemplateRecord | undefined> {
  return get<TemplateRecord>('SELECT * FROM templates WHERE id = ?', [id]);
}

export async function createTemplate(t: Omit<TemplateRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<TemplateRecord> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await run(`INSERT INTO templates (id, name, description, type, schema, userId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, t.name, t.description, t.type, t.schema, t.userId, now, now]);
  return { ...t, id, createdAt: now, updatedAt: now } as TemplateRecord;
}

export async function updateTemplate(id: string, t: Partial<Omit<TemplateRecord, 'id' | 'userId'>>): Promise<void> {
  const fields: string[] = [];
  const values: any[] = [];
  if (t.name !== undefined) { fields.push('name = ?'); values.push(t.name); }
  if (t.description !== undefined) { fields.push('description = ?'); values.push(t.description); }
  if (t.type !== undefined) { fields.push('type = ?'); values.push(t.type); }
  if (t.schema !== undefined) { fields.push('schema = ?'); values.push(t.schema); }
  if (fields.length === 0) return;
  const now = new Date().toISOString();
  fields.push('updatedAt = ?');
  values.push(now);
  values.push(id);
  await run(`UPDATE templates SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteTemplate(id: string): Promise<void> {
  await run('DELETE FROM templates WHERE id = ?', [id]);
}
