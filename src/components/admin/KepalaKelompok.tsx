'use client';

import { useEffect, useRef, useState } from 'react';
import { Edit01, Trash01 } from '@untitledui/icons';

/** Baris abu-abu di atas item, sama dengan yang tampil di invoice. Namanya dipakai setelah selesai diketik. */
export function KepalaKelompok({ nama, baru, onNama, onHapus }: { nama: string; baru?: boolean; onNama: (v: string) => void; onHapus?: () => void }) {
  const [v, setV] = useState(nama);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => setV(nama), [nama]);
  useEffect(() => {
    if (baru) ref.current?.select();
  }, [baru]);
  const pakai = () => {
    const n = v.trim();
    if (n && n !== nama) onNama(n);
    else setV(nama);
  };
  return (
    <div className="flex h-9 items-center gap-1 rounded-sm bg-ink-100 pl-3 pr-1 focus-within:ring-1 focus-within:ring-blue-500">
      <label className="group/nama flex min-w-0 flex-1 cursor-text items-center gap-1.5">
        <input
          ref={ref}
          className="min-w-0 flex-1 truncate bg-transparent text-body-s font-medium italic text-ink-950 !outline-none placeholder:text-ink-400"
          value={v}
          maxLength={80}
          placeholder="Contoh: Keyboard Rexus Legionare"
          aria-label="Nama perangkat atau kelompok"
          onChange={(e) => setV(e.target.value)}
          onBlur={pakai}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') setV(nama);
          }}
        />
        <Edit01 className="h-3.5 w-3.5 shrink-0 text-ink-400 group-focus-within/nama:hidden" />
      </label>
      {onHapus && (
        <button type="button" onClick={onHapus} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-ink-400 hover:text-red-600" aria-label={`Hapus kelompok ${nama}`}>
          <Trash01 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
