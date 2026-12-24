'use client';

import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useId, useRef, useState, useTransition } from 'react';
import { deleteItem, saveDoc, saveItem } from '@/lib/admin/actions';
import type { FileInfo } from '@/lib/admin/data';
import { blank, type Collection, type DocKey, type Field, type Row, type Section, type Value } from '@/lib/admin/defs';
import { PickerDialog, NOUN, Thumb } from './Picker';
import { fileFacts } from './upload';

type Rels = Partial<Record<Collection, { id: number; title: string }[]>>;
type Shared = { errors: Record<string, string>; files: Record<number, FileInfo>; addFile: (f: FileInfo) => void; rels: Rels };
const Ctx = createContext<Shared | null>(null);
const useShared = () => useContext(Ctx)!;
const TONGUES = [['en', 'English', 'en'], ['bn', 'বাংলা', 'bn'], ['zh', '简体中文', 'zh-CN']] as const;

function MediaInput({ f, bad, value, onChange }: { f: Extract<Field, { type: 'media' }>; bad: boolean; value: number | null; onChange: (v: number | null) => void }) {
  const { files, addFile } = useShared(), [open, setOpen] = useState(false), file = value ? files[value] : undefined;
  return (
    <div className="a-media" role="group" aria-label={f.label} data-invalid={bad || undefined}>
      {file && <div className="a-pick"><Thumb file={file} /><p><b>{file.name}</b><small>{fileFacts(file)}</small></p></div>}
      {file && file.kind !== 'image' && (file.kind === 'audio' ? <audio controls preload="none" src={`/media/${file.key}`} /> : <video controls preload="none" src={`/media/${file.key}`} />)}
      <div className="a-row"><button type="button" className="a-btn" onClick={() => setOpen(true)}>{file ? 'Change' : `Choose or upload a ${NOUN[f.kind]}`}</button>{file && <button type="button" className="a-btn plain" onClick={() => onChange(null)}>Remove</button>}</div>
      {open && <PickerDialog kind={f.kind} onClose={() => setOpen(false)} onPick={([x]) => { if (x) { addFile(x); onChange(x.id); } setOpen(false); }} />}
    </div>
  );
}

function summary(row: Row, of: Field[]): string {
  for (const f of of) {
    const v = row[f.name];
    if (f.type === 'loc' && v && typeof v === 'object' && 'en' in v && v.en) return String(v.en).slice(0, 70);
    if (f.type === 'text' && v) return String(v).slice(0, 70);
    if (f.type === 'select' && f.name === 'platform') return f.options.find(([k]) => k === v)?.[1] ?? '';
  }
  return '';
}

function ListInput({ f, value, path, onChange }: { f: Extract<Field, { type: 'list' }>; value: Row[]; path: string; onChange: (v: Row[]) => void }) {
  const { errors } = useShared();
  /* Each entry keeps its own key while it moves, so an open entry stays open. */
  const [keys, setKeys] = useState(() => value.map((_, i) => i)), next = useRef(value.length), [fresh, setFresh] = useState<number | null>(null);
  const move = (i: number, d: number) => { const v = [...value], k = [...keys], j = i + d; [v[i], v[j]] = [v[j]!, v[i]!]; [k[i], k[j]] = [k[j]!, k[i]!]; setKeys(k); onChange(v); };
  const single = f.of.length <= 2 && f.of.every((x) => x.type !== 'media');
  return (
    <div className="a-list">
      {value.map((row, i) => {
        const wrong = Object.keys(errors).some((e) => e.startsWith(`${path}.${i}.`));
        const tools = <span className="a-row"><button type="button" className="a-btn plain" disabled={i === 0} aria-label={`Move ${f.item} ${i + 1} up`} onClick={() => move(i, -1)}>Up</button><button type="button" className="a-btn plain" disabled={i === value.length - 1} aria-label={`Move ${f.item} ${i + 1} down`} onClick={() => move(i, 1)}>Down</button><button type="button" className="a-btn plain" aria-label={`Remove ${f.item} ${i + 1}`} onClick={() => { setKeys(keys.filter((_, n) => n !== i)); onChange(value.filter((_, n) => n !== i)); }}>Remove</button></span>;
        const body = <><Fields fields={f.of} value={row} path={`${path}.${i}.`} onChange={(r) => onChange(value.map((x, n) => (n === i ? r : x)))} />{tools}</>;
        return single ? <div key={keys[i]} className="a-entry" role="group" aria-label={`${f.item} ${i + 1}`}>{body}</div>
          : <details key={keys[i]} className="a-entry" open={wrong || keys[i] === fresh || undefined}><summary>{i + 1}. {summary(row, f.of) || `New ${f.item}`}</summary>{body}</details>;
      })}
      {errors[path] && <p className="a-err">{errors[path]}</p>}
      <button type="button" className="a-btn" disabled={value.length >= (f.max ?? 50)} onClick={() => { const k = next.current++; setKeys([...keys, k]); setFresh(k); onChange([...value, blank(f.of)]); }}>Add {/^[aeiou]/.test(f.item) ? 'an' : 'a'} {f.item}</button>
    </div>
  );
}

