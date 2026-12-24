import { BRANDS, ICONS } from './icon-paths';

export type IconName = keyof typeof ICONS;
export function Icon({ n }: { n: IconName }) {
  return <i data-i={n} aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor" dangerouslySetInnerHTML={{ __html: ICONS[n] }} /></i>;
}
export function Brand({ n }: { n: string }) {
  const d = BRANDS[n];
  return d ? <i data-brand={n} aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d={d} /></svg></i> : null;
}
