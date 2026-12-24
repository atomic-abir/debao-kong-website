import { boolean, date, index, integer, jsonb, pgTable, real, serial, text, timestamp } from 'drizzle-orm/pg-core';
import type { Credit, Loc, Lyrics, MediaKind, PlatformLink, Scene } from '../types';

/* Row level security is on for every table and no policy is given: only the site's own login, which owns the tables, can read them.
   Hosts such as Supabase also offer tables to the public over the web, and this closes that door. */
const stamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
};

export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  kind: text('kind').$type<MediaKind>().notNull(),
  name: text('name').notNull(),
  mime: text('mime').notNull(),
  size: integer('size').notNull(),
  width: integer('width'),
  height: integer('height'),
  duration: real('duration'),
  alt: jsonb('alt').$type<Loc>().notNull(),
  /** The point that stays in view when a picture is cropped, in percent. */
  focalX: integer('focal_x').notNull().default(50),
  focalY: integer('focal_y').notNull().default(35),
  /** False for pictures whose crops were composed by hand in the design. */
  focalSet: boolean('focal_set').notNull().default(true),
  createdAt: stamps.createdAt,
}).enableRLS();

export const albums = pgTable('albums', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  kind: text('kind').$type<'album' | 'ep' | 'collection'>().notNull(),
  title: text('title').notNull(),
  altTitle: text('alt_title').notNull().default(''),
  description: jsonb('description').$type<Loc>().notNull(),
  coverId: integer('cover_id').references(() => media.id, { onDelete: 'restrict' }),
  releaseDate: date('release_date'),
  links: jsonb('links').$type<PlatformLink[]>().notNull(),
  published: boolean('published').notNull().default(false),
  position: integer('position').notNull().default(0),
  ...stamps,
}).enableRLS();

export const videos = pgTable('videos', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  kind: text('kind').$type<'music' | 'behind' | 'live' | 'interview'>().notNull(),
  title: text('title').notNull(),
  altTitle: text('alt_title').notNull().default(''),
  description: jsonb('description').$type<Loc>().notNull(),
  posterId: integer('poster_id').references(() => media.id, { onDelete: 'restrict' }),
  coverId: integer('cover_id').references(() => media.id, { onDelete: 'restrict' }),
  youtubeId: text('youtube_id').notNull().default(''),
  fileId: integer('file_id').references(() => media.id, { onDelete: 'restrict' }),
  duration: integer('duration'),
  releaseDate: date('release_date'),
  credits: jsonb('credits').$type<Credit[]>().notNull(),
  scenes: jsonb('scenes').$type<Scene[]>().notNull(),
  published: boolean('published').notNull().default(false),
  position: integer('position').notNull().default(0),
  ...stamps,
}).enableRLS();

export const songs = pgTable('songs', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  altTitle: text('alt_title').notNull().default(''),
  description: jsonb('description').$type<Loc>().notNull(),
  coverId: integer('cover_id').references(() => media.id, { onDelete: 'restrict' }),
  audioId: integer('audio_id').references(() => media.id, { onDelete: 'restrict' }),
  albumId: integer('album_id').references(() => albums.id, { onDelete: 'set null' }),
  trackNo: integer('track_no'),
  videoId: integer('video_id').references(() => videos.id, { onDelete: 'set null' }),
  releaseDate: date('release_date'),
  credits: jsonb('credits').$type<Credit[]>().notNull(),
  links: jsonb('links').$type<PlatformLink[]>().notNull(),
  lyrics: jsonb('lyrics').$type<Lyrics>().notNull(),
  published: boolean('published').notNull().default(false),
  position: integer('position').notNull().default(0),
  ...stamps,
}, (t) => [index('songs_album_idx').on(t.albumId)]).enableRLS();

export const gallery = pgTable('gallery', {
  id: serial('id').primaryKey(),
  imageId: integer('image_id').references(() => media.id, { onDelete: 'restrict' }),
  category: text('category').notNull(),
  caption: jsonb('caption').$type<Loc>().notNull(),
  published: boolean('published').notNull().default(false),
  position: integer('position').notNull().default(0),
  ...stamps,
}).enableRLS();

/** Single-page content: home, about, kungfu, site, legal. */
export const docs = pgTable('docs', {
  key: text('key').primaryKey(),
  data: jsonb('data').notNull(),
  updatedAt: stamps.updatedAt,
}).enableRLS();

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  topic: text('topic').notNull(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  country: text('country').notNull().default(''),
  body: text('body').notNull(),
  locale: text('locale').notNull().default('en'),
  status: text('status').$type<'new' | 'read' | 'archived'>().notNull().default('new'),
  createdAt: stamps.createdAt,
}, (t) => [index('messages_status_idx').on(t.status, t.createdAt)]).enableRLS();

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: stamps.createdAt,
}).enableRLS();

export const sessions = pgTable('sessions', {
  /** SHA-256 of the cookie value, so a leaked table cannot be used to sign in. */
  id: text('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: stamps.createdAt,
}).enableRLS();

export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull(),
  resetAt: timestamp('reset_at', { withTimezone: true }).notNull(),
}).enableRLS();
