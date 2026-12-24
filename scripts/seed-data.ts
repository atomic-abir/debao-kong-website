import type { AboutDoc, Docs, HomeDoc, KungFuDoc, LegalDoc, Loc, Scene, SiteDoc } from '../src/lib/types';

/* Everything here comes from the material supplied for the site. Unknown facts are left empty and the site hides them. */
export const L = (en: string, bn: string, zh: string): Loc => ({ en, bn, zh });
export const same = (v: string): Loc => ({ en: v, bn: v, zh: v });

export type SeedFile = { alt: Loc; focal?: [number, number] };
const CARD_COVER = L('XIE XIE cover: the red and gold gratitude card', 'XIE XIE কভার: লাল-সোনালি কৃতজ্ঞতার কার্ড', 'XIE XIE 封面：红金相间的感谢卡');
const SINGS_COURTYARD = L('Debao Kong singing in a flowered courtyard', 'ফুলে ঘেরা উঠানে গান গাইছেন Debao Kong', 'Debao Kong 在开满鲜花的庭院中歌唱');
const TURKEY = L('Debao Kong on a terrace, hot-air balloons behind', 'ছাদের ওপর Debao Kong, পেছনে উড়ন্ত বেলুন', 'Debao Kong 站在露台上，身后是热气球');
const HANBOK = L('A woman in a pink hanbok reading the red card', 'গোলাপি হানবক পরা এক নারী লাল কার্ড পড়ছেন', '身穿粉色韩服的女士在读红色卡片');
const RICKSHAW = L('A rickshaw driver holds up the red card while Debao Kong sings behind, boats on the river at sunset', 'রিকশাচালক লাল কার্ড তুলে ধরেছেন, পেছনে গাইছেন Debao Kong, নদীতে সূর্যাস্তের নৌকা', '车夫举起红色卡片，Debao Kong 在后座歌唱，夕阳下河上停着小船');
const JAPAN = L('A sushi chef’s bar with the red card flying in', 'সুশি শেফের দোকানে উড়ে আসছে লাল কার্ড', '红色卡片飞进寿司店');
const SNOW = L('A man with a reindeer reading the red card in the snow', 'বরফের মধ্যে বলগা হরিণ পাশে নিয়ে একজন লাল কার্ড পড়ছেন', '雪地里，一位牵着驯鹿的人在读红色卡片');
const MALAYSIA = L('A batik maker on a Kuala Lumpur rooftop holding the card', 'কুয়ালালামপুরের ছাদে কার্ড হাতে এক বাটিক শিল্পী', '吉隆坡屋顶上，蜡染匠人手持卡片');
const TULIPS = L('The card flying past a windmill and tulip fields', 'বায়ুকল আর টিউলিপের মাঠের ওপর দিয়ে উড়ছে কার্ড', '卡片飞过风车与郁金香花田');
const RIO = L('The card above Rio de Janeiro and the sea', 'রিও ডি জেনিরো আর সমুদ্রের ওপরে কার্ড', '卡片飞越里约热内卢与大海');
const INDIA = L('Debao Kong in an old street beside a tea seller', 'পুরোনো রাস্তায় চা-বিক্রেতার পাশে Debao Kong', 'Debao Kong 在老街的茶摊旁');
const WALL = L('Debao Kong holding up the red card near the Great Wall', 'মহাপ্রাচীরের কাছে লাল কার্ড তুলে ধরেছেন Debao Kong', 'Debao Kong 在长城附近举起红色卡片');
const NONE = same('');

