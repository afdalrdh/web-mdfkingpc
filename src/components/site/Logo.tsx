import Image from 'next/image';
import Link from 'next/link';

export function Logo({ dark = false, onClick }: { dark?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="MDFKINGPC - Beranda" onClick={onClick}>
      <Image src={dark ? '/logo-mark-white.png' : '/logo-mark.png'} alt="" width={34} height={32} priority />
      <span className="flex flex-col leading-none">
        <span className={`font-sans text-logo font-extrabold tracking-tight ${dark ? 'text-ink-0' : 'text-ink-950'}`}>MDFKINGPC</span>
        <span className={`mt-0.5 text-micro font-semibold uppercase tracking-micro ${dark ? 'text-ink-400' : 'text-ink-500'}`}>
          Made for a King PC
        </span>
      </span>
    </Link>
  );
}