function Input({ f, value, path, onChange }: { f: Field; value: Value; path: string; onChange: (v: Value) => void }) {
  const { errors, rels } = useShared(), id = useId(), err = errors[path];
  const aria = { id, 'aria-invalid': err ? true : undefined, 'aria-describedby': [f.help && `${id}-h`, err && `${id}-e`].filter(Boolean).join(' ') || undefined } as const;
  const help = f.help && <small className="a-help" id={`${id}-h`}>{f.help}</small>, error = err && <small className="a-err" id={`${id}-e`}>{err}</small>;
  const name = <>{f.label}{f.required && <i> required</i>}</>;

  if (f.type === 'bool') return <label className="a-check"><input type="checkbox" {...aria} checked={value === true} onChange={(e) => onChange(e.target.checked)} /><span>{f.label}</span></label>;
  if (f.type === 'group') return <Fields fields={f.of} value={value as Row} path={`${path}.`} onChange={onChange} />;
  if (f.type === 'list') return <div className="a-field"><p className="a-label">{f.label}</p>{help}<ListInput f={f} value={(value as Row[]) ?? []} path={path} onChange={onChange} /></div>;
  if (f.type === 'loc') {
    const v = value as Record<'en' | 'bn' | 'zh', string>;
    return <fieldset className="a-field"><legend className="a-label">{name}</legend>{help}<div className="a-loc">{TONGUES.map(([k, label, lang]) => {
      const e = errors[`${path}.${k}`], p = { lang, value: v[k], id: `${id}-${k}`, maxLength: f.max, 'aria-invalid': e ? true : undefined, 'aria-describedby': e ? `${id}-${k}-e` : undefined };
      return <label key={k}><span>{label}</span>{f.long ? <textarea rows={(f.max ?? 0) > 2000 ? 12 : 4} {...p} onChange={(x) => onChange({ ...v, [k]: x.target.value })} /> : <input {...p} onChange={(x) => onChange({ ...v, [k]: x.target.value })} />}{e && <small className="a-err" id={`${id}-${k}-e`}>{e}</small>}</label>;
    })}</div></fieldset>;
  }
  const text = { ...aria, value: String(value ?? ''), onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value) };
  let control: React.ReactNode;
  switch (f.type) {
    case 'area': control = <textarea rows={10} maxLength={f.max} {...text} />; break;
    case 'media': control = <MediaInput f={f} bad={Boolean(err)} value={value as number | null} onChange={onChange} />; break;
    case 'select': control = <select {...aria} value={String(value)} onChange={(e) => onChange(e.target.value)}>{f.options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>; break;
    case 'rel': control = <select {...aria} value={value === null ? '' : String(value)} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}><option value="">None</option>{rels[f.to]?.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select>; break;
    case 'int': case 'num': control = <input {...aria} type="number" className="a-short" step={f.type === 'num' ? 'any' : 1} min={f.min} max={f.max} defaultValue={value === null ? '' : String(value)} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />; break;
    case 'date': control = <input type="date" className="a-short" {...text} onChange={(e) => onChange(e.target.value || null)} />; break;
    case 'text': control = <input maxLength={f.max} {...text} />; break;
    default: control = <input type={f.type === 'email' ? 'email' : 'text'} inputMode={f.type === 'url' || f.type === 'youtube' ? 'url' : undefined} {...text} />;
  }
  return <div className="a-field">{f.type === 'media' ? <p className="a-label">{name}</p> : <label className="a-label" htmlFor={id}>{name}</label>}{help}{control}{error}</div>;
}