export const FILES: Record<string, SeedFile> = {
  'hero.webp': { alt: L('Debao Kong in a black velvet jacket, headphones around the neck, signing a red gratitude card', 'কালো মখমলের জ্যাকেটে Debao Kong, গলায় হেডফোন, লাল কার্ডে লিখছেন', 'Debao Kong 身穿黑色丝绒外套，颈挂耳机，正在红色感谢卡上书写') },
  'cover.jpg': { alt: CARD_COVER },
  'portrait.jpg': { alt: L('Debao Kong smiling in a cream suit in a red courtyard at dusk', 'সন্ধ্যায় লাল উঠানে ক্রিম রঙের স্যুটে হাসিমুখে Debao Kong', '黄昏时分，Debao Kong 身穿米白色西装在红墙庭院中微笑'), focal: [50, 20] },
  'headphones.jpg': { alt: L('Debao Kong in black headphones and a black jacket with red piping', 'কালো হেডফোন আর লাল পাইপিং দেওয়া কালো জ্যাকেটে Debao Kong', 'Debao Kong 戴着黑色耳机，身穿红色滚边黑外套'), focal: [50, 11] },
  'writing.jpg': { alt: L('Debao Kong writing in the red card at a wooden table', 'কাঠের টেবিলে বসে লাল কার্ডে লিখছেন Debao Kong', 'Debao Kong 坐在木桌前书写红色卡片') },
  'studio.jpg': { alt: L('Debao Kong singing at a studio microphone, the red card in hand', 'স্টুডিওর মাইকে গাইছেন Debao Kong, হাতে লাল কার্ড', 'Debao Kong 手持红色卡片，在录音室麦克风前歌唱') },
  'sing.jpg': { alt: L('Debao Kong singing at a studio microphone', 'স্টুডিওর মাইকে গাইছেন Debao Kong', 'Debao Kong 在录音室麦克风前歌唱'), focal: [50, 50] },
  'cinema.jpg': { alt: L('Debao Kong singing in a flowered Spanish courtyard, hand on heart', 'স্পেনের ফুলে ঘেরা উঠানে বুকে হাত রেখে গাইছেন Debao Kong', 'Debao Kong 手抚胸口，在西班牙花香庭院中歌唱') },
  'dancer.jpg': { alt: L('A dancer in a courtyard holding the red card', 'উঠানে লাল কার্ড হাতে এক নৃত্যশিল্পী', '庭院中手持红色卡片的舞者'), focal: [70, 50] },
  'aurora.jpg': { alt: L('The red card in the air over snow, green northern lights above', 'বরফের ওপর উড়ছে লাল কার্ড, আকাশে সবুজ মেরুজ্যোতি', '红色卡片飞过雪地，天空闪耀绿色极光'), focal: [40, 60] },
  'ball.jpg': { alt: L('A football on a beach at sunset, a player running toward it', 'সূর্যাস্তে সৈকতে একটি ফুটবল, এক খেলোয়াড় ছুটে আসছেন', '夕阳下的沙滩足球，一名球员正跑向它'), focal: [66, 50] },
  'ball-d.jpg': { alt: L('A football on sand, close', 'বালুর ওপর ফুটবল, কাছ থেকে', '沙滩上的足球特写') },
  'v_china.jpg': { alt: WALL, focal: [85, 50] }, 'v_japan.jpg': { alt: JAPAN, focal: [92, 50] }, 'v_snow.jpg': { alt: SNOW, focal: [60, 50] }, 'v_spain.jpg': { alt: SINGS_COURTYARD, focal: [80, 50] },
  'v_malaysia.jpg': { alt: MALAYSIA, focal: [50, 50] }, 'v_netherlands.jpg': { alt: TULIPS, focal: [50, 50] }, 'v_turkey.jpg': { alt: TURKEY, focal: [50, 50] }, 'v_brazil.jpg': { alt: RIO, focal: [50, 50] },
  'v_india.jpg': { alt: INDIA, focal: [38, 50] }, 'v_korea.jpg': { alt: HANBOK, focal: [70, 50] }, 'v_bangladesh.jpg': { alt: RICKSHAW, focal: [50, 32] },
  'p_china.jpg': { alt: NONE }, 'p_japan.jpg': { alt: NONE }, 'p_snow.jpg': { alt: NONE }, 'p_spain.jpg': { alt: NONE }, 'p_malaysia.jpg': { alt: NONE }, 'p_netherlands.jpg': { alt: NONE },
  'p_turkey.jpg': { alt: NONE }, 'p_brazil.jpg': { alt: NONE }, 'p_india.jpg': { alt: NONE }, 'p_korea.jpg': { alt: NONE }, 'p_bangladesh.jpg': { alt: NONE },
  'xie-xie.mp3': { alt: NONE }, 'xie-xie-preview.mp4': { alt: NONE },
};
const NAMES: Record<string, string> = { china: 'China', japan: 'Japan', snow: 'Northern lights', spain: 'Spain', malaysia: 'Malaysia', netherlands: 'Netherlands', turkey: 'Turkey', brazil: 'Brazil', india: 'India', korea: 'Korea', bangladesh: 'Bangladesh' };
const KNOWN: Record<string, string> = {
  'xie-xie.mp3': 'XIE XIE, song', 'xie-xie-preview.mp4': 'XIE XIE, music video 720p', 'cover.jpg': 'XIE XIE cover (temporary)', 'hero.webp': 'Main portrait, cut out', 'portrait.jpg': 'Portrait, red courtyard', 'headphones.jpg': 'Portrait with headphones',
  'writing.jpg': 'Writing in the card', 'studio.jpg': 'Studio, with card', 'sing.jpg': 'Studio, singing', 'cinema.jpg': 'Spain, wide', 'dancer.jpg': 'Dancer', 'aurora.jpg': 'Card under northern lights', 'ball.jpg': 'Football on the beach', 'ball-d.jpg': 'Football, close',
};
/** Names people see in the file library. */
export function label(file: string) {
  const [, kind, place] = file.match(/^([vp])_(\w+)\.jpg$/) ?? [];
  return kind ? `${NAMES[place!] ?? place}, ${kind === 'v' ? 'video still' : 'home page picture'}` : KNOWN[file] ?? file;
}

