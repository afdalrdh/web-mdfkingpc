import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from '@/lib/format';

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('eyebrow', className)}>{children}</p>;
}

export function SectionHead({
  eyebrow,
  title,
  text,
  action,
  as: H = 'h2',
  dark,
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
  as?: 'h1' | 'h2';
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <H className={cx('font-heading mt-3 text-h2-sm md:text-h2', dark ? 'text-ink-0' : 'text-ink-950')}>{title}</H>
        {text && <p className={cx('mt-4 text-body', dark ? 'text-ink-300' : 'text-ink-500')}>{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function ArrowLink({
  href,
  children,
  variant = 'outline',
  external,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'outline' | 'dark' | 'ghost-light';
  external?: boolean;
  className?: string;
}) {
  const cls = cx(
    variant === 'primary' && 'btn-primary',
    variant === 'outline' && 'btn-outline',
    variant === 'dark' && 'btn-dark',
    variant === 'ghost-light' && 'btn-ghost-light',
    className,
  );
  const inner = (
    <>
      {children}
      <ArrowUpRight className="h-4 w-4" aria-hidden />
    </>
  );
  if (external || href.startsWith('http')) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export function StatusPill({ children }: { children: ReactNode }) {
  return (
    <span className="chip">
      <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
      {children}
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-body-s text-ink-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-ink-400" aria-hidden />}
            {it.href ? (
              <Link href={it.href} className="transition-colors hover:text-ink-950">
                {it.label}
              </Link>
            ) : (
              <span className="text-ink-950" aria-current="page">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function PageHero({ eyebrow, title, text, children }: { eyebrow?: string; title: ReactNode; text?: ReactNode; children?: ReactNode }) {
  return (
    <section className="hero-glow border-b border-ink-200">
      <div className="container py-14 md:py-20">
        {children}
        {eyebrow && <Eyebrow className="mt-6">{eyebrow}</Eyebrow>}
        <h1 className="font-heading mt-3 max-w-4xl text-h1-sm md:text-h1">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-body-l text-ink-500">{text}</p>}
      </div>
    </section>
  );
}
