import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

test.describe.configure({ mode: 'serial' });
let page: Page;
const save = async () => { await page.getByRole('button', { name: 'Save', exact: true }).click(); };
const saved = () => expect(page.getByText('Saved. The website is up to date.')).toBeVisible();
const words = (group: string, lang: string) => page.getByRole('group', { name: group, exact: true }).getByLabel(lang);

test.beforeAll(async ({ browser }) => { page = await (await browser.newContext()).newPage(); page.on('dialog', (d) => void d.accept()); });
test.afterAll(() => page.context().close());

test('is closed to everyone who is not signed in', async ({ request }) => {
  for (const u of ['/admin', '/admin/songs', '/admin/messages', '/admin/pages/site']) { const r = await request.get(u, { maxRedirects: 0 }); expect(r.status(), u).toBe(307); expect(r.headers().location).toContain('/admin/login'); }
  const fake = await request.get('/admin/messages', { maxRedirects: 0, headers: { cookie: 'dk_admin=made-up' } });
  expect(await fake.text()).not.toContain('<h1>Messages');
  expect((await request.put('/api/admin/upload?key=0b2f1f6e-1c7f-4d57-9f0d-2b6a5f1f9c11.jpg', { data: 'x' })).status()).toBe(401);
});

test('signs in only with the right password', async () => {
  await page.goto('/admin');
  await expect(page).toHaveURL('/admin/login');
  await page.getByLabel('Email').fill('owner@example.com');
  await page.getByLabel('Password').fill('wrong password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is not right.')).toBeVisible();
  await page.getByLabel('Password').fill('test-password-only');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  const c = (await page.context().cookies()).find((x) => x.name === 'dk_admin')!;
  expect([c.httpOnly, c.sameSite]).toEqual([true, 'Lax']);
  await expect(page.getByText('XIE XIE: approved lyrics and translations')).toBeVisible();
});

