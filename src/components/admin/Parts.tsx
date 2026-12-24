'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useActionState, useRef, useState, useTransition } from 'react';
import { addPhotos, changePassword, moveItem, removeFile, saveFile, setMessage, signIn } from '@/lib/admin/actions';
import type { FileInfo } from '@/lib/admin/data';
import type { Loc } from '@/lib/types';
import { NOUN, PickerDialog, Thumb, UploadButton } from './Picker';
import { fileFacts } from './upload';

export function AdminNav({ groups }: { groups: { title: string; links: [string, string, number?][] }[] }) {
  const path = usePathname();
  return <nav aria-label="Dashboard">{groups.map((g) => <div key={g.title}><p>{g.title}</p>{g.links.map(([href, name, n]) => <Link key={href} href={href} aria-current={(href === '/admin' ? path === href : path === href || path.startsWith(`${href}/`)) ? 'page' : undefined}>{name}{n ? <b aria-label={`${n} new`}>{n}</b> : null}</Link>)}</div>)}</nav>;
}

export function LoginForm() {
  const [s, action, busy] = useActionState(signIn, { message: '', email: '' });
  return (
    <form action={action} className="a-login">
      <label>Email<input name="email" type="email" autoComplete="username" required defaultValue={s.email} key={s.email} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="a-btn main" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
      <p className="a-err" role="alert">{busy ? '' : s.message}</p>
    </form>
  );
}

export function PasswordForm({ email, min }: { email: string; min: number }) {
  const [s, action, busy] = useActionState(changePassword, { ok: false, message: '' });
  return (
    <form action={action} className="a-login">
      <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
      <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
      <label>New password, at least {min} characters<input name="next" type="password" autoComplete="new-password" minLength={min} required /></label>
      <label>New password again<input name="again" type="password" autoComplete="new-password" minLength={min} required /></label>
      <button className="a-btn main" disabled={busy}>Change password</button>
      <p className={s.ok ? 'a-note' : 'a-err'} role="status">{busy ? '' : s.message}</p>
    </form>
  );
}

export function MoveButtons({ collection, id, name, first, last }: { collection: string; id: number; name: string; first: boolean; last: boolean }) {
  const [busy, start] = useTransition(), router = useRouter(), go = (d: 1 | -1) => start(async () => { await moveItem(collection, id, d); router.refresh(); });
  return <span className="a-row"><button type="button" className="a-btn plain" disabled={busy || first} aria-label={`Move ${name} up`} onClick={() => go(-1)}>Up</button><button type="button" className="a-btn plain" disabled={busy || last} aria-label={`Move ${name} down`} onClick={() => go(1)}>Down</button></span>;
}

export function AddPhotos({ groups }: { groups: [string, string][] }) {
  const [open, setOpen] = useState(false), [group, setGroup] = useState(groups[0]![0]), [busy, start] = useTransition(), router = useRouter();
  return (
    <div className="a-row a-many"><label>Group for new photos<select value={group} onChange={(e) => setGroup(e.target.value)}>{groups.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <button type="button" className="a-btn main" disabled={busy} onClick={() => setOpen(true)}>Add photos</button>
      {open && <PickerDialog kind="image" multiple onClose={() => setOpen(false)} onPick={(f) => { setOpen(false); start(async () => { await addPhotos(f.map((x) => x.id), group); router.refresh(); }); }} />}</div>
  );
}

export type LibraryFile = FileInfo & { alt: Loc; focalX: number; focalY: number; used: string[] };
export function FileLibrary({ files }: { files: LibraryFile[] }) {
  const router = useRouter(), [kind, setKind] = useState<'all' | FileInfo['kind']>('all'), [q, setQ] = useState(''), [open, setOpen] = useState<LibraryFile | null>(null), [only, setOnly] = useState(false);
  const shown = files.filter((f) => (kind === 'all' || f.kind === kind) && (!only || !f.used.length) && f.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <div className="a-tools">
        <label className="a-search"><span>Search by name</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <label>Kind<select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}><option value="all">All</option><option value="image">Pictures</option><option value="audio">Songs</option><option value="video">Videos</option></select></label>
        <label className="a-check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /><span>Not in use</span></label>
        <UploadButton multiple onDone={() => router.refresh()} />
      </div>
      <ul className="a-files">{shown.map((f) => <li key={f.id}><button type="button" onClick={() => setOpen(f)}><Thumb file={f} /><b>{f.name}</b><small>{fileFacts(f)}</small></button></li>)}</ul>
      {!shown.length && <p className="a-note">Nothing matches.</p>}
      {open && <FileDialog key={open.id} file={open} onClose={() => { setOpen(null); router.refresh(); }} />}
    </>
  );
}

