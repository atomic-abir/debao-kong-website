import { z } from 'zod';
import type { Field, Row } from './defs';

const NEED = 'Please fill this in.';
const youtubeId = (v: string) => {
  const s = v.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s), host = u.hostname.replace(/^(www|m|music)\./, '');
    const id = host === 'youtu.be' ? u.pathname.slice(1) : host === 'youtube.com' || host === 'youtube-nocookie.com' ? u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
};

function text(f: { required?: boolean }, max: number) {
  const s = z.string().trim().max(max, `At most ${max} characters.`);
  return f.required ? s.min(1, NEED) : s;
}
const orEmpty = <T extends z.ZodType>(s: T) => z.union([z.literal(''), s]);

function one(f: Field): z.ZodType {
  switch (f.type) {
    case 'text': case 'area': {
      const s = text(f, f.max ?? 500);
      if (!f.pattern) return s;
      const rule = new RegExp(f.pattern[0]);
      return s.refine((v) => !v || rule.test(v), f.pattern[1]);
    }
    case 'slug': return z.string().trim().max(80).refine((v) => !v || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), 'Use only small letters, numbers and single hyphens.');
    case 'url': return text(f, 500).refine((v) => !v || /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v), 'Write the full address, starting with https://');
    case 'email': return z.string().trim().max(200).pipe(orEmpty(z.email('This email address does not look right.')));
    case 'youtube': return z.string().transform((v, ctx) => { if (!v.trim()) return ''; const id = youtubeId(v); if (id) return id; ctx.addIssue({ code: 'custom', message: 'This is not a YouTube video link.' }); return z.NEVER; });
    case 'date': return z.union([z.null(), z.literal('').transform(() => null), z.iso.date('Choose a real date.')]);
    case 'bool': return z.boolean();
    case 'int': case 'num': {
      const [lo, hi] = [f.min ?? 0, f.max ?? 1e6], n = z.number().min(lo, `From ${lo} to ${hi}.`).max(hi, `From ${lo} to ${hi}.`), v = f.type === 'int' ? n.int('Whole numbers only.') : n;
      return f.name === 'at' || f.name === 'focusX' ? v : v.nullable();
    }
    case 'select': return z.enum(f.options.map(([v]) => v) as [string, ...string[]]);
    case 'loc': { const max = f.max ?? 500; return z.object({ en: text(f, max), bn: text({}, max), zh: text({}, max) }); }
    case 'media': case 'rel': return f.required ? z.number(NEED).int().positive() : z.number().int().positive().nullable();
    case 'group': return shape(f.of);
    case 'list': return z.array(shape(f.of)).max(f.max ?? 50, `At most ${f.max ?? 50}.`);
  }
}
export const shape = (fields: Field[]) => z.object(Object.fromEntries(fields.map((f) => [f.name, one(f)])));

export type Checked = { ok: true; data: Row } | { ok: false; errors: Record<string, string> };
export function check(fields: Field[], value: unknown): Checked {
  const r = shape(fields).safeParse(value);
  if (r.success) return { ok: true, data: r.data as Row };
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) errors[i.path.join('.')] ??= i.message.startsWith('Invalid') ? 'This value cannot be used.' : i.message;
  return { ok: false, errors };
}

export const slugify = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
