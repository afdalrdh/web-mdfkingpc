import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

/** Bar aksi menempel di bawah layar pada mobile (detail layanan & produk). */
export function StickyBar({ label, value, children }: { label: string; value: string; children: ReactNode }) {
  return (
    <>
      <div className="h-20 md:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-ink-0/95 px-5 py-3 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-caption text-ink-500">{label}</p>
            <p className="truncate text-body-s font-bold">{value}</p>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

export function StickyWa({ href, children = 'Chat WhatsApp' }: { href: string; children?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="btn-primary shrink-0 px-4 py-2.5">
      {children} <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}