type Id = (name: string) => number;
const V = (en: string, bn: string, zh: string) => L(`XIE XIE video, ${en}`, `XIE XIE ভিডিও, ${bn}`, `XIE XIE 视频，${zh}`);
const PLACE = {
  china: L('China', 'চীন', '中国'), japan: L('Japan', 'জাপান', '日本'), snow: L('Northern lights', 'মেরুজ্যোতি', '极光'), spain: L('Spain', 'স্পেন', '西班牙'), malaysia: L('Malaysia', 'মালয়েশিয়া', '马来西亚'),
  netherlands: L('Netherlands', 'নেদারল্যান্ডস', '荷兰'), turkey: L('Turkey', 'তুরস্ক', '土耳其'), brazil: L('Brazil', 'ব্রাজিল', '巴西'), india: L('India', 'ভারত', '印度'), korea: L('Korea', 'কোরিয়া', '韩国'), bangladesh: L('Bangladesh', 'বাংলাদেশ', '孟加拉国'),
};

export const scenes = (id: Id): Scene[] => ([
  ['china', 'zh-CN', '谢谢', 78.4, 70], ['japan', 'ja', 'ありがとう', 18.7, 80], ['snow', 'en', 'Thank you', 24.6, 62], ['spain', 'es', 'Gracias', 30.2, 68], ['malaysia', 'ms', 'Terima kasih', 36.8, 68],
  ['netherlands', 'nl', 'Dank je wel', 41.6, 62], ['turkey', 'tr', 'Teşekkürler', 47.8, 60], ['brazil', 'pt', 'Obrigado', 52.9, 56], ['india', 'hi', 'धन्यवाद', 60.2, 60], ['korea', 'ko', '감사합니다', 66.6, 66], ['bangladesh', 'bn', 'ধন্যবাদ', 71.6, 72],
] as const).map(([k, lang, word, at, focusX]) => ({ place: PLACE[k], word, lang, at, focusX, imageId: id(`v_${k}.jpg`), panelId: id(`p_${k}.jpg`) }));

export const ARTIST = { role: L('Artist', 'শিল্পী', '艺人'), name: 'Debao Kong' };
export const FORMAT = { role: L('Format', 'ধরন', '形式'), name: 'AI music video' };
export const YOUTUBE_VIDEO = 'https://www.youtube.com/watch?v=mF0qvRLgDRk';
export const SONG_TEXT = L('A celebration of gratitude across languages, cultures and borders.', 'ভাষা, সংস্কৃতি আর সীমানা পেরিয়ে কৃতজ্ঞতার উদ্‌যাপন।', '一首跨越语言、文化与国界的感恩之歌。');
export const VIDEO_TEXT = L('Gratitude travels beyond borders. XIE XIE brings together voices, cultures and moments through a universal expression of appreciation.', 'কৃতজ্ঞতা কোনো সীমানা মানে না। XIE XIE ভিন্ন ভিন্ন কণ্ঠ, সংস্কৃতি আর মুহূর্তকে এক করে কৃতজ্ঞতার এক সর্বজনীন প্রকাশে।', '感恩跨越国界。《谢谢》以一句共通的谢意，连接不同的声音、文化与瞬间。');

