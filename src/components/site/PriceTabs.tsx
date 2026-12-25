'use client';

import { useState } from 'react';
import type { PriceGroup } from '@/content/types';
import { cx } from '@/lib/format';
import { Segmented } from './Segmented';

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
      <Segmented label="Kategori harga" items={groups.map((x) => ({ id: x.id, label: x.tab }))} value={g.id} onChange={setActive} />
      <div key={g.id} className="pop mt-6" role="tabpanel">
        <PriceTable g={g} />
        {g.note && <p className="mt-3 text-caption text-ink-500">{g.note}</p>}
      </div>
    </div>
  );
}
