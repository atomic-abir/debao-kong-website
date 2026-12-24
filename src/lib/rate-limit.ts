import 'server-only';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { eq, lt, sql } from 'drizzle-orm';
import { db } from './db';
import { rateLimits } from './db/schema';

/** The visitor's address as the nearest proxy saw it. Earlier entries in the list can be written by the visitor. */
export async function clientIp() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',').at(-1)?.trim() || h.get('x-real-ip') || 'unknown';
}

/** Counts one attempt. False once the limit for the window is passed. Addresses are stored only as a hash. */
export async function allow(name: string, id: string, limit: number, minutes: number) {
  const key = `${name}:${createHash('sha256').update(id).digest('hex').slice(0, 32)}`;
  const resetAt = new Date(Date.now() + minutes * 60_000);
  const fresh = sql`${rateLimits.resetAt} < now()`;
  const [row] = await db().insert(rateLimits).values({ key, count: 1, resetAt }).onConflictDoUpdate({
    target: rateLimits.key,
    set: { count: sql`case when ${fresh} then 1 else ${rateLimits.count} + 1 end`, resetAt: sql`case when ${fresh} then excluded.reset_at else ${rateLimits.resetAt} end` },
  }).returning({ count: rateLimits.count });
  if (Math.random() < 0.02) await db().delete(rateLimits).where(lt(rateLimits.resetAt, new Date()));
  return (row?.count ?? 1) <= limit;
}

export async function clearLimit(name: string, id: string) {
  await db().delete(rateLimits).where(eq(rateLimits.key, `${name}:${createHash('sha256').update(id).digest('hex').slice(0, 32)}`));
}
