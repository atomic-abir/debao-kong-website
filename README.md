# Debao Kong, official website

Music site in English, Bangla and Simplified Chinese, with a player that keeps playing from page to page and a private dashboard for all content.

Built with Next.js, TypeScript and PostgreSQL. Files can live in Vercel Blob or any S3-compatible storage.

## Try it on your computer

You need Node.js 22 or newer. No database or storage account is needed: both are kept in this folder (`data` and `storage`).

1. Copy `.env.example` to `.env` and write your email after `ADMIN_EMAIL=`.
2. Install, prepare and build:

```bash
npm install
```

```bash
npm run setup
```

```bash
npm run build
```

```bash
npm start
```

`npm run setup` prints the dashboard password once. Keep it.

- Website: http://localhost:3000
- Dashboard: http://localhost:3000/admin

Forgot the password? Stop the site and run `npm run setup -- --reset-password`.

## The dashboard

| Page | What it is for |
| --- | --- |
| Overview | New messages, and a list of what is still missing |
| Songs, Albums, Videos, Gallery | Add, edit, reorder, show or hide |
| Files | Pictures, songs and videos, their descriptions, and the point that stays in view when a picture is cropped |
| Home, About, Kung Fu Soccer, Legal | The words and pictures of each page |
| Site settings | Social links, contact emails, share picture, analytics |

- Something hidden, or a field left empty, is not shown to visitors at all.
- Every text has three boxes: English, Bangla, Chinese. An empty box shows the English text.
- **Timed lyrics:** start each line with its time, for example `[0:12] first line`. The line lights up as the song plays. Translations with the same number of lines use the same times.
- **YouTube:** paste the normal address of the video.
- Files: JPG, PNG, WebP up to 30 MB; MP3, M4A up to 60 MB; MP4, WebM up to 500 MB. Location and other hidden data is removed from photos.
- A file that is in use cannot be deleted.

## Put it online

The site needs three things: a place to run Next.js, a PostgreSQL database, and file storage: Vercel Blob or any S3-compatible service. Vercel with Supabase is one pair that provides all three.

1. **Database.** Create it and copy its connection address. On Supabase use the "Transaction pooler" address and add `?sslmode=require` at its end.
2. **Storage.** On Vercel, create a private Blob store and connect it to the project: its settings appear by themselves, and step 3 is not needed. Elsewhere, create a private S3 bucket and an access key with read and write rights.
3. **Allow uploads from your site.** In the bucket's CORS settings allow the method `PUT` and the header `content-type` from your site's address. Some services allow this already.
4. **Settings.** Give the hosting service every value from `.env.example` that applies. `SITE_URL` is your real address, such as `https://example.com`.
5. **First run.** On Vercel nothing more is needed: every deployment first runs `npm run setup`, which creates the tables, uploads the supplied files and creates your login, and later leaves your content as it is. Elsewhere, put the same values in `.env` on your computer and run `npm run setup` once.
6. Deploy, open `/admin`, sign in, and change the password on the Account page. Then remove `ADMIN_PASSWORD` from the settings.

Notes

- On your own server, put the site behind a proxy with HTTPS that sets `X-Forwarded-For` and `X-Forwarded-Proto`. Limits on login attempts and messages depend on the first.
- Songs and videos are sent through the site, so their traffic counts at your hosting service. Check your plan's limits before a big release.
- Your storage plan may have a lower size limit per file than the dashboard.
- Contact messages are always kept in the dashboard. To also get them by email, add a resend.com key (`RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO`).
- YouTube cannot be reached in mainland China, so Chinese pages play the site's own copy of the film.
- After changing the tables in `src/lib/db/schema.ts`, run `npm run db:generate`, then `npm run setup`.

## For developers

| Command | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run typecheck`, `npm run lint` | Checks |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests, after `npm run build`. The first time also run `npx playwright install chromium`. They use their own database in `.test`. |

| Folder | Holds |
| --- | --- |
| `src/app/(site)` | Public pages |
| `src/app/(admin)` | Dashboard |
| `src/lib/admin/defs.ts` | Every form of the dashboard, in one place |
| `src/lib/i18n.ts` | Fixed words in three languages |
| `src/lib/player.ts` | The music player |
| `src/styles/design.css` | The approved design |
| `seed` | The supplied pictures, song and film, loaded once by `npm run setup` |
