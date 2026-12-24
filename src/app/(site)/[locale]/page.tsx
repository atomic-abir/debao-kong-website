import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { ListenButton, PlayButton, Seek, ShareButton, Volume } from '@/components/Controls';
import { Dial } from '@/components/Dial';
import { Film, FilmButton } from '@/components/Film';
import { HomeGrid } from '@/components/Gallery';
import { Brand, Icon } from '@/components/Icon';
import { Library, Services } from '@/components/Library';
import { Page } from '@/components/Page';
import { Pic } from '@/components/Pic';
import { featuredSong, featuredVideo, songCover, songLength } from '@/lib/content';
import { PLATFORMS } from '@/lib/i18n';
import { filmSource, libraryItems, localFilm, named, open, shareSong, shots, type PageProps } from '@/lib/page';

export default async function Home(props: PageProps) {
  const { l, c, t, to, x } = await open(props), h = c.docs.home, s = c.docs.site;
  const song = featuredSong(c), video = featuredVideo(c), hero = c.img(h.heroImageId), about = c.img(h.aboutImageId), kfs = c.img(h.kfsImageId), cover = song && songCover(c, song);
  const scenes = (video?.scenes ?? []).map((v) => { const image = c.img(v.panelId) ?? c.img(v.imageId); return { place: x(v.place), word: v.word, lang: v.lang, focusX: v.focusX, image, alt: x(c.img(v.imageId)?.alt) }; });
  const grid = shots(c, l, h.gallery.slice(0, 5));
  return (
    <Page l={l}>
      <section className="hero" id="top">
        <h1 aria-label="Debao Kong" translate="no"><span aria-hidden="true">Debao</span><span aria-hidden="true">Kong</span></h1>
        {hero && <figure className="hero-fig"><Pic img={hero} alt={x(hero.alt)} sizes="(max-width:640px) 110vw, 50vw" eager /></figure>}
        <div className="hero-song">{song && <p className="song">{song.title} {song.altTitle && <span className="zh" lang="zh-CN">{song.altTitle}</span>}</p>}<p className="tag"><span>{x(s.tagline1)}</span> <span>{x(s.tagline2)}</span></p></div>
        <div className="hero-cta">{song?.audioId && <ListenButton slug={song.slug} />}{video && <Link className="lnk" href={to(`/videos/${video.slug}`)}>{t.watch}</Link>}</div>
      </section>

      {song && <section className="release" id="release" aria-labelledby="rel-h">
        <figure className="rel-art">{cover && <Pic img={cover} alt={x(cover.alt)} sizes="(max-width:640px) 100vw, 42vw" />}</figure>
        <div className="rel-body">
          <h2 id="rel-h"><Link href={to(`/music/${song.slug}`)}>{song.title}</Link></h2>
          <p className="by">{song.altTitle && <span className="zh" lang="zh-CN">{song.altTitle}</span>} Debao Kong</p>
          <p className="lead">{x(song.description)}</p>
          {song.audioId && <div className="deck"><PlayButton slug={song.slug} name={song.title} /><Seek slug={song.slug} length={songLength(c, song) ?? 0} /><Volume /></div>}
          <div className="rel-act">{video && <Link className="lnk" href={to(`/videos/${video.slug}`)}>{t.watch}</Link>}<ShareButton target={shareSong(song.title, to(`/music/${song.slug}`), cover)} /></div>
          <Services links={named(song.links)} watch={t.ytw} />
        </div>
      </section>}

      <Library items={libraryItems(c, l)} />

      {video && <section className="premiere" id="videos" aria-labelledby="vid-h">
        <Film film={filmSource(c, video, l)} local={localFilm(video, l)} />
        <div className="vid-cap"><h2 id="vid-h">{video.title}</h2><p>{t.omv}<br />Debao Kong</p><FilmButton><Icon n="play" />{t.watchnow}</FilmButton>
          {video.youtubeId && <a className="lnk yt" href={`https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer"><Brand n="youtube" /> YouTube</a>}</div>
      </section>}

      {scenes.length > 1 && <Dial scenes={scenes} label={t.places}>
        <div className="d-head"><h2 id="st-h">{x(h.storyTitle1)}<br />{x(h.storyTitle2)}</h2><p>{x(h.storyText)}</p></div>
      </Dial>}

      <section className="about" id="about" aria-labelledby="ab-h">
        {about && <figure><Pic img={about} alt={x(about.alt)} sizes="(max-width:640px) 160vw, 90vw" /></figure>}
        <div className="ab-body"><h2 id="ab-h">{t.meet}</h2><p className="lead">{x(h.aboutText)}</p><p>{x(h.aboutNote)}</p><Link className="lnk" href={to('/about')}>{t.story}</Link></div>
      </section>

      <section className="kfs" id="kfs" aria-labelledby="kf-h">
        {kfs && <figure><Pic img={kfs} alt={x(kfs.alt)} sizes="100vw" /></figure>}
        <div className="kf-body"><h2 id="kf-h">{t.beyond}</h2><div><h3>{t.kfs}</h3><p>{x(c.docs.kungfu.text)}</p><Link className="lnk" href={to('/kung-fu-soccer')}>{t.more}</Link></div></div>
      </section>

      {grid.length > 0 && <section className="gallery" id="gallery" aria-labelledby="ga-h">
        <h2 id="ga-h">{t.gallery}</h2><HomeGrid shots={grid} /><p className="g-more"><Link className="lnk" href={to('/gallery')}>{t.nstills}</Link></p>
      </section>}

      {s.socials.length > 0 && <section className="social" aria-labelledby="so-h">
        <h2 id="so-h">{t.connect}</h2><ul>{s.socials.map((v) => <li key={v.url}><a href={v.url} target="_blank" rel="noopener noreferrer">{PLATFORMS[v.platform] ?? v.platform}</a></li>)}</ul>
      </section>}

      <section className="contact" id="contact" aria-labelledby="co-h"><div><h2 id="co-h">{t.lets}</h2><p>{t.contactLead}</p></div><ContactForm /></section>
    </Page>
  );
}
