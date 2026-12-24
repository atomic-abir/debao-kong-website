'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { listFiles } from '@/lib/admin/actions';
import type { FileInfo } from '@/lib/admin/data';
import { ACCEPT } from '@/lib/file-types';
import { fileFacts, upload } from './upload';

type Kind = FileInfo['kind'];
export const NOUN: Record<Kind, string> = { image: 'picture', audio: 'song file', video: 'video file' };

export function Thumb({ file }: { file: FileInfo }) {
  return file.kind === 'image' && file.width && file.height
    ? <Image src={`/media/${file.key}`} alt="" width={file.width} height={file.height} sizes="200px" />
    : <span className="a-kind">{file.kind === 'audio' ? 'Song' : 'Video'}</span>;
}

/** Uploads one or more files with a progress line. */
export function UploadButton({ kind, multiple, onDone }: { kind?: Kind; multiple?: boolean; onDone: (f: FileInfo) => void }) {
  const input = useRef<HTMLInputElement>(null), [state, setState] = useState<{ name: string; p: number } | null>(null), [error, setError] = useState('');
  const take = async (files: FileList | null) => {
    const problems: string[] = [];
    setError('');
    for (const f of files ?? []) {
      setState({ name: f.name, p: 0 });
      try { onDone(await upload(f, (p) => setState({ name: f.name, p }))); } catch (e) { problems.push(`${f.name}: ${e instanceof Error ? e.message : 'The upload failed.'}`); }
    }
    setState(null); setError(problems.join('\n'));
    if (input.current) input.current.value = '';
  };
  return (
    <div className="a-up">
      <button type="button" className="a-btn" disabled={Boolean(state)} onClick={() => input.current?.click()}>{state ? 'Uploading' : `Upload ${multiple ? 'files' : 'a file'}`}</button>
      <input ref={input} type="file" hidden multiple={multiple} accept={kind ? ACCEPT[kind] : Object.values(ACCEPT).join(',')} onChange={(e) => void take(e.target.files)} />
      {state && <p role="status"><progress value={state.p} max={1} aria-label={`Uploading ${state.name}`} /> {state.p < 1 ? `${Math.round(state.p * 100)}%` : 'Preparing the file'}, {state.name}</p>}
      {error && <p className="a-err" role="alert">{error}</p>}
    </div>
  );
}

export function PickerDialog({ kind, multiple, onPick, onClose }: { kind: Kind; multiple?: boolean; onPick: (f: FileInfo[]) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [files, setFiles] = useState<FileInfo[] | null>(null), [q, setQ] = useState(''), [marked, setMarked] = useState<number[]>([]);
  useEffect(() => { ref.current?.showModal(); let live = true; void listFiles(kind).then((f) => { if (live) setFiles(f); }); return () => { live = false; }; }, [kind]);
  const shown = (files ?? []).filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()));
  const click = (f: FileInfo) => { if (multiple) setMarked((m) => (m.includes(f.id) ? m.filter((x) => x !== f.id) : [...m, f.id])); else onPick([f]); };
  return (
    <dialog ref={ref} className="a-dialog" aria-label={`Choose a ${NOUN[kind]}`} onClose={onClose}>
      <header><h2>Choose {multiple ? `${NOUN[kind]}s` : `a ${NOUN[kind]}`}</h2><button type="button" className="a-btn plain" onClick={() => ref.current?.close()}>Close</button></header>
      <div className="a-tools"><label className="a-search"><span>Search by name</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <UploadButton kind={kind} multiple={multiple} onDone={(f) => { setFiles((l) => [f, ...(l ?? [])]); if (multiple) setMarked((m) => [...m, f.id]); else onPick([f]); }} /></div>
      {files === null ? <p className="a-note">Loading</p> : shown.length === 0 ? <p className="a-note">{q ? 'No file has this name.' : 'No files yet. Upload the first one.'}</p>
        : <ul className={`a-files${kind === 'image' ? '' : ' list'}`}>{shown.map((f) => <li key={f.id}><button type="button" aria-pressed={multiple ? marked.includes(f.id) : undefined} onClick={() => click(f)}><Thumb file={f} /><b>{f.name}</b><small>{fileFacts(f)}</small></button></li>)}</ul>}
      {multiple && <footer><button type="button" className="a-btn main" disabled={!marked.length} onClick={() => onPick(marked.flatMap((id) => files?.find((f) => f.id === id) ?? []))}>Add {marked.length || ''} {marked.length === 1 ? 'photo' : 'photos'}</button></footer>}
    </dialog>
  );
}
