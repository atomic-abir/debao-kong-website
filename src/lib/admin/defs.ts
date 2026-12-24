import { PLATFORMS } from '../i18n';
import type { MediaKind } from '../types';

/* One description of every editable thing. The forms, the validation and the "where is this file used" check are all built from it. */
type Base = { name: string; label: string; help?: string; required?: boolean };
export type Field = Base & (
  | { type: 'text' | 'area'; max?: number; pattern?: [string, string] }
  | { type: 'slug' | 'url' | 'email' | 'date' | 'bool' | 'youtube' }
  | { type: 'int' | 'num'; min?: number; max?: number }
  | { type: 'select'; options: [string, string][] }
  | { type: 'loc'; long?: boolean; max?: number }
  | { type: 'media'; kind: MediaKind }
  | { type: 'rel'; to: Collection }
  | { type: 'group'; of: Field[] }
  | { type: 'list'; of: Field[]; item: string; max?: number }
);
export type Section = { title: string; note?: string; fields: Field[] };
export type Collection = 'songs' | 'albums' | 'videos' | 'gallery';
export type DocKey = 'home' | 'about' | 'kungfu' | 'site' | 'legal';
export type Def = { title: string; one: string; intro?: string; sections: Section[] };

const published: Field = { name: 'published', label: 'Show on the website', type: 'bool' };
const title: Field = { name: 'title', label: 'Title', type: 'text', required: true, max: 160 };
const altTitle: Field = { name: 'altTitle', label: 'Chinese title', type: 'text', max: 80, help: 'Shown in gold next to the title.' };
const slug: Field = { name: 'slug', label: 'Page address', type: 'slug', help: 'Small letters, numbers and hyphens. Leave empty to make it from the title. Changing it later breaks links people already shared.' };
const releaseDate: Field = { name: 'releaseDate', label: 'Release date', type: 'date', help: 'Leave empty if unknown. Nothing is shown then.' };
const credits: Field = { name: 'credits', label: 'Credits', type: 'list', item: 'credit', max: 60, of: [{ name: 'role', label: 'Role', type: 'loc', required: true, max: 80 }, { name: 'name', label: 'Name', type: 'text', required: true, max: 160 }] };
const PLATFORM_OPTIONS = Object.entries(PLATFORMS);
const links = (name: string, label: string, help: string): Field => ({ name, label, help, type: 'list', item: 'link', max: 20, of: [{ name: 'platform', label: 'Service', type: 'select', options: PLATFORM_OPTIONS }, { name: 'url', label: 'Official address', type: 'url', required: true }] });
const image = (name: string, label: string, help?: string): Field => ({ name, label, type: 'media', kind: 'image', ...(help ? { help } : {}) });
const LANGS: [string, string][] = [['zh-CN', 'Chinese (simplified)'], ['zh-TW', 'Chinese (traditional)'], ['en', 'English'], ['bn', 'Bangla'], ['hi', 'Hindi'], ['ja', 'Japanese'], ['ko', 'Korean'], ['es', 'Spanish'], ['pt', 'Portuguese'], ['tr', 'Turkish'], ['ms', 'Malay'], ['nl', 'Dutch']];

