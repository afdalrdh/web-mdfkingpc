import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from '@/lib/format';
import { PcbCorner } from './Pcb';

export function SectionHead({
  title,
  text,
  action,
  as: H = 'h2',
  dark,
}: {
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
  as?: 'h1' | 'h2';
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <H className={cx('font-heading text-h2-sm md:text-h2', dark ? 'text-ink-0' : 'text-ink-950')}>{title}</H>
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
  variant?: 'primary' | 'outline';
  external?: boolean;
  className?: string;
}) {
  const cls = cx(
    variant === 'primary' && 'btn-primary',
    variant === 'outline' && 'btn-outline',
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

export function PageHero({ title, text, crumbs, children }: { title: ReactNode; text?: ReactNode; crumbs: { label: string; href?: string }[]; children?: ReactNode }) {
  return (
    <section className="hero-glow relative overflow-hidden">
      <PcbCorner />
      <div className="container relative pb-10 pt-8 md:pb-14 md:pt-12">
        <Breadcrumbs items={crumbs} />
        <h1 className="font-heading mt-8 max-w-3xl text-h1-sm md:mt-12 md:text-h1">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-body text-ink-500 md:text-body-l">{text}</p>}
        {children}
      </div>
    </section>
  );
}
