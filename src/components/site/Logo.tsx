import Link from 'next/link';
import { cx } from '@/lib/format';

/* eslint-disable @next/next/no-img-element */
/** Logo MDFKINGPC (SVG). dark = selalu versi putih, untuk area yang selalu gelap seperti footer. */
export function Logo({ dark = false, onClick }: { dark?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" className="block shrink-0" aria-label="MDFKINGPC - Beranda" onClick={onClick}>
      {!dark && <img src="/logo-hitam.svg" alt="" width={130} height={32} className="h-7 w-auto dark:hidden sm:h-8" />}
      <img src="/logo-putih.svg" alt="" width={130} height={32} className={cx('h-7 w-auto sm:h-8', !dark && 'hidden dark:block')} />
    </Link>
  );
}
