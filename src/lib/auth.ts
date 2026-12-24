import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, lt, ne } from 'drizzle-orm';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from './db';
import { sessions, users } from './db/schema';

export const SESSION_COOKIE = 'dk_admin';
const DAYS = 14;
const hash = (v: string) => createHash('sha256').update(v).digest('hex');

export type AdminUser = { id: number; email: string; sessionId: string };

export const currentUser = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const id = hash(token);
  const [row] = await db().select({ id: users.id, email: users.email }).from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId)).where(and(eq(sessions.id, id), gt(sessions.expiresAt, new Date())));
  return row ? { ...row, sessionId: id } : null;
});

/** Every admin page, action and upload calls this. The proxy only saves signed-out visitors a round trip. */
export async function requireUser(): Promise<AdminUser> {
  const u = await currentUser();
  if (!u) redirect('/admin/login');
  return u;
}

export async function startSession(userId: number) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  await db().delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db().insert(sessions).values({ id: hash(token), userId, expiresAt });
  const h = await headers();
  const secure = (h.get('x-forwarded-proto') ?? '').split(',')[0] === 'https' || Boolean(process.env.SITE_URL?.startsWith('https://'));
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure, path: '/', expires: expiresAt });
}

export async function endSession() {
  const u = await currentUser();
  if (u) await db().delete(sessions).where(eq(sessions.id, u.sessionId));
  (await cookies()).delete(SESSION_COOKIE);
}

export const endOtherSessions = (u: AdminUser) => db().delete(sessions).where(and(eq(sessions.userId, u.id), ne(sessions.id, u.sessionId)));
