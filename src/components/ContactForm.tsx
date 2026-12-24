'use client';

import { useActionState, useEffect, useRef } from 'react';
import { sendMessage, type ContactState } from '@/app/(site)/actions';
import { TOPICS } from '@/lib/i18n';
import { useLang } from './Lang';

const START: ContactState = { status: 'idle', errors: [], values: {} };

export function ContactForm({ page }: { page?: boolean }) {
  const { l, t } = useLang(), [state, action, busy] = useActionState(sendMessage, START), form = useRef<HTMLFormElement>(null);
  const bad = (n: string) => (state.errors.includes(n) ? { 'aria-invalid': true, 'aria-describedby': 'form-status' } : {});
  const v = state.values, topics = { music: t.c_music, business: t.c_business, media: t.c_media, booking: t.c_booking, other: t.c_other };
  useEffect(() => { if (state.status === 'invalid') form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(); }, [state]);

  const note = { idle: '', sent: t.sent, invalid: t.fix, slow: t.slow, failed: t.failed }[state.status];
  const field = (name: 'name' | 'email' | 'country', label: string, props: React.InputHTMLAttributes<HTMLInputElement>, wide?: boolean) => (
    <label className={wide ? 'wide' : undefined}><span>{label}</span><input name={name} maxLength={200} defaultValue={v[name]} {...props} {...bad(name)} /></label>
  );
  const send = <div className="wide send"><button className="btn" type="submit" disabled={busy}>{busy ? t.sending : t.send}</button><p className="form-status" id="form-status" role="status" data-bad={state.status !== 'sent'}>{busy ? '' : note}</p></div>;
  const hidden = <><input type="hidden" name="locale" value={l} /><div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div></>;
  const message = <label className="wide"><span>{t.fmsg}</span><textarea name="message" rows={4} required maxLength={5000} defaultValue={v.message} {...bad('message')} /></label>;
  /* A new key after each answer, so the fields start again from the returned values. */
  const key = `${state.status}-${state.stamp ?? 0}`;

  if (page) return (
    <form ref={form} action={action} noValidate key={key}>{hidden}
      <fieldset className="cp-t"><legend>{t.cask}</legend>{TOPICS.map((x) => <label key={x}><input type="radio" name="topic" value={x} defaultChecked={x === (v.topic ?? 'music')} /><span>{topics[x]}</span></label>)}</fieldset>
      <div className="cp-f">
        {field('name', t.fname, { required: true, autoComplete: 'name' })}{field('email', t.femail, { required: true, type: 'email', autoComplete: 'email' })}{field('country', t.fcountry, { autoComplete: 'country-name' }, true)}{message}{send}
      </div>
    </form>
  );
  return (
    <form ref={form} action={action} noValidate key={key}>{hidden}
      {field('name', t.fname, { required: true, autoComplete: 'name' })}{field('email', t.femail, { required: true, type: 'email', autoComplete: 'email' })}{field('country', t.fcountry, { autoComplete: 'country-name' })}
      <label><span>{t.ftype}</span><select name="topic" defaultValue={v.topic ?? 'music'}>{TOPICS.map((x) => <option key={x} value={x}>{topics[x]}</option>)}</select></label>
      {message}{send}
    </form>
  );
}