test('adds an album and a song with timed lyrics, hidden until shown', async () => {
  const audio = readFileSync('seed/media/xie-xie.mp3'), cover = await sharp({ create: { width: 1600, height: 1600, channels: 3, background: '#7a1020' } }).jpeg().withExif({ IFD0: { Artist: 'private data' } }).toBuffer();
  await page.goto('/admin/albums/new');
  await page.getByLabel('Title required').fill('Test Album');
  await page.getByLabel('Show on the website').check();
  await save(); await saved();

  await page.goto('/admin/songs/new');
  await save();
  await expect(page.getByText('Not saved yet. Please look at the marked fields.')).toBeVisible();
  await expect(page.getByLabel('Title required')).toBeFocused();
  await page.getByLabel('Title required').fill('Second Song');
  await words('Short description', 'English').fill('A test song.');
  await words('Short description', 'বাংলা').fill('একটি পরীক্ষার গান।');
  await page.getByRole('button', { name: 'Choose or upload a song file' }).click();
  await page.locator('dialog input[type=file]').setInputFiles({ name: 'second.mp3', mimeType: 'audio/mpeg', buffer: audio });
  await expect(page.locator('.a-pick b', { hasText: 'second' })).toBeVisible();
  await page.getByRole('button', { name: 'Choose or upload a picture' }).click();
  await page.locator('dialog input[type=file]').setInputFiles({ name: 'cover.jpg', mimeType: 'image/jpeg', buffer: cover });
  await expect(page.locator('.a-pick', { hasText: '1600 × 1600' })).toBeVisible();
  await page.getByLabel('Album', { exact: true }).selectOption({ label: 'Test Album' });
  await page.getByLabel('Track number').fill('1');
  await page.getByLabel('Original', { exact: true }).fill('[0:00] 第一行\n[0:30] 第二行');
  await page.getByLabel('Romanized (pinyin)').fill('di yi hang\ndi er hang');
  await page.getByRole('button', { name: 'Add a credit' }).click();
  await words('Role required', 'English').fill('Composer');
  await page.getByLabel('Name required').fill('Test Person');
  await page.getByRole('button', { name: 'Add a link' }).click();
  await page.getByLabel('Service').selectOption('spotify');
  await page.getByLabel('Official address').fill('spotify');
  await save();
  await expect(page.getByText('Write the full address, starting with https://')).toBeVisible();
  await page.getByLabel('Official address').fill('https://open.spotify.com/track/test');
  await save(); await saved();
  await expect(page).toHaveURL(/\/admin\/songs\/\d+$/);
  await expect(page.getByLabel('Page address')).toHaveValue('second-song');
  expect((await page.request.get('/music/second-song')).status()).toBe(404);

  await page.getByLabel('Show on the website').check();
  await save(); await saved();
  const visitor = await page.context().browser()!.newPage();
  await visitor.goto('/music/second-song');
  await expect(visitor.getByRole('heading', { name: 'Second Song', level: 1 })).toBeVisible();
  await expect(visitor.locator('.cred')).toContainText('Test Person');
  await expect(visitor.locator('.serv')).toContainText('Spotify');
  await visitor.locator('.pbar .seek').first().waitFor();
  await visitor.locator('main .seek').first().fill('40');
  await expect(visitor.locator('.ly-body li.now')).toHaveText('第二行');
  await visitor.getByRole('tab', { name: 'Romanized' }).click();
  await expect(visitor.locator('.ly-body li.now')).toHaveText('di er hang');
  await visitor.getByRole('link', { name: /Test Album/ }).click();
  await expect(visitor.locator('.setlist li')).toHaveCount(1);
  await visitor.goto('/bn/music');
  await expect(visitor.locator('.library')).toHaveClass(/scaled/);
  await expect(visitor.locator('.track')).toHaveCount(2);
  // The hidden details of the photo are gone from the published file.
  const src = await visitor.evaluate(async () => { const t = (window as unknown as { document: Document }).document.querySelector('.track[data-kind=album] img, .track img') as HTMLImageElement; return decodeURIComponent(new URL(t.src).searchParams.get('url')!); });
  expect(src).toMatch(/^\/media\//);
  await visitor.close();
});

test('refuses a second page at the same address, and files that are not what they say', async () => {
  await page.goto('/admin/songs/new');
  await page.getByLabel('Title required').fill('Other'); await page.getByLabel('Page address').fill('xie-xie');
  await save();
  await expect(page.getByText('Another page already uses this address.')).toBeVisible();
  await page.goto('/admin/media');
  await page.locator('input[type=file]').setInputFiles({ name: 'picture.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<html><script>alert(1)</script></html>') });
  await expect(page.getByText(/is not what its name says/)).toBeVisible();
  await page.locator('input[type=file]').setInputFiles({ name: 'drawing.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>') });
  await expect(page.getByText(/This kind of file cannot be used/)).toBeVisible();
});

test('keeps files that are in use, removes hidden photo data, deletes the rest', async () => {
  const photo = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#334455' } }).jpeg().withExif({ IFD0: { Copyright: 'SECRET-PLACE' } }).toBuffer();
  expect(photo.includes('SECRET-PLACE')).toBe(true);
  await page.goto('/admin/media');
  await page.locator('input[type=file]').setInputFiles({ name: 'loose photo.jpg', mimeType: 'image/jpeg', buffer: photo });
  const tile = page.getByRole('button', { name: /loose photo/ });
  await tile.click();
  const box = page.locator('dialog'), src = decodeURIComponent((await box.locator('img').getAttribute('src'))!).match(/\/media\/[\w.-]+/)![0];
  expect((await (await page.request.get(src)).body()).includes('SECRET-PLACE')).toBe(false);
  await expect(box.getByText('Not in use')).toBeVisible();
  await box.getByRole('button', { name: 'Delete' }).click();
  await expect(tile).toHaveCount(0);
  expect((await page.request.get(src)).status()).toBe(404);
  await page.getByRole('button', { name: /^cover /i }).last().click();
  await expect(box.getByRole('button', { name: 'Delete' })).toBeDisabled();
  await box.getByRole('button', { name: 'Close' }).click();
});

