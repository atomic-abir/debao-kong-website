import { LOCALES, type Loc, type Locale } from './types';

export const LANG_TAG: Record<Locale, string> = { en: 'en', bn: 'bn', zh: 'zh-CN' };
export const LANG_SHORT: Record<Locale, string> = { en: 'EN', bn: 'বাং', zh: '中文' };
export const LANG_NAME: Record<Locale, string> = { en: 'English', bn: 'বাংলা', zh: '简体中文' };
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

/** The text in the visitor's language, or English while a translation is missing. */
export const pick = (t: Loc | undefined, l: Locale) => t?.[l]?.trim() || t?.en?.trim() || '';

/** English lives at the root, the other languages under /bn and /zh. */
export const href = (l: Locale, path: string) => (l === 'en' ? path : `/${l}${path === '/' ? '' : path}`);
export const stripLocale = (path: string) => path.replace(/^\/(en|bn|zh)(?=\/|$)/, '') || '/';

const T = {
  home: ['Home', 'হোম', '首页'], music: ['Music', 'গান', '音乐'], videos: ['Videos', 'ভিডিও', '视频'], about: ['About', 'পরিচিতি', '关于'],
  gallery: ['Gallery', 'গ্যালারি', '影像'], kfs: ['Kung Fu Soccer', 'কুং ফু সকার', '功夫足球'], contact: ['Contact', 'যোগাযোগ', '联系'],
  skip: ['Skip to content', 'মূল অংশে যান', '跳到正文'], menu: ['Menu', 'মেনু', '菜单'], closeMenu: ['Close menu', 'মেনু বন্ধ করুন', '关闭菜单'], language: ['Language', 'ভাষা', '语言'], mainNav: ['Main', 'প্রধান মেনু', '主导航'], footNav: ['Footer', 'নিচের মেনু', '页脚导航'],
  listen: ['Listen Now', 'এখনই শুনুন', '立即聆听'], watch: ['Watch Music Video', 'মিউজিক ভিডিও দেখুন', '观看音乐视频'], watchnow: ['Watch Now', 'এখনই দেখুন', '立即观看'],
  discover: ['Discover the music of Debao Kong.', 'Debao Kong-\u2060এর গান শুনুন।', '探索 Debao Kong 的音乐。'],
  omv: ['Official Music Video', 'অফিসিয়াল মিউজিক ভিডিও', '官方音乐视频'],
  behind: ['Behind the scenes', 'পর্দার পেছনে', '幕后'], live: ['Live', 'লাইভ', '现场'], interview: ['Interview', 'সাক্ষাৎকার', '访谈'],
  meet: ['Meet Debao Kong', 'Debao Kong-\u2060এর সঙ্গে পরিচয়', '认识 Debao Kong'], story: ['Read Full Story', 'পুরো গল্প পড়ুন', '阅读完整故事'],
  beyond: ['Beyond Music', 'গানের বাইরে', '音乐之外'], more: ['Discover More', 'আরও জানুন', '了解更多'],
  connect: ['Connect With Debao Kong', 'Debao Kong-\u2060এর সঙ্গে যুক্ত হোন', '关注 Debao Kong'], lets: ['Let’s Connect', 'চলুন কথা বলি', '欢迎联系'],
  contactLead: ['For music collaboration, business, media and booking requests.', 'গানে একসঙ্গে কাজ, ব্যবসা, গণমাধ্যম আর বুকিংয়ের জন্য।', '欢迎音乐合作、商务、媒体与演出邀约。'],
  send: ['Send Message', 'বার্তা পাঠান', '发送信息'], sending: ['Sending', 'পাঠানো হচ্ছে', '正在发送'],
  sent: ['Thank you. Your message has been sent.', 'ধন্যবাদ। আপনার বার্তা পৌঁছে গেছে।', '谢谢，您的信息已发送。'],
  fix: ['Please check the marked fields.', 'চিহ্নিত ঘরগুলো দেখে নিন।', '请检查标出的栏目。'],
  slow: ['Too many messages from this connection. Please try again in an hour.', 'এই সংযোগ থেকে অনেক বার্তা এসেছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।', '此网络发送的信息过多，请一小时后再试。'],
  failed: ['The message could not be sent. Please try again.', 'বার্তাটি পাঠানো যায়নি। আবার চেষ্টা করুন।', '信息未能发送，请重试。'],
  ytw: ['Watch on YouTube', 'YouTube-এ দেখুন', '在 YouTube 观看'], listenOn: ['Listen on', 'শুনুন', '收听：'],
  all: ['All', 'সব', '全部'], single: ['Single', 'সিঙ্গেল', '单曲'], ep: ['EP', 'ইপি', 'EP'], album: ['Album', 'অ্যালবাম', '专辑'], collection: ['Collection', 'সংকলন', '合集'],
  singles: ['Singles', 'সিঙ্গেল', '单曲'], eps: ['EPs', 'ইপি', 'EP'], albums: ['Albums', 'অ্যালবাম', '专辑'], collections: ['Collections', 'সংকলন', '合集'],
  filterType: ['Filter by type', 'ধরন অনুযায়ী বাছুন', '按类型筛选'], view: ['View', 'দেখার ধরন', '视图'], listView: ['Track list', 'তালিকা', '列表'], gridView: ['Artwork grid', 'কভার গ্রিড', '封面网格'], emptyKind: ['Nothing in this format yet.', 'এই ধরনে এখনো কিছু নেই।', '此类型暂无内容。'],
  details: ['Song details', 'গানের বিস্তারিত', '歌曲详情'], albumDetails: ['Album details', 'অ্যালবামের বিস্তারিত', '专辑详情'], tracks: ['Tracks', 'গানগুলো', '曲目'], songsCount: ['songs', 'টি গান', '首歌'], fromAlbum: ['From', 'অ্যালবাম', '收录于'],
  lyrics: ['Lyrics', 'গানের কথা', '歌词'], lyricsLang: ['Lyrics language', 'গানের কথার ভাষা', '歌词语言'], original: ['Original', 'মূল', '原文'], romanized: ['Romanized', 'রোমান হরফে', '罗马拼音'],
  credits: ['Credits', 'কৃতিত্ব', '制作名单'], releaseDate: ['Release date', 'প্রকাশের তারিখ', '发行日期'], share: ['Share', 'শেয়ার', '分享'],
  copy: ['Copy link', 'লিংক কপি করুন', '复制链接'], copied: ['Link copied.', 'লিংক কপি হয়েছে।', '链接已复制。'], copyFail: ['Copying is blocked here. The link is:', 'এখানে কপি করা যাচ্ছে না। লিংকটি:', '此处无法复制，链接为：'], email: ['Email', 'ইমেইল', '电子邮件'], wechat: ['WeChat', 'WeChat', '微信'], wechatHelp: ['Scan this code in WeChat to share it.', 'শেয়ার করতে WeChat দিয়ে কোডটি স্ক্যান করুন।', '用微信扫描二维码即可分享。'], close: ['Close', 'বন্ধ করুন', '关闭'],
  places: ['Places in the video', 'ভিডিওর জায়গাগুলো', '视频中的地方'], playFrom: ['Play the video from', 'ভিডিও চালান, দৃশ্য:', '从此处播放：'], prevFrames: ['Previous frames', 'আগের দৃশ্য', '上一组画面'], nextFrames: ['More frames', 'পরের দৃশ্য', '下一组画面'],
  related: ['More music', 'আরও গান', '更多音乐'], morev: ['More videos', 'আরও ভিডিও', '更多视频'],
  nsong: ['Listen to', 'শুনুন', '聆听'], nstills: ['See the photographs', 'ছবিগুলো দেখুন', '查看影像'], nkfs: ['Discover Kung Fu Soccer', 'কুং ফু সকার জানুন', '了解功夫足球'], nmusic: ['Back to the music', 'গানে ফিরে যান', '回到音乐'],
  rules: ['The rules', 'নিয়মকানুন', '规则'], photos: ['Photographs', 'ছবি', '照片'],
  portrait: ['Portraits', 'পোর্ট্রেট', '肖像'], card: ['The red card', 'লাল কার্ড', '红色卡片'], studio: ['Studio', 'স্টুডিও', '录音室'], backstage: ['Behind the scenes', 'পর্দার পেছনে', '幕后'], place: ['Places', 'জায়গা', '各地'], football: ['Football', 'ফুটবল', '足球'],
  filterPhotos: ['Filter photographs', 'ছবি বাছুন', '筛选照片'], prevImage: ['Previous image', 'আগের ছবি', '上一张'], nextImage: ['Next image', 'পরের ছবি', '下一张'], openImage: ['Open image', 'ছবি বড় করুন', '查看大图'],
  c_music: ['Music collaboration', 'গানে একসঙ্গে কাজ', '音乐合作'], c_business: ['Business', 'ব্যবসা', '商务'], c_media: ['Media', 'গণমাধ্যম', '媒体'], c_booking: ['Booking', 'বুকিং', '演出邀约'], c_other: ['Something else', 'অন্য কিছু', '其他'],
  cask: ['What is it about?', 'কী বিষয়ে লিখছেন?', '您想联系什么？'], fname: ['Full name', 'পুরো নাম', '姓名'], femail: ['Email address', 'ইমেইল', '电子邮箱'], fcountry: ['Country', 'দেশ', '国家'], fmsg: ['Message', 'বার্তা', '留言'], ftype: ['Inquiry type', 'কী বিষয়ে', '咨询类型'],
  general: ['General', 'সাধারণ', '一般联系'], press: ['Press', 'সংবাদমাধ্যম', '媒体'],
  privacy: ['Privacy Policy', 'গোপনীয়তা নীতি', '隐私政策'], terms: ['Terms of Use', 'ব্যবহারের শর্ত', '使用条款'], updated: ['Last updated', 'সর্বশেষ হালনাগাদ', '最近更新'], top: ['Back to top', 'উপরে যান', '返回顶部'],
  play: ['Play', 'চালান', '播放'], pause: ['Pause', 'থামান', '暂停'], prev: ['Previous track', 'আগের গান', '上一首'], next: ['Next track', 'পরের গান', '下一首'], shuffle: ['Shuffle', 'এলোমেলো', '随机播放'], repeat: ['Repeat', 'আবার চালান', '循环播放'], repeatOff: ['Repeat: off', 'আবার চালানো: বন্ধ', '循环：关'], repeatAll: ['Repeat: all songs', 'আবার চালানো: সব গান', '循环：全部'], repeatOne: ['Repeat: this song', 'আবার চালানো: এই গান', '循环：单曲'],
  seek: ['Seek', 'গানের জায়গা বদলান', '调整进度'], volume: ['Volume', 'আওয়াজ', '音量'], queue: ['Queue', 'তালিকা', '播放列表'], player: ['Music player', 'মিউজিক প্লেয়ার', '音乐播放器'], expand: ['Expand player', 'প্লেয়ার বড় করুন', '展开播放器'], collapse: ['Collapse player', 'প্লেয়ার ছোট করুন', '收起播放器'], minimize: ['Minimize player', 'প্লেয়ার সরিয়ে রাখুন', '最小化播放器'], openPlayer: ['Open player', 'প্লেয়ার খুলুন', '打开播放器'], nowPlaying: ['Now playing', 'এখন চলছে', '正在播放'], favorite: ['Favorite', 'পছন্দের', '收藏'], audioError: ['The song could not be loaded. Please check your connection.', 'গানটি লোড হয়নি। ইন্টারনেট সংযোগ দেখুন।', '歌曲无法加载，请检查网络连接。'],
  playVideo: ['Play video', 'ভিডিও চালান', '播放视频'], pauseVideo: ['Pause video', 'ভিডিও থামান', '暂停视频'], seekVideo: ['Seek in the video', 'ভিডিওর জায়গা বদলান', '调整视频进度'], mute: ['Mute video', 'ভিডিওর শব্দ বন্ধ', '视频静音'], full: ['Full screen', 'পুরো পর্দা', '全屏'],
  notFound: ['This page does not exist', 'পাতাটি নেই', '页面不存在'], notFoundText: ['The address may have changed.', 'ঠিকানাটি বদলে থাকতে পারে।', '网址可能已更改。'], goHome: ['Go to the home page', 'হোম পাতায় যান', '返回首页'], error: ['Something went wrong', 'কিছু একটা সমস্যা হয়েছে', '出现问题'], retry: ['Try again', 'আবার চেষ্টা করুন', '重试'],
  back: ['All music', 'সব গান', '全部音乐'],
} as const satisfies Record<string, readonly [string, string, string]>;

export type Key = keyof typeof T;
export type Dict = Record<Key, string>;
export const dict = (l: Locale): Dict => {
  const n = LOCALES.indexOf(l);
  return Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[n]])) as Dict;
};

export const PLATFORMS: Record<string, string> = {
  youtube: 'YouTube', youtubemusic: 'YouTube Music', spotify: 'Spotify', applemusic: 'Apple Music', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook',
  soundcloud: 'SoundCloud', amazonmusic: 'Amazon Music', deezer: 'Deezer', netease: '网易云音乐', qqmusic: 'QQ音乐', bilibili: 'bilibili', weibo: '微博', douyin: '抖音', x: 'X', website: 'Website',
};
export const CATEGORIES = ['portrait', 'studio', 'place', 'card', 'backstage', 'football'] as const;
export const TOPICS = ['music', 'business', 'media', 'booking', 'other'] as const;

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const formatDate = (d: string, l: Locale) => new Intl.DateTimeFormat(LANG_TAG[l], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));

export const NAV = [['/', 'home'], ['/music', 'music'], ['/videos', 'videos'], ['/about', 'about'], ['/gallery', 'gallery'], ['/kung-fu-soccer', 'kfs'], ['/contact', 'contact']] as const;
