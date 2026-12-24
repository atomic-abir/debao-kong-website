import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const playing = (p: Page) => p.locator('.pbar [data-a=play]').first();
const seconds = async (p: Page) => { const [m, s] = (await p.locator('.pbar .cur').innerText()).split(':').map(Number); return m! * 60 + s!; };

test('the song plays on through pages and languages, and never starts by itself', async ({ page }) => {
  let songRequests = 0;
  page.on('request', (r) => { if (r.url().endsWith('.mp3')) songRequests++; });
  await page.goto('/');
  await page.waitForTimeout(600);
  expect(songRequests).toBe(0);
  await expect(playing(page)).toHaveAttribute('aria-label', 'Play');

  await page.locator('[data-a=listen]').click();
  await expect(playing(page)).toHaveAttribute('aria-label', 'Pause');
  await expect.poll(() => seconds(page)).toBeGreaterThan(0);
  const at = await seconds(page), nav = (n: string) => page.locator('.head .nav').getByRole('link', { name: n, exact: true }).click();
  await nav('Gallery'); await expect(page).toHaveURL('/gallery');
  await nav('About'); await expect(page).toHaveURL('/about');
  await page.locator('.head .langs a').nth(1).click();
  await expect(page).toHaveURL('/bn/about');
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
  await page.locator('.head .langs a').nth(2).click();
  await expect(page).toHaveURL('/zh/about');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(playing(page)).toHaveAttribute('aria-label', '暂停');
  await expect.poll(() => seconds(page)).toBeGreaterThan(at);

  await playing(page).click();
  const stopped = await seconds(page);
  await page.reload();
  await expect(playing(page)).toHaveAttribute('aria-label', '播放');
  expect(Math.abs((await seconds(page)) - stopped)).toBeLessThanOrEqual(1);
});

