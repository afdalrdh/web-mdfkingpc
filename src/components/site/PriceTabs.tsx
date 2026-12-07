'use client';

import { useState } from 'react';
import type { PriceGroup } from '@/content/types';
import { cx } from '@/lib/format';

export function PriceTable({ g }: { g: PriceGroup }) {
  return (
    <div className="overflow-x-auto rounded-md border border-ink-200 bg-ink-0">
      <table className="table-clean min-w-table">
        <thead>
          <tr>
            {g.columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {g.rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j} className={j === 0 ? 'text-ink-950' : 'font-bold text-ink-950'}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PriceTabs({ groups }: { groups: PriceGroup[] }) {
  const [active, setActive] = useState(groups[0]?.id);
  const g = groups.find((x) => x.id === active) || groups[0];
  if (!g) return null;
  return (
    <div>
      <div role="tablist" aria-label="Kategori harga" className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {groups.map((x) => (
          <button
            key={x.id}
            role="tab"
            type="button"
            aria-selected={x.id === g.id}
            onClick={() => setActive(x.id)}
            className={cx(
              'shrink-0 rounded-full border px-4 py-2 text-caption font-semibold transition-colors duration-250',
              x.id === g.id ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200 bg-ink-0 text-ink-950 hover:border-ink-400',
            )}
          >
            {x.tab}
          </button>
        ))}
      </div>
      <div className="mt-6" role="tabpanel">
        <PriceTable g={g} />
        {g.note && <p className="mt-3 text-caption text-ink-500">{g.note}</p>}
      </div>
    </div>
  );
}
