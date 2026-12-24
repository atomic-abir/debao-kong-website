export const LOCALES = ['en', 'bn', 'zh'] as const;
export type Locale = (typeof LOCALES)[number];

/** A text in the three languages of the site. English is the fallback. */
export type Loc = { en: string; bn: string; zh: string };

export type Credit = { role: Loc; name: string };
export type PlatformLink = { platform: string; url: string };
export type Lyrics = { originalLang: string; original: string; romanized: string; en: string; bn: string; zh: string };
export type Scene = { place: Loc; word: string; lang: string; at: number; imageId: number | null; panelId: number | null; focusX: number };

export type MediaKind = 'image' | 'audio' | 'video';

export type HomeDoc = {
  heroImageId: number | null; songId: number | null; videoId: number | null;
  storyTitle1: Loc; storyTitle2: Loc; storyText: Loc;
  aboutImageId: number | null; aboutText: Loc; aboutNote: Loc;
  kfsImageId: number | null; gallery: { imageId: number | null; caption: Loc }[];
};
export type AboutDoc = {
  heroImageId: number | null; intro: Loc; body: Loc;
  chapters: { title: Loc; text: Loc; imageId: number | null; image2Id: number | null; link: '' | 'song' | 'video' }[];
  closingImageId: number | null;
};
export type KungFuDoc = {
  imageId: number | null; heading: Loc; text: Loc; body: Loc; rulesImageId: number | null;
  rules: { text: Loc }[]; photos: { imageId: number | null; caption: Loc }[];
};
export type SiteDoc = {
  tagline1: Loc; tagline2: Loc; description: Loc; ogImageId: number | null; socials: PlatformLink[];
  emailGeneral: string; emailBooking: string; emailPress: string; plausibleDomain: string; gaId: string;
};
export type LegalDoc = { privacy: Loc; terms: Loc; updated: string | null };
export type Docs = { home: HomeDoc; about: AboutDoc; kungfu: KungFuDoc; site: SiteDoc; legal: LegalDoc };