export const galleryItems = (id: Id) => ([
  ['portrait.jpg', 'portrait', L('Portrait', 'পোর্ট্রেট', '肖像')], ['aurora.jpg', 'card', V('northern lights', 'মেরুজ্যোতি', '极光')], ['sing.jpg', 'studio', V('studio', 'স্টুডিও', '录音室')], ['v_japan.jpg', 'card', V('Japan', 'জাপান', '日本')],
  ['v_bangladesh.jpg', 'place', V('Bangladesh', 'বাংলাদেশ', '孟加拉国')], ['dancer.jpg', 'place', V('Spain', 'স্পেন', '西班牙')], ['headphones.jpg', 'portrait', L('Portrait', 'পোর্ট্রেট', '肖像')], ['v_korea.jpg', 'place', V('Korea', 'কোরিয়া', '韩国')],
  ['v_turkey.jpg', 'place', V('Turkey', 'তুরস্ক', '土耳其')], ['ball.jpg', 'football', V('Brazil', 'ব্রাজিল', '巴西')], ['v_india.jpg', 'place', V('India', 'ভারত', '印度')], ['v_china.jpg', 'place', V('China', 'চীন', '中国')],
] as const).map(([f, category, caption], position) => ({ imageId: id(f), category, caption, position, published: true }));

const B1 = L('Debao Kong is a singer and music artist whose work connects people across languages.', 'Debao Kong একজন গায়ক ও সংগীতশিল্পী। তাঁর গান ভিন্ন ভাষার মানুষকে এক করে।', 'Debao Kong 是一位歌手和音乐人，他的作品连接说着不同语言的人。');
const B2 = L('His songs carry gratitude, unity and friendship from one culture to the next.', 'তাঁর গানে আছে কৃতজ্ঞতা, ঐক্য আর বন্ধুত্ব, এক সংস্কৃতি থেকে আরেক সংস্কৃতিতে।', '他的歌把感恩、团结与友谊从一种文化带到另一种文化。');