test('player: seek, repeat, full view, keyboard', async ({ page }) => {
  await page.goto('/music/xie-xie');
  await page.locator('.pbar .seek').fill('60');
  await expect(page.locator('.pbar .cur')).toHaveText('1:00');
  const repeat = page.locator('.pbar [data-a=repeat]');
  await repeat.click(); await expect(repeat).toHaveAttribute('data-mode', 'all');
  await repeat.click(); await expect(repeat).toHaveAttribute('data-mode', 'one');
  await page.locator('.pbar [data-a=expand]').click();
  const full = page.getByRole('dialog', { name: 'Music player' });
  await expect(full).toBeVisible();
  await expect(full.locator('.pf-queue li')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(full).toBeHidden();
  await expect(page.locator('.pbar [data-a=expand]')).toBeFocused();
  await page.locator('.pbar [data-a=min]').click();
  await expect(page.locator('html')).toHaveAttribute('data-player', 'min');
  await page.locator('.pmin').click();
  await expect(page.locator('html')).toHaveAttribute('data-player', 'bar');
  await page.locator('main [data-a=fav]').click();
  await page.reload();
  await expect(page.locator('main [data-a=fav]')).toHaveAttribute('aria-pressed', 'true');
});

test('YouTube loads only after a press, starts at the chosen place and pauses the song', async ({ page }) => {
  const asked: string[] = [];
  await page.route('https://www.youtube.com/**', (r) => { asked.push(r.request().url()); return r.fulfill({ contentType: 'text/javascript', body: `window.__yt=[];window.YT={Player:class{constructor(el,o){window.__yt.push(['new',o.videoId,o.host,o.playerVars.start]);setTimeout(()=>{o.events.onReady({target:this});o.events.onStateChange({data:1})},50)}playVideo(){window.__yt.push(['play'])}pauseVideo(){window.__yt.push(['pause'])}seekTo(s){window.__yt.push(['seek',s])}destroy(){}}};window.onYouTubeIframeAPIReady()` }); });
  await page.goto('/videos/xie-xie');
  await page.waitForTimeout(400);
  expect(asked).toEqual([]);
  await playing(page).click();
  await expect(playing(page)).toHaveAttribute('aria-label', 'Pause');
  await page.locator('.strip li button').first().click();
  await expect(playing(page)).toHaveAttribute('aria-label', 'Play');
  await expect.poll(() => page.evaluate(() => (window as unknown as { __yt: unknown[][] }).__yt?.[0])).toEqual(['new', 'mF0qvRLgDRk', 'https://www.youtube-nocookie.com', 18]);
  await page.locator('.strip li button').nth(1).click();
  await expect.poll(() => page.evaluate(() => JSON.stringify((window as unknown as { __yt: unknown[][] }).__yt))).toContain('["seek",24.6]');
  await playing(page).click();
  await expect.poll(() => page.evaluate(() => JSON.stringify((window as unknown as { __yt: unknown[][] }).__yt))).toContain('["pause"]');
});

test('when YouTube is out of reach the site’s own film takes over; Chinese pages use it from the start', async ({ page }) => {
  await page.route('https://www.youtube.com/**', (r) => r.abort());
  await page.goto('/videos/xie-xie');
  await page.locator('.vplay').click();
  await expect(page.locator('.video video')).toBeVisible();
  await page.goto('/zh/videos/xie-xie');
  await expect(page.locator('.video')).toHaveAttribute('data-film', 'file');
});

test('contact form: asks for what is missing, then sends', async ({ page }) => {
  await page.goto('/contact');
  await page.getByLabel('Full name').fill('Mina Rahman');
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(page.locator('#form-status')).not.toBeEmpty();
  await expect(page.getByLabel('Email address')).toBeFocused();
  await expect(page.getByLabel('Full name')).toHaveValue('Mina Rahman');
  await page.getByRole('radio', { name: 'Booking' }).check();
  await page.getByLabel('Email address').fill('mina@example.com');
  await page.getByLabel('Message').fill('We would like to invite Debao Kong.\n<script>alert(1)</script>');
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(page.locator('#form-status')).toHaveAttribute('data-bad', 'false');
  await expect(page.getByLabel('Message')).toHaveValue('');
});

test('gallery: filter and lightbox; menu on a phone', async ({ page }) => {
  await page.goto('/gallery');
  await expect(page.locator('.g-wall button')).toHaveCount(12);
  await page.locator('.gal-f button').nth(1).click();
  await expect(page.locator('.g-wall button')).toHaveCount(2);
  await page.locator('.g-wall button').first().click();
  const box = page.locator('dialog.lightbox');
  await expect(box).toBeVisible();
  const src = await box.locator('img').getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(box.locator('img')).not.toHaveAttribute('src', src!);
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.menu-btn').click();
  await expect(page.locator('#menu')).toBeVisible();
  await page.locator('#menu').getByRole('link', { name: 'Music', exact: true }).click();
  await expect(page).toHaveURL('/music');
  await expect(page.locator('#menu')).toBeHidden();
});

test('share sheet offers the page, with a code for WeChat', async ({ page }) => {
  await page.goto('/');
  await page.locator('.release [data-a=share]').click();
  const sheet = page.locator('dialog.sheet');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: 'WeChat' }).click();
  await expect(sheet.locator('.qr svg')).toBeVisible();
});

test('search engines get complete data in three languages', async ({ page, request }) => {
  await page.goto('/bn/music/xie-xie');
  const ld = await page.locator('script[type="application/ld+json"]').allInnerTexts().then((t) => t.map((x) => JSON.parse(x) as Record<string, unknown>));
  expect(ld.map((x) => x['@type'])).toEqual(expect.arrayContaining(['Person', 'WebSite', 'MusicRecording', 'BreadcrumbList']));
  expect(ld.find((x) => x['@type'] === 'MusicRecording')).toMatchObject({ name: 'XIE XIE', duration: 'PT1M14S' });
  expect(await page.locator('link[rel=alternate][hreflang]').count()).toBe(4);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/bn\/music\/xie-xie$/);
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect((await request.get(og!)).headers()['content-type']).toMatch(/^image\//);
  expect((await request.get('/share.jpg')).ok()).toBe(true);
  const map = await (await request.get('/sitemap.xml')).text();
  for (const u of ['/music/xie-xie', '/bn/videos/xie-xie', '/zh/about']) expect(map).toContain(u);
  expect((await request.get('/en/music', { maxRedirects: 0 })).status()).toBe(308);
  for (const u of ['/nothing', '/music/nothing', '/bn/videos/nothing', '/fr', '/media/nothing.jpg', '/media/..%2F..%2Fpackage.json']) expect((await request.get(u)).status(), u).toBe(404);
});

for (const path of ['/', '/music', '/music/xie-xie', '/videos', '/videos/xie-xie', '/about', '/gallery', '/kung-fu-soccer', '/contact', '/privacy', '/bn', '/zh/music/xie-xie', '/bn/contact', '/nothing']) {
  test(`accessible and free of errors: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.waitForTimeout(500);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}
