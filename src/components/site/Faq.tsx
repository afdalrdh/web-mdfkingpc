'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { Faq } from '@/content/types';
import { cx } from '@/lib/format';

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-ink-200 border-b border-ink-200">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={i}>
            <h3>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-6 py-5 text-left"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className="font-display text-h4 uppercase text-ink-950">{f.q}</span>
                {isOpen ? <Minus className="h-5 w-5 shrink-0 text-red-500" /> : <Plus className="h-5 w-5 shrink-0 text-ink-500" />}
              </button>
            </h3>
            <div className={cx('grid transition-rows duration-250 ease-brand', isOpen ? 'grid-rows-open' : 'grid-rows-closed')}>
              <div className="overflow-hidden">
                <p className="pb-5 pr-10 text-body-s text-ink-500">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
