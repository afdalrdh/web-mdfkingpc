import { SmartImage } from './SmartImage';
import { isCutout } from '@/lib/visual';
import { cx } from '@/lib/format';

/** Gambar di dalam kartu: potongan ditampilkan utuh, foto biasa memenuhi bidang. Induk harus relative. */
export function Visual({ src, alt, sizes, priority, className }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  const c = isCutout(src);
  return <SmartImage src={src} alt={alt} fill sizes={sizes} priority={priority} className={cx(c ? 'object-contain p-[13%] drop-shadow-[0_18px_18px_rgba(0,0,0,0.3)]' : 'object-cover', className)} />;
}
