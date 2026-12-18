'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';

/** Menyembunyikan header/footer publik di halaman admin; menampilkan tombol WA mengambang di mobile. */
export function SiteShell({ header, footer, waHref, children }: { header: ReactNode; footer: ReactNode; waHref: string; children: ReactNode }) {
  const pathname = usePathname() || '/';
  if (pathname.startsWith('/admin')) return <>{children}</>;
  const hasStickyBar = /^\/(layanan|toko)\/[^/]+/.test(pathname);
  return (
    <>
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-ink-0 focus:p-3">
        Lewati ke konten
      </a>
      {header}
      <main id="konten" className="flex-1">
        {children}
      </main>
      {footer}
      {!hasStickyBar && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat WhatsApp"
          className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-red-500 text-white shadow-lift transition-transform duration-150 hover:scale-105 md:hidden"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}
    </>
  );
}