export function documents(id: Id, songId: number, videoId: number): Docs {
  const home: HomeDoc = {
    heroImageId: id('hero.webp'), songId, videoId,
    storyTitle1: L('One Message.', 'একটি বার্তা।', '一句心意。'), storyTitle2: L('Many Languages.', 'বহু ভাষা।', '多种语言。'), storyText: VIDEO_TEXT,
    aboutImageId: id('portrait.jpg'), aboutText: L(`${B1.en} ${B2.en}`, `${B1.bn} ${B2.bn}`, `${B1.zh}${B2.zh}`),
    aboutNote: L('He is also the founder of Kung Fu Soccer.', 'তিনি কুং ফু সকারেরও প্রতিষ্ঠাতা।', '他也是功夫足球的创始人。'),
    kfsImageId: id('ball.jpg'),
    gallery: [
      { imageId: id('v_turkey.jpg'), caption: V('Turkey', 'তুরস্ক', '土耳其') }, { imageId: id('headphones.jpg'), caption: L('Portrait', 'পোর্ট্রেট', '肖像') }, { imageId: id('v_korea.jpg'), caption: V('Korea', 'কোরিয়া', '韩国') },
      { imageId: id('sing.jpg'), caption: V('studio', 'স্টুডিও', '录音室') }, { imageId: id('v_spain.jpg'), caption: V('Spain', 'স্পেন', '西班牙') },
    ],
  };
  const about: AboutDoc = {
    heroImageId: id('studio.jpg'), intro: B1, body: B2,
    chapters: [
      { title: L('Gratitude', 'কৃতজ্ঞতা', '感恩'), text: L('XIE XIE means “thank you”. The song takes one small word and lets it travel.', 'XIE XIE মানে “ধন্যবাদ”। ছোট্ট একটা শব্দ নিয়ে এই গান দূর দূর যায়।', '“谢谢”是一个很小的词，这首歌让它走得很远。'), imageId: id('writing.jpg'), image2Id: null, link: 'song' },
      { title: L('Across borders', 'সীমানা পেরিয়ে', '跨越国界'), text: L('The music video leaves the studio and crosses eleven places, from Japan to China. The same red card arrives in each one.', 'মিউজিক ভিডিওটি স্টুডিও থেকে বেরিয়ে জাপান থেকে চীন পর্যন্ত এগারোটি জায়গা ঘোরে। প্রতিটিতে পৌঁছায় একই লাল কার্ড।', '音乐视频从录音室出发，走过从日本到中国的十一个地方。同一张红色卡片抵达每一处。'), imageId: id('v_turkey.jpg'), image2Id: id('v_korea.jpg'), link: 'video' },
    ],
    closingImageId: id('aurora.jpg'),
  };
  const kungfu: KungFuDoc = {
    imageId: id('ball.jpg'), heading: L('Founder and rule maker', 'প্রতিষ্ঠাতা ও নিয়মপ্রণেতা', '创始人与规则制定者'),
    text: L('Debao Kong is the founder and rule maker of Kung Fu Soccer, a game with the same belief as his music: people come together.', 'Debao Kong কুং ফু সকারের প্রতিষ্ঠাতা ও নিয়মপ্রণেতা। এই খেলার বিশ্বাসও তাঁর গানের মতোই: মানুষ এক হয়।', 'Debao Kong 是功夫足球的创始人和规则制定者。这项运动与他的音乐有着同样的信念：人们走到一起。'),
    body: same(''), rulesImageId: id('ball-d.jpg'), rules: [], photos: [],
  };
  const site: SiteDoc = {
    tagline1: L('Every language.', 'প্রতিটি ভাষা।', '每一种语言，'), tagline2: L('One heart.', 'এক হৃদয়।', '同一颗心。'),
    description: L('The official site of Debao Kong. Listen to XIE XIE, watch the music video and see the photographs.', 'Debao Kong-এর অফিসিয়াল সাইট। XIE XIE শুনুন, মিউজিক ভিডিও দেখুন, ছবি দেখুন।', 'Debao Kong 官方网站。聆听《谢谢》，观看音乐视频，浏览影像。'),
    ogImageId: null,
    socials: [
      { platform: 'youtube', url: 'https://www.youtube.com/@DebaoKongBangladesh' }, { platform: 'instagram', url: 'https://www.instagram.com/debaokongbangladesh/' }, { platform: 'facebook', url: 'https://www.facebook.com/debaokongbangladesh/' },
    ],
    emailGeneral: '', emailBooking: '', emailPress: '', plausibleDomain: '', gaId: '',
  };
  return { home, about, kungfu, site, legal: LEGAL };
}

