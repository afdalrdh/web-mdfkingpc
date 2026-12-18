import Image from 'next/image';
import Link from 'next/link';

/** Logo MDFKINGPC: badge "M" bermahkota + wordmark Bebas Neue (sama dengan konten IG). */
export function Logo({ dark = false, onClick }: { dark?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="MDFKINGPC - Beranda" onClick={onClick}>
      <Image
        src="/logo-mdfking.png"
        alt=""
        width={40}
        height={40}
        priority
        className="h-10 w-10 rounded-sm ring-1 ring-ink-200 transition-transform duration-250 ease-brand group-hover:-rotate-3"
      />
      <span className="flex flex-col leading-none">
        <span className={`font-heading text-[24px] leading-none tracking-wide ${dark ? 'text-ink-0' : 'text-ink-950'}`}>MDFKINGPC</span>
        <span className={`mt-1 text-micro font-semibold uppercase tracking-micro ${dark ? 'text-ink-400' : 'text-ink-500'}`}>
          Made for a King PC
        </span>
      </span>
    </Link>
  );
}