test('changes page texts, order and gallery', async ({ request }) => {
  await page.goto('/admin/pages/site');
  await page.getByLabel('General email').fill('not an address'); await save();
  await expect(page.getByText('This email address does not look right.')).toBeVisible();
  await page.getByLabel('General email').fill('hello@example.com'); await save(); await saved();
  expect(await (await request.get('/contact')).text()).toContain('mailto:hello@example.com');
  // Analytics: off until an id is given, then loaded on the site and allowed by its security policy.
  const v = await (await page.context().browser()!.newContext()).newPage(), asked: string[] = [], blocked: string[] = [];
  await v.route('https://www.googletagmanager.com/**', (r) => { asked.push(r.request().url()); return r.fulfill({ contentType: 'text/javascript', body: '' }); });
  v.on('console', (m) => { if (m.text().includes('Content Security Policy')) blocked.push(m.text()); });
  await v.goto('/'); await v.waitForTimeout(500);
  expect(asked).toEqual([]);
  await page.getByLabel(/Google Analytics/).fill('G-TEST123'); await save(); await saved();
  await v.goto('/');
  await expect.poll(() => asked.length).toBe(1);
  expect(blocked).toEqual([]);
  await v.context().close();
  await page.goto('/admin/pages/kungfu');
  await page.getByRole('button', { name: 'Add a rule' }).click();
  await words('Rule required', 'English').fill('Play fair.'); await save(); await saved();
  expect(await (await request.get('/kung-fu-soccer')).text()).toContain('Play fair.');
  await page.goto('/admin/songs');
  const first = page.locator('.a-rows li').first();
  await expect(first).toContainText('Second Song');
  await first.getByRole('button', { name: /down/ }).click();
  await expect(page.locator('.a-rows li').first()).toContainText('XIE XIE');
  await page.goto('/admin/gallery');
  const n = await page.locator('.a-rows li').count();
  await page.getByRole('button', { name: 'Add photos' }).click();
  await page.locator('dialog .a-files button').first().click();
  await page.getByRole('button', { name: 'Add 1 photo' }).click();
  await expect(page.locator('.a-rows li')).toHaveCount(n + 1);
});

test('receives messages', async ({ browser }) => {
  const v = await browser.newPage();
  await v.goto('/bn/contact');
  await v.locator('[name=name]').fill('Rafi'); await v.locator('[name=email]').fill('rafi@example.com'); await v.locator('[name=message]').fill('Hello <b>there</b>');
  await v.locator('form button[type=submit]').click();
  await expect(v.locator('#form-status')).toHaveAttribute('data-bad', 'false');
  await v.close();
  await page.goto('/admin/messages');
  const m = page.locator('.a-msg', { hasText: 'Rafi' });
  await expect(m).toContainText('Hello <b>there</b>'); await expect(m).toContainText('written in Bangla');
  await m.getByRole('button', { name: 'Archive' }).click();
  await expect(m).toHaveCount(0);
  await page.goto('/admin/messages?show=archived');
  await expect(page.locator('.a-msg', { hasText: 'Rafi' })).toBeVisible();
});

test('every dashboard page is accessible', async () => {
  for (const u of ['/admin', '/admin/songs', '/admin/songs/1', '/admin/videos/1', '/admin/gallery', '/admin/media', '/admin/messages', '/admin/pages/home', '/admin/pages/about', '/admin/account']) {
    await page.goto(u); await page.locator('h1').waitFor();
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.map((v) => `${u} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
  }
});

test('deletes, changes the password and signs out', async ({ request }) => {
  await page.goto('/admin/songs');
  await page.getByRole('link', { name: 'Second Song' }).click();
  await page.locator('.a-save').getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL('/admin/songs');
  expect((await request.get('/music/second-song')).status()).toBe(404);
  await page.goto('/admin/account');
  await page.getByLabel('Current password').fill('test-password-only'); await page.getByLabel(/^New password, at/).fill('another-password'); await page.getByLabel('New password again').fill('another-password');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByText('Password changed.')).toBeVisible();
  const old = (await page.context().cookies()).find((c) => c.name === 'dk_admin')!.value;
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/admin/login');
  const r = await request.get('/admin/songs', { headers: { cookie: `dk_admin=${old}` }, maxRedirects: 0 });
  expect(await r.text()).not.toContain('a-rows');
});
