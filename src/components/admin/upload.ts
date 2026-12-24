'use client';

import { finishUpload, startUpload } from '@/lib/admin/actions';
import type { FileInfo } from '@/lib/admin/data';

const seconds = (file: File) => new Promise<number | null>((ok) => {
  if (!/^(audio|video)\//.test(file.type)) return ok(null);
  const el = document.createElement(file.type.startsWith('audio') ? 'audio' : 'video'), url = URL.createObjectURL(file), done = (v: number | null) => { URL.revokeObjectURL(url); ok(v); };
  el.preload = 'metadata';
  el.onloadedmetadata = () => done(Number.isFinite(el.duration) ? el.duration : null);
  el.onerror = () => done(null);
  setTimeout(() => done(null), 8000);
  el.src = url;
});

/** Sends one file and reports progress from 0 to 1. Throws an Error whose message can be shown as it is. */
export async function upload(file: File, progress: (p: number) => void): Promise<FileInfo> {
  const [target, length] = await Promise.all([startUpload(file.type, file.size), seconds(file)]);
  if (!target.ok) throw new Error(target.message);
  await new Promise<void>((ok, no) => {
    const x = new XMLHttpRequest(), fail = () => no(new Error('The upload stopped. Please check the connection and try again.'));
    x.open('PUT', target.url);
    x.setRequestHeader('content-type', target.mime);
    x.upload.onprogress = (e) => { if (e.lengthComputable) progress(e.loaded / e.total); };
    x.onload = () => (x.status < 300 ? ok() : fail());
    x.onerror = x.onabort = fail;
    x.send(file);
  });
  progress(1);
  const done = await finishUpload(target.key, file.name.replace(/\.[^.]+$/, ''), length);
  if (!done.ok) throw new Error(done.message);
  return done.file;
}
export const fileSizeText = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export const fileFacts = (f: FileInfo) => [f.width && f.height ? `${f.width} × ${f.height}` : '', f.duration ? `${Math.floor(f.duration / 60)}:${String(Math.floor(f.duration % 60)).padStart(2, '0')}` : '', fileSizeText(f.size)].filter(Boolean).join(', ');
