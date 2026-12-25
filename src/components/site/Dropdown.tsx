'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cx } from '@/lib/format';

interface Props {
  label: string;
  items: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}

/** Pengganti <select> bawaan browser. Bisa dipakai dengan keyboard: panah, Enter, dan Esc. */
export function Dropdown({ label, items, value, onChange }: Props) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const current = Math.max(0, items.findIndex((x) => x.id === value));
  const [at, setAt] = useState(current);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const show = () => {
    setAt(current);
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(items[i].id);
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      if (!open) show();
      else setAt((v) => (v + step + items.length) % items.length);
    } else if (open && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      pick(at);
    } else if (e.key === 'Escape' || e.key === 'Tab') setOpen(false);
  };

  return (
    <div ref={box} className="flex items-center gap-3">
      <span id={`${id}-l`} className="text-caption text-ink-500">
        {label}
      </span>
      <div className="relative">
        <button
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-m`}
          aria-labelledby={`${id}-l ${id}-v`}
          aria-activedescendant={open ? `${id}-${at}` : undefined}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={onKey}
          className={cx('flex h-11 min-w-[11.5rem] items-center justify-between gap-4 rounded-[0.875rem] border bg-card pl-4 pr-3.5 text-body-s font-semibold text-ink-950 transition-colors', open ? 'border-ink-400' : 'border-ink-200 hover:border-ink-300')}
        >
          <span id={`${id}-v`}>{items[current].label}</span>
          <ChevronDown className={cx('h-4 w-4 text-ink-500 transition-transform duration-250 ease-brand', open && 'rotate-180')} aria-hidden />
        </button>
        <ul id={`${id}-m`} role="listbox" aria-labelledby={`${id}-l`} className={cx('drop-menu', open && 'is-open')}>
          {items.map((it, i) => (
            <li
              key={it.id}
              id={`${id}-${i}`}
              role="option"
              aria-selected={it.id === value}
              onPointerEnter={() => setAt(i)}
              onClick={() => pick(i)}
              className={cx('flex cursor-pointer items-center justify-between gap-4 rounded-[0.625rem] px-3 py-2.5 text-body-s', i === at ? 'bg-ink-950/10' : '', it.id === value ? 'font-semibold text-ink-950' : 'text-ink-700')}
            >
              {it.label}
              {it.id === value && <Check className="h-4 w-4 text-[#ff4757]" aria-hidden />}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