export const COLLECTIONS: Record<Collection, Def> = {
  songs: {
    title: 'Songs', one: 'song',
    sections: [
      { title: 'Song', fields: [published, title, altTitle, slug, { name: 'description', label: 'Short description', type: 'loc', long: true, max: 600 }, { name: 'audioId', label: 'Song file', type: 'media', kind: 'audio' }, image('coverId', 'Cover', 'Square, 3000 × 3000 px is best. Without one, the album cover is used.'), releaseDate] },
      { title: 'Connections', fields: [{ name: 'albumId', label: 'Album', type: 'rel', to: 'albums' }, { name: 'trackNo', label: 'Track number', type: 'int', min: 1, max: 999 }, { name: 'videoId', label: 'Music video', type: 'rel', to: 'videos' }, links('links', 'Listen elsewhere', 'Only official pages. A service without an address is not shown.')] },
      { title: 'Lyrics', note: 'One line per row, an empty row between verses. To light up the line being sung, start each original line with its time, for example [0:12.5]. A translation with the same number of lines follows along by itself.', fields: [{ name: 'lyrics', label: 'Lyrics', type: 'group', of: [{ name: 'originalLang', label: 'Language of the song', type: 'select', options: LANGS }, ...([['original', 'Original'], ['romanized', 'Romanized (pinyin)'], ['en', 'English'], ['bn', 'Bangla'], ['zh', 'Chinese (simplified)']] as const).map(([name, label]): Field => ({ name, label, type: 'area', max: 20000 }))] }] },
      { title: 'Credits', fields: [credits] },
    ],
  },
  albums: {
    title: 'Albums', one: 'album', intro: 'Albums, EPs and collections. Choose the album inside each song to add songs.',
    sections: [{ title: 'Album', fields: [published, { name: 'kind', label: 'Type', type: 'select', options: [['album', 'Album'], ['ep', 'EP'], ['collection', 'Collection']] }, title, altTitle, slug, { name: 'description', label: 'Short description', type: 'loc', long: true, max: 600 }, image('coverId', 'Cover', 'Square, 3000 × 3000 px is best.'), releaseDate, links('links', 'Listen elsewhere', 'Only official pages.')] }],
  },
  videos: {
    title: 'Videos', one: 'video',
    sections: [
      { title: 'Video', fields: [published, { name: 'kind', label: 'Type', type: 'select', options: [['music', 'Official music video'], ['behind', 'Behind the scenes'], ['live', 'Live performance'], ['interview', 'Interview']] }, title, altTitle, slug, { name: 'description', label: 'Description', type: 'loc', long: true, max: 1000 },
        { name: 'youtubeId', label: 'YouTube address', type: 'youtube', help: 'Paste the link to the video.' }, { name: 'fileId', label: 'Video file on this site', type: 'media', kind: 'video', help: 'Used on the Chinese pages, because YouTube does not open in mainland China, and when there is no YouTube address.' },
        image('posterId', 'Picture before the video plays', 'Wide, 16:9.'), image('coverId', 'Large picture on the Videos page', 'Wide. Without one, the picture above is used.'), { name: 'duration', label: 'Length in seconds', type: 'int', min: 1, max: 36000, help: 'Leave empty to take it from the file.' }, releaseDate] },
      { title: 'Places in the video', note: 'Shown on the video page, and on the home page for the main video.', fields: [{ name: 'scenes', label: 'Places', type: 'list', item: 'place', max: 40, of: [{ name: 'place', label: 'Place', type: 'loc', required: true, max: 60 }, { name: 'word', label: '“Thank you” in its language', type: 'text', required: true, max: 60 }, { name: 'lang', label: 'Language code', type: 'text', required: true, max: 12, pattern: ['^[a-z]{2,3}(-[A-Za-z]{2,4})?$', 'Use a code such as ja, es or zh-CN.'] }, { name: 'at', label: 'Starts at (seconds)', type: 'num', min: 0, max: 36000 }, image('imageId', 'Picture on the video page'), image('panelId', 'Wide picture on the home page'), { name: 'focusX', label: 'Where the person stands, from left (0 to 100)', type: 'int', min: 0, max: 100 }] }] },
      { title: 'Credits', fields: [credits] },
    ],
  },
  gallery: {
    title: 'Gallery', one: 'photo', intro: 'The order here is the order on the Gallery page.',
    sections: [{ title: 'Photo', fields: [published, { ...image('imageId', 'Photo'), required: true }, { name: 'category', label: 'Group', type: 'select', options: [['portrait', 'Portraits'], ['studio', 'Studio'], ['place', 'Places'], ['card', 'The red card'], ['backstage', 'Backstage'], ['football', 'Football']] }, { name: 'caption', label: 'Caption', type: 'loc', max: 160 }] }],
  },
};

