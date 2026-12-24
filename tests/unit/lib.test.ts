import { describe, expect, it } from 'vitest';
import { COLLECTIONS, DOCS, blank, eachMedia, fieldsOf } from '@/lib/admin/defs';
import { check, slugify } from '@/lib/admin/validate';
import { sniff } from '@/lib/file-types';
import { clock, dict, href, stripLocale } from '@/lib/i18n';
import { currentLine, parseLyrics, withTimes } from '@/lib/lyrics';
import { checkPassword, hashPassword } from '@/lib/password';
import { parseRange } from '@/lib/range';
import { isKey } from '@/lib/storage-core';
import { LOCALES } from '@/lib/types';

describe('range requests', () => {
  it.each([
    [null, null], ['bytes=0-99', { start: 0, end: 99 }], ['bytes=900-', { start: 900, end: 999 }], ['bytes=-100', { start: 900, end: 999 }], ['bytes=0-5000', { start: 0, end: 999 }],
    ['bytes=1000-', 'bad'], ['bytes=5-2', 'bad'],
  ])('%s', (h, want) => { expect(parseRange(h, 1000)).toEqual(want); });
});

describe('passwords', () => {
  it('accepts only the right one', async () => {
    const h = await hashPassword('a long password');
    expect(h).not.toContain('password');
    expect(await checkPassword('a long password', h)).toBe(true);
    expect(await checkPassword('A long password', h)).toBe(false);
    expect(await checkPassword('x', 'broken')).toBe(false);
  });
});

describe('uploads', () => {
  it('knows files by their first bytes', () => {
    expect(sniff(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))?.ext).toBe('jpg');
    expect(sniff(Buffer.from('ID3\x04\0\0\0\0\0\0\0\0', 'latin1'))?.ext).toBe('mp3');
    expect(sniff(Buffer.from('\0\0\0\x20ftypisom\0\0', 'latin1'))?.ext).toBe('mp4');
    expect(sniff(Buffer.from('<html><script>alert(1)</script>'))).toBeUndefined();
    expect(sniff(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeUndefined();
  });
  it('refuses keys that leave the storage folder', () => {
    for (const k of ['../../etc/passwd', 'a/b.jpg', '..%2f.jpg', '', 'abcdefgh.', 'ABCDEFGH.jpg']) expect(isKey(k)).toBe(false);
    expect(isKey('0b2f1f6e-1c7f-4d57-9f0d-2b6a5f1f9c11.jpg')).toBe(true);
  });
});

describe('languages', () => {
  it('has every phrase in every language', () => { for (const l of LOCALES) for (const [k, v] of Object.entries(dict(l))) expect(v, `${l}: ${k}`).toBeTruthy(); });
  it('moves addresses between languages', () => {
    expect([href('en', '/music'), href('bn', '/music'), href('zh', '/')]).toEqual(['/music', '/bn/music', '/zh']);
    expect([stripLocale('/bn/music'), stripLocale('/zh'), stripLocale('/bnx')]).toEqual(['/music', '/', '/bnx']);
  });
  it('writes lengths', () => { expect([clock(74.1), clock(0), clock(3605)]).toEqual(['1:14', '0:00', '60:05']); });
});

describe('lyrics', () => {
  const original = parseLyrics('[0:01.5] one\n[0:04] two\n\n[1:02.25] three');
  it('reads times and verses', () => { expect(original).toEqual([{ at: 1.5, text: 'one', gap: false }, { at: 4, text: 'two', gap: false }, { at: 62.25, text: 'three', gap: true }]); });
  it('follows the song', () => { expect([0, 2, 5, 70].map((s) => currentLine(original, s))).toEqual([-1, 0, 1, 2]); });
  it('lends its times to a translation of the same length only', () => {
    expect(withTimes(parseLyrics('a\nb\n\nc'), original).map((l) => l.at)).toEqual([1.5, 4, 62.25]);
    expect(withTimes(parseLyrics('a\nb'), original).map((l) => l.at)).toEqual([null, null]);
  });
});

describe('dashboard forms', () => {
  const song = (o: object) => check(fieldsOf(COLLECTIONS.songs), { ...blank(fieldsOf(COLLECTIONS.songs)), title: 'Test', ...o });
  const errors = (r: ReturnType<typeof song>) => (r.ok ? [] : Object.keys(r.errors));
  it('starts from a form that needs only a title', () => { expect(song({}).ok).toBe(true); expect(errors(song({ title: ' ' }))).toEqual(['title']); });
  it('gives every page a blank form that can be saved', () => { for (const d of Object.values(DOCS)) expect(check(fieldsOf(d), blank(fieldsOf(d)))).toMatchObject({ ok: true }); });
  it('refuses unsafe or wrong values', () => {
    expect(errors(song({ links: [{ platform: 'spotify', url: 'javascript:alert(1)' }] }))).toEqual(['links.0.url']);
    expect(errors(song({ links: [{ platform: 'nope', url: 'https://a.com' }] }))).toEqual(['links.0.platform']);
    expect(errors(song({ slug: 'No Spaces' }))).toEqual(['slug']);
    expect(errors(song({ releaseDate: '2026-02-31' }))).toEqual(['releaseDate']);
    expect(errors(song({ credits: [{ role: { en: '', bn: '', zh: '' }, name: 'x' }] }))).toEqual(['credits.0.role.en']);
  });
  it('drops fields it does not know', () => { const r = song({ id: 99, position: -5 }); expect(r.ok && ('id' in r.data || 'position' in r.data)).toBe(false); });
  it('takes any kind of YouTube address', () => {
    const f = fieldsOf(COLLECTIONS.videos), id = (v: string) => { const r = check(f, { ...blank(f), title: 'x', youtubeId: v }); return r.ok ? r.data.youtubeId : null; };
    for (const v of ['mF0qvRLgDRk', 'https://www.youtube.com/watch?v=mF0qvRLgDRk&t=3', 'https://youtu.be/mF0qvRLgDRk?si=x', 'https://youtube.com/shorts/mF0qvRLgDRk']) expect(id(v)).toBe('mF0qvRLgDRk');
    expect(id('https://evil.com/watch?v=mF0qvRLgDRk')).toBeNull();
  });
  it('checks analytics values', () => { const f = fieldsOf(DOCS.site); expect(check(f, { ...blank(f), gaId: "G-1');alert(1)" }).ok).toBe(false); expect(check(f, { ...blank(f), gaId: 'G-ABC123' }).ok).toBe(true); });
  it('finds files inside lists', () => { const seen: string[] = []; eachMedia(fieldsOf(COLLECTIONS.videos), { posterId: 1, scenes: [{ imageId: 2 }, { panelId: 3 }] }, (id, _f, p) => seen.push(`${p}=${id}`)); expect(seen).toEqual(['posterId=1', 'scenes.0.imageId=2', 'scenes.1.panelId=3']); });
  it('makes addresses from titles', () => { expect([slugify('XIE XIE!'), slugify('Café à la Carte'), slugify('谢谢')]).toEqual(['xie-xie', 'cafe-a-la-carte', '']); });
});