const LEGAL: LegalDoc = {
  updated: null,
  privacy: L(`This page explains what this site keeps and why.

## Messages you send
When you use the contact form, the site keeps your name, email address, country if you give it, and your message. They are used only to read and answer your message. They are not sold or used for advertising.

## Listening and watching
Your favorites, volume and place in a song stay in your own browser. They are not sent to the site. The music video on this site may be shown by YouTube. YouTube loads only after you press play, and its own privacy policy then applies.

## Security
To stop abuse, the site counts how often the contact form is used from one connection. The connection is stored only in a scrambled form and is removed after a short time. The company that hosts the site may keep technical logs.

## Your choices
You can ask to see, correct or delete a message you sent. Use the contact page and mention the email address you wrote from.`,
  `এই সাইট কী রাখে আর কেন রাখে, এই পাতায় তা বলা আছে।

## আপনার পাঠানো বার্তা
যোগাযোগের ফর্ম ব্যবহার করলে সাইট আপনার নাম, ইমেইল, দেশ (দিলে) আর বার্তা রাখে। এগুলো শুধু বার্তা পড়া আর উত্তর দেওয়ার কাজে লাগে। বিক্রি বা বিজ্ঞাপনে ব্যবহার করা হয় না।

## শোনা আর দেখা
আপনার পছন্দের গান, আওয়াজ আর গানের জায়গা আপনার নিজের ব্রাউজারেই থাকে, সাইটে পাঠানো হয় না। মিউজিক ভিডিও YouTube থেকে আসতে পারে। প্লে চাপার পরেই YouTube লোড হয়, তখন YouTube-এর নিজস্ব গোপনীয়তা নীতি প্রযোজ্য।

## নিরাপত্তা
অপব্যবহার ঠেকাতে এক সংযোগ থেকে ফর্ম কতবার ব্যবহার হলো, সাইট তা গোনে। সংযোগের ঠিকানা এলোমেলো রূপে রাখা হয় আর অল্প সময় পরে মুছে যায়। সাইট যে প্রতিষ্ঠানে রাখা, তারা কারিগরি লগ রাখতে পারে।

## আপনার অধিকার
পাঠানো বার্তা দেখতে, ঠিক করতে বা মুছতে বলতে পারেন। যোগাযোগ পাতায় যে ইমেইল থেকে লিখেছিলেন সেটি উল্লেখ করুন।`,
  `本页说明本网站保存哪些信息以及原因。

## 您发送的信息
使用联系表单时，网站会保存您的姓名、电子邮箱、国家（如填写）和留言内容，仅用于阅读和回复，不会出售，也不会用于广告。

## 聆听与观看
您的收藏、音量和播放进度只保存在您自己的浏览器中，不会发送到网站。网站上的音乐视频可能由 YouTube 提供。只有在您点击播放后才会加载 YouTube，此时适用 YouTube 的隐私政策。

## 安全
为防止滥用，网站会统计同一网络使用联系表单的次数。网络地址仅以加密散列形式短期保存，随后删除。网站托管服务商可能保留技术日志。

## 您的权利
您可以要求查看、更正或删除您发送的信息。请通过联系页面提出，并注明当时使用的邮箱。`),
  terms: L(`By using this site you accept these terms.

## Music, video and photographs
The songs, videos, photographs, words and design on this site belong to Debao Kong or to those who gave permission for their use. You may listen, watch and share links to the pages. Please ask before you copy, sell, remix or publish any of it.

## Links to other services
The site links to services such as YouTube, Instagram and Facebook. Those services have their own terms.

## The site itself
The site is offered as it is. Pages may change, and some parts may be unavailable at times.

## Questions
For permission or any question, use the contact page.`,
  `এই সাইট ব্যবহার করলে আপনি নিচের শর্তগুলো মেনে নিচ্ছেন।

## গান, ভিডিও ও ছবি
এই সাইটের গান, ভিডিও, ছবি, লেখা আর নকশা Debao Kong-এর, অথবা যাঁরা ব্যবহারের অনুমতি দিয়েছেন তাঁদের। আপনি শুনতে, দেখতে আর পাতার লিংক শেয়ার করতে পারেন। কপি, বিক্রি, রিমিক্স বা প্রকাশের আগে অনুমতি নিন।

## অন্য সেবার লিংক
সাইটে YouTube, Instagram আর Facebook-এর মতো সেবার লিংক আছে। তাদের নিজস্ব শর্ত আছে।

## সাইট
সাইটটি যেমন আছে তেমনই দেওয়া হচ্ছে। পাতা বদলাতে পারে, কখনো কোনো অংশ বন্ধ থাকতে পারে।

## প্রশ্ন
অনুমতি বা যেকোনো প্রশ্নের জন্য যোগাযোগ পাতা ব্যবহার করুন।`,
  `使用本网站即表示您接受以下条款。

## 音乐、视频与照片
本网站的歌曲、视频、照片、文字和设计归 Debao Kong 或授权方所有。您可以聆听、观看并分享页面链接。如需复制、出售、改编或发布，请事先征得同意。

## 其他服务的链接
本网站链接到 YouTube、Instagram 和 Facebook 等服务，这些服务有各自的条款。

## 网站本身
网站按现状提供，页面可能更改，部分内容有时可能无法访问。

## 咨询
如需授权或有任何问题，请使用联系页面。`),
};