const gallery = (name: string, label: string, max: number): Field => ({ name, label, type: 'list', item: 'photo', max, of: [{ ...image('imageId', 'Photo'), required: true }, { name: 'caption', label: 'Caption', type: 'loc', max: 160 }] });
export const DOCS: Record<DocKey, Def> = {
  home: {
    title: 'Home page', one: 'page',
    sections: [
      { title: 'Opening', fields: [image('heroImageId', 'Large picture of the artist', 'A cut-out on a transparent background, 3000 px or more in height. The name stands behind the shoulders, never over the face.'), { name: 'songId', label: 'Main song', type: 'rel', to: 'songs', help: 'Empty means the first song in the list.' }, { name: 'videoId', label: 'Main video', type: 'rel', to: 'videos' }] },
      { title: 'Languages', note: 'The words beside the places. The places themselves belong to the main video.', fields: [{ name: 'storyTitle1', label: 'Heading, first line', type: 'loc', max: 60 }, { name: 'storyTitle2', label: 'Heading, second line', type: 'loc', max: 60 }, { name: 'storyText', label: 'Text', type: 'loc', long: true, max: 500 }] },
      { title: 'Meet Debao Kong', fields: [image('aboutImageId', 'Picture'), { name: 'aboutText', label: 'Text', type: 'loc', long: true, max: 600 }, { name: 'aboutNote', label: 'Small line below', type: 'loc', max: 200 }] },
      { title: 'Other', fields: [image('kfsImageId', 'Kung Fu Soccer picture'), gallery('gallery', 'Photos on the home page', 5)] },
    ],
  },
  about: {
    title: 'About page', one: 'page',
    sections: [
      { title: 'Biography', fields: [image('heroImageId', 'Large picture'), { name: 'intro', label: 'First sentence, shown large', type: 'loc', long: true, max: 400 }, { name: 'body', label: 'Biography', type: 'loc', long: true, max: 8000, help: 'An empty row starts a new paragraph.' }] },
      { title: 'Chapters', fields: [{ name: 'chapters', label: 'Chapters', type: 'list', item: 'chapter', max: 12, of: [{ name: 'title', label: 'Heading', type: 'loc', required: true, max: 80 }, { name: 'text', label: 'Text', type: 'loc', long: true, max: 1500 }, image('imageId', 'Picture'), image('image2Id', 'Second picture', 'With two pictures the chapter uses the wide layout.'), { name: 'link', label: 'Link', type: 'select', options: [['', 'None'], ['song', 'The main song'], ['video', 'The main video']] }] }] },
      { title: 'Closing', fields: [image('closingImageId', 'Closing picture', 'The tagline from Site settings stands on it.')] },
    ],
  },
  kungfu: {
    title: 'Kung Fu Soccer page', one: 'page',
    sections: [
      { title: 'Introduction', fields: [image('imageId', 'Large picture'), { name: 'heading', label: 'Heading', type: 'loc', max: 80 }, { name: 'text', label: 'Text', type: 'loc', long: true, max: 800, help: 'Also shown on the home page.' }, { name: 'body', label: 'More text', type: 'loc', long: true, max: 8000 }] },
      { title: 'Rules', note: 'This part of the page appears once there is a rule.', fields: [image('rulesImageId', 'Picture beside the rules'), { name: 'rules', label: 'Rules', type: 'list', item: 'rule', max: 60, of: [{ name: 'text', label: 'Rule', type: 'loc', long: true, required: true, max: 600 }] }] },
      { title: 'Photos', fields: [gallery('photos', 'Photos', 60)] },
    ],
  },
  site: {
    title: 'Site settings', one: 'page',
    sections: [
      { title: 'Words', fields: [{ name: 'tagline1', label: 'Tagline, first part', type: 'loc', max: 80 }, { name: 'tagline2', label: 'Tagline, second part', type: 'loc', max: 80 }, { name: 'description', label: 'Description for search engines', type: 'loc', long: true, max: 200 }, image('ogImageId', 'Picture when the site is shared', '1200 × 630 px. Without one, the standard picture is used.')] },
      { title: 'Contact', note: 'An empty address is not shown on the site.', fields: [{ name: 'emailGeneral', label: 'General email', type: 'email' }, { name: 'emailBooking', label: 'Booking email', type: 'email' }, { name: 'emailPress', label: 'Press email', type: 'email' }] },
      { title: 'Social accounts', fields: [links('socials', 'Accounts', 'Only official accounts.')] },
      { title: 'Visitor statistics', note: 'Optional. Leave both empty to collect nothing.', fields: [{ name: 'plausibleDomain', label: 'Plausible domain', type: 'text', max: 100, pattern: ['^([a-z0-9-]+\\.)+[a-z]{2,}$', 'Write only the domain, for example debaokong.com.'] }, { name: 'gaId', label: 'Google Analytics ID', type: 'text', max: 20, pattern: ['^G-[A-Z0-9]{4,}$', 'It starts with G-.'] }] },
    ],
  },
  legal: {
    title: 'Legal pages', one: 'page',
    sections: [{ title: 'Texts', note: 'These are drafts until someone who knows the law where you work has read them. Start a heading with “## ”.', fields: [{ name: 'updated', label: 'Last changed', type: 'date' }, { name: 'privacy', label: 'Privacy policy', type: 'loc', long: true, max: 30000 }, { name: 'terms', label: 'Terms of use', type: 'loc', long: true, max: 30000 }] }],
  },
};

export const isCollection = (v: string): v is Collection => Object.hasOwn(COLLECTIONS, v);
export const isDocKey = (v: string): v is DocKey => Object.hasOwn(DOCS, v);
export const fieldsOf = (d: Def) => d.sections.flatMap((s) => s.fields);

export type Value = string | number | boolean | null | Value[] | { [k: string]: Value };
export type Row = { [k: string]: Value };

export function blank(fields: Field[]): Row {
  return Object.fromEntries(fields.map((f): [string, Value] => {
    switch (f.type) {
      case 'bool': return [f.name, false];
      case 'loc': return [f.name, { en: '', bn: '', zh: '' }];
      case 'list': return [f.name, []];
      case 'group': return [f.name, blank(f.of)];
      case 'select': return [f.name, f.options[0]![0]];
      case 'int': case 'num': return [f.name, f.name === 'focusX' ? 50 : f.name === 'at' ? 0 : null];
      case 'date': case 'media': case 'rel': return [f.name, null];
      default: return [f.name, ''];
    }
  }));
}

/** Visits every media field that holds a file. */
export function eachMedia(fields: Field[], row: Row, visit: (id: number, f: Extract<Field, { type: 'media' }>, path: string) => void, path = '') {
  for (const f of fields) {
    const v = row[f.name], p = path + f.name;
    if (f.type === 'media' && typeof v === 'number') visit(v, f, p);
    else if (f.type === 'group' && v) eachMedia(f.of, v as Row, visit, `${p}.`);
    else if (f.type === 'list' && Array.isArray(v)) v.forEach((x, i) => eachMedia(f.of, x as Row, visit, `${p}.${i}.`));
  }
}
