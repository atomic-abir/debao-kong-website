import Image from 'next/image';
import type { Loc } from '@/lib/types';

export type PicSource = { src: string; w: number; h: number; alt: Loc; x: number; y: number; set: boolean };

/** `focal` keeps the picture's own focal point in view. Without it, the crop composed in the design applies until someone sets a focal point. */
export function Pic({ img, alt, sizes, eager, focal, className, draggable }: { img: PicSource; alt: string; sizes: string; eager?: boolean; focal?: boolean; className?: string; draggable?: boolean }) {
  return (
    <Image src={img.src} width={img.w} height={img.h} alt={alt} sizes={sizes} className={className} draggable={draggable}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined}
      style={focal || img.set ? { objectPosition: `${img.x}% ${img.y}%` } : undefined} />
  );
}
