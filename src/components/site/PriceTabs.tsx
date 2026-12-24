'use client';

import { useState } from 'react';
import type { PriceGroup } from '@/content/types';
import { cx } from '@/lib/format';

export function PriceTable({ g }: { g: PriceGroup }) {
  return (
    <div className="overflow-x-auto rounded-md bg-card ring-1 ring-inset ring-ink-200/70">
      <table className={cx('table-clean', g.columns.length > 2 && 'min-w-table')}>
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
      <div role="tablist" aria-label="Kategori harga" className="seg">
        {groups.map((x) => (
          <button
            key={x.id}
            role="tab"
            type="button"
            aria-selected={x.id === g.id}
            onClick={() => setActive(x.id)}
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
