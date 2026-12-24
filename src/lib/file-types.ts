import type { MediaKind } from './types';

type FileType = { kind: MediaKind; mime: string; ext: string; accept: string[]; limit: number; match: (b: Buffer) => boolean };
const MB = 1024 * 1024;
const at = (b: Buffer, i: number, s: string) => b.subarray(i, i + s.length).toString('latin1') === s;

/** What may be uploaded. The first bytes of the file decide, not its name. SVG and HTML are never accepted. */
export const FILE_TYPES: FileType[] = [
  { kind: 'image', mime: 'image/jpeg', ext: 'jpg', accept: ['image/jpeg'], limit: 30 * MB, match: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { kind: 'image', mime: 'image/png', ext: 'png', accept: ['image/png'], limit: 30 * MB, match: (b) => at(b, 1, 'PNG') && b[0] === 0x89 },
  { kind: 'image', mime: 'image/webp', ext: 'webp', accept: ['image/webp'], limit: 30 * MB, match: (b) => at(b, 0, 'RIFF') && at(b, 8, 'WEBP') },
  { kind: 'audio', mime: 'audio/mpeg', ext: 'mp3', accept: ['audio/mpeg', 'audio/mp3'], limit: 60 * MB, match: (b) => at(b, 0, 'ID3') || (b[0] === 0xff && (b[1]! & 0xe6) === 0xe2) },
  { kind: 'audio', mime: 'audio/mp4', ext: 'm4a', accept: ['audio/mp4', 'audio/x-m4a', 'audio/m4a'], limit: 60 * MB, match: (b) => at(b, 4, 'ftypM4A') },
  { kind: 'video', mime: 'video/mp4', ext: 'mp4', accept: ['video/mp4'], limit: 500 * MB, match: (b) => at(b, 4, 'ftyp') && !at(b, 8, 'M4A') },
  { kind: 'video', mime: 'video/webm', ext: 'webm', accept: ['video/webm'], limit: 500 * MB, match: (b) => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 },
];

export const typeForMime = (mime: string) => FILE_TYPES.find((t) => t.accept.includes(mime.toLowerCase()));
export const typeForExt = (ext: string) => FILE_TYPES.find((t) => t.ext === ext);
export const sniff = (head: Buffer) => FILE_TYPES.find((t) => t.match(head));
export const ACCEPT: Record<MediaKind, string> = { image: '', audio: '', video: '' };
for (const t of FILE_TYPES) ACCEPT[t.kind] += (ACCEPT[t.kind] ? ',' : '') + t.accept.join(',');
