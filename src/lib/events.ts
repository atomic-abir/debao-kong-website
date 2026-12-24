type Props = Record<string, string>;
type Tools = { plausible?: (name: string, o?: { props: Props }) => void; gtag?: (c: 'event', name: string, p?: Props) => void };

/** Reports to whichever analytics service the site settings name. Does nothing when none is set. */
export function track(name: string, props: Props = {}) {
  const w = window as unknown as Tools;
  w.plausible?.(name, { props });
  w.gtag?.('event', name, props);
}
