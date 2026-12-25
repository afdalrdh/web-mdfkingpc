'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Intro } from './Intro';

/** Menyembunyikan header/footer publik di halaman admin. */
export function SiteShell({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const pathname = usePathname() || '/';
  if (pathname.startsWith('/admin')) return <>{children}</>;
  return (
    <>
      <Intro />
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-ink-0 focus:p-3">
        Lewati ke konten
      </a>
      {header}
      <main id="konten" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
