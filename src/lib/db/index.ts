import { PGlite } from '@electric-sql/pglite';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js';
import { mkdirSync } from 'node:fs';
import postgres from 'postgres';
import * as schema from './schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
const store = globalThis as unknown as { __dkDb?: { db: Db; close: () => Promise<void> } };

function connect() {
  const url = process.env.DATABASE_URL;
  if (url) {
    // prepare: false keeps this compatible with transaction poolers such as Supabase's.
    const sql = postgres(url, { max: 5, prepare: false });
    return { db: drizzlePostgres(sql, { schema }) as unknown as Db, close: () => sql.end() };
  }
  if (process.env.VERCEL) throw new Error('DATABASE_URL is not set. A hosted site needs a PostgreSQL database.');
  const dir = process.env.LOCAL_DB_DIR || './data/db';
  mkdirSync(dir, { recursive: true });
  const lite = new PGlite(dir);
  return { db: drizzlePglite(lite, { schema }) as unknown as Db, close: () => lite.close() };
}

/** Opened on first use, so building the site never needs a database. */
export const db = (): Db => (store.__dkDb ??= connect()).db;
export const closeDb = async () => { await store.__dkDb?.close(); store.__dkDb = undefined; };
