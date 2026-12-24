'use client';

import { ThemeProvider as NextThemes, useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import type { ReactNode } from 'react';

/** Website default gelap. Halaman admin (termasuk cetak invoice) selalu terang. */
export function SiteTheme({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  return (
    <NextThemes
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      themes={['dark', 'light']}
      storageKey="mdfkingpc-theme"
      forcedTheme={pathname.startsWith('/admin') ? 'light' : undefined}
      disableTransitionOnChange
    >
      {children}
    </NextThemes>
  );
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === 'light' ? 'dark' : 'light')}
      className={`${className || 'flex'} h-10 w-10 items-center justify-center rounded-sm text-ink-500 transition-colors duration-150 hover:text-ink-950`}
      aria-label="Ganti mode terang/gelap"
      title="Ganti mode terang/gelap"
    >
      {/* Ikon dipilih lewat CSS agar tidak berkedip saat hydration */}
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden />
      <Moon className="h-4 w-4 dark:hidden" aria-hidden />
    </button>
  );
}