function Fields({ fields, value, path = '', onChange }: { fields: Field[]; value: Row; path?: string; onChange: (v: Row) => void }) {
  return fields.map((f) => <Input key={f.name} f={f} value={value[f.name] ?? null} path={path + f.name} onChange={(v) => onChange({ ...value, [f.name]: v })} />);
}

/* Set just before a new item opens at its own address, so the message survives the page change. */
let created = false;
const SAVED = { text: 'Saved. The website is up to date.', bad: false };

export type EditorTarget = { type: 'item'; collection: Collection; id: number | null; one: string } | { type: 'doc'; key: DocKey };

export function Editor({ sections, initial, files: given, rels, target, view }: { sections: Section[]; initial: Row; files: FileInfo[]; rels: Rels; target: EditorTarget; view: string | null }) {
  const router = useRouter(), [value, setValue] = useState(initial), [saved, setSaved] = useState(initial), [errors, setErrors] = useState<Record<string, string>>({}), [note, setNote] = useState<{ text: string; bad: boolean } | null>(() => (created ? SAVED : null));
  const [files, setFiles] = useState(() => Object.fromEntries(given.map((f) => [f.id, f])) as Record<number, FileInfo>), [busy, start] = useTransition(), form = useRef<HTMLFormElement>(null), [round, setRound] = useState(0);
  const dirty = value !== saved, isNew = target.type === 'item' && target.id === null;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    const link = (e: MouseEvent) => { const a = (e.target as Element).closest?.('a[href]'); if (a && !a.getAttribute('target') && !confirm('Leave without saving your changes?')) { e.preventDefault(); e.stopPropagation(); } };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', link, true);
    return () => { window.removeEventListener('beforeunload', warn); document.removeEventListener('click', link, true); };
  }, [dirty]);
  useEffect(() => { created = false; }, []);
  useEffect(() => { if (round) form.current?.querySelector<HTMLElement>('[aria-invalid=true], [data-invalid] button')?.focus(); }, [round]);

  const save = () => start(async () => {
    setNote(null);
    try {
      const r = target.type === 'item' ? await saveItem(target.collection, target.id, value) : await saveDoc(target.key, value);
      if (!r.ok) { setErrors(r.errors ?? {}); setNote({ text: r.message, bad: true }); setRound((n) => n + 1); return; }
      setErrors({}); setNote(SAVED);
      const now = r.data ? { ...value, ...r.data } : value;
      setValue(now); setSaved(now);
      if (isNew && target.type === 'item') { created = true; router.replace(`/admin/${target.collection}/${r.id}`); } else router.refresh();
    } catch { setNote({ text: 'Could not reach the server. Your changes are still here, please try again.', bad: true }); }
  });
  const remove = () => { if (target.type !== 'item' || target.id === null || !confirm(`Delete this ${target.one}? This cannot be undone.`)) return; const id = target.id; start(async () => { await deleteItem(target.collection, id); setSaved(value); router.replace(`/admin/${target.collection}`); }); };

  return (
    <Ctx value={{ errors, files, rels, addFile: (f) => setFiles((m) => ({ ...m, [f.id]: f })) }}>
      <form ref={form} className="a-form" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
        {sections.map((s) => <section key={s.title}><div><h2>{s.title}</h2>{s.note && <p className="a-note">{s.note}</p>}</div><div><Fields fields={s.fields} value={value} onChange={setValue} /></div></section>)}
        <div className="a-save">
          <button type="submit" className="a-btn main" disabled={busy || (!dirty && !isNew)}>{busy ? 'Saving' : 'Save'}</button>
          {view && <a className="a-link" href={view} target="_blank" rel="noopener noreferrer">View on the website</a>}
          <p role="status" className={note?.bad ? 'a-err' : 'a-note'}>{note?.text ?? (dirty ? 'Not saved yet' : '')}</p>
          {target.type === 'item' && target.id !== null && <button type="button" className="a-btn plain" onClick={remove} disabled={busy}>Delete</button>}
        </div>
      </form>
    </Ctx>
  );
}
