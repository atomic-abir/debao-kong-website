'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { messages } from '@/lib/db/schema';
import { TOPICS } from '@/lib/i18n';
import { sendContactMail } from '@/lib/mail';
import { allow, clientIp } from '@/lib/rate-limit';
import { LOCALES } from '@/lib/types';

export type ContactState = { status: 'idle' | 'sent' | 'invalid' | 'slow' | 'failed'; errors: string[]; values: Partial<Record<'name' | 'email' | 'country' | 'message' | 'topic', string>>; stamp?: number };

const oneLine = (max: number) => z.string().trim().max(max).transform((v) => v.replace(/[\r\n\t]+/g, ' '));
const Form = z.object({
  name: oneLine(200).pipe(z.string().min(1)), email: z.string().trim().toLowerCase().max(200).pipe(z.email()), country: oneLine(200),
  message: z.string().trim().min(2).max(5000), topic: z.enum(TOPICS), locale: z.enum(LOCALES).catch('en'),
});

export async function sendMessage(_: ContactState, data: FormData): Promise<ContactState> {
  const raw = Object.fromEntries(['name', 'email', 'country', 'message', 'topic', 'locale'].map((k) => [k, String(data.get(k) ?? '')]));
  const stamp = Date.now(), values = raw as ContactState['values'], done: ContactState = { status: 'sent', errors: [], values: {}, stamp };
  if (data.get('website')) return done; // a field people never see; only bots fill it in
  const parsed = Form.safeParse(raw);
  if (!parsed.success) return { status: 'invalid', errors: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))], values, stamp };
  try {
    if (!(await allow('contact', await clientIp(), 5, 60))) return { status: 'slow', errors: [], values, stamp };
    const { message: body, ...rest } = parsed.data;
    await db().insert(messages).values({ ...rest, body });
    await sendContactMail(parsed.data);
    return done;
  } catch (e) {
    console.error('Contact message failed', e);
    return { status: 'failed', errors: [], values, stamp };
  }
}