function FileDialog({ file, onClose }: { file: LibraryFile; onClose: () => void }) {
  const [name, setName] = useState(file.name), [alt, setAlt] = useState(file.alt), [focal, setFocal] = useState({ x: file.focalX, y: file.focalY }), [moved, setMoved] = useState(false), [busy, start] = useTransition(), [error, setError] = useState('');
  const show = useRef<HTMLDialogElement | null>(null), put = (x: number, y: number) => { setMoved(true); setFocal({ x: Math.round(Math.max(0, Math.min(100, x))), y: Math.round(Math.max(0, Math.min(100, y))) }); };
  const run = (f: () => ReturnType<typeof saveFile>) => start(async () => { const r = await f(); if (r.ok) show.current?.close(); else setError(r.message); });
  return (
    <dialog ref={(d) => { show.current = d; if (d && !d.open) d.showModal(); }} className="a-dialog" aria-label={file.name} onClose={onClose}>
      <header><h2>{file.name}</h2><button type="button" className="a-btn plain" onClick={() => show.current?.close()}>Close</button></header>
      <div className="a-file">
        {file.kind === 'image' && file.width && file.height ? <div>
          <div className="a-focal"><Image src={`/media/${file.key}`} alt="" width={file.width} height={file.height} sizes="600px" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); put((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); }} /><i style={{ left: `${focal.x}%`, top: `${focal.y}%` }} /></div>
          <p className="a-help">Click the face or the most important point. It stays in view when the picture is cropped.</p>
          <div className="a-row"><label>From left, %<input type="number" className="a-short" min={0} max={100} value={focal.x} onChange={(e) => put(Number(e.target.value), focal.y)} /></label><label>From top, %<input type="number" className="a-short" min={0} max={100} value={focal.y} onChange={(e) => put(focal.x, Number(e.target.value))} /></label></div>
        </div> : file.kind === 'audio' ? <audio controls preload="none" src={`/media/${file.key}`} /> : <video controls preload="none" src={`/media/${file.key}`} />}
        <div>
          <label className="a-field"><span className="a-label">Name in this library</span><input value={name} maxLength={200} onChange={(e) => setName(e.target.value)} /></label>
          {file.kind === 'image' && <fieldset className="a-field"><legend className="a-label">What the picture shows</legend><small className="a-help">Read aloud to people who cannot see it, and used by search engines.</small>{([['en', 'English', 'en'], ['bn', 'বাংলা', 'bn'], ['zh', '简体中文', 'zh-CN']] as const).map(([k, n, lang]) => <label key={k}><span>{n}</span><textarea rows={2} lang={lang} maxLength={300} value={alt[k]} onChange={(e) => setAlt({ ...alt, [k]: e.target.value })} /></label>)}</fieldset>}
          <p className="a-note">{file.used.length ? `Used in: ${file.used.join(', ')}` : 'Not in use'}</p>
          <div className="a-row"><button type="button" className="a-btn main" disabled={busy} onClick={() => run(() => saveFile(file.id, { name, alt, focal: moved ? focal : null }))}>Save</button>
            <button type="button" className="a-btn plain" disabled={busy || file.used.length > 0} onClick={() => { if (confirm(`Delete this ${NOUN[file.kind]}? This cannot be undone.`)) run(() => removeFile(file.id)); }}>Delete</button></div>
          <p className="a-err" role="alert">{error}</p>
        </div>
      </div>
    </dialog>
  );
}

export function MessageButtons({ id, status }: { id: number; status: string }) {
  const [busy, start] = useTransition(), router = useRouter(), go = (s: Parameters<typeof setMessage>[1]) => start(async () => { await setMessage(id, s); router.refresh(); });
  return (
    <div className="a-row">
      {status === 'new' ? <button type="button" className="a-btn" disabled={busy} onClick={() => go('read')}>Mark as read</button> : <button type="button" className="a-btn plain" disabled={busy} onClick={() => go('new')}>Mark as new</button>}
      {status !== 'archived' && <button type="button" className="a-btn plain" disabled={busy} onClick={() => go('archived')}>Archive</button>}
      <button type="button" className="a-btn plain" disabled={busy} onClick={() => { if (confirm('Delete this message? This cannot be undone.')) go('delete'); }}>Delete</button>
    </div>
  );
}
