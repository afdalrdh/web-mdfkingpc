'use client';

import { ThemeProvider as NextThemes } from 'next-themes';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Website selalu gelap. Halaman admin (termasuk cetak invoice) selalu terang. */
export function SiteTheme({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  return (
    <NextThemes attribute="class" defaultTheme="dark" enableSystem={false} themes={['dark', 'light']} forcedTheme={pathname.startsWith('/admin') ? 'light' : 'dark'} disableTransitionOnChange>
      {children}
    </NextThemes>
  );
}
