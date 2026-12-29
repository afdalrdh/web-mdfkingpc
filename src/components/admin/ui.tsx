'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Loading01 as Loader2, Plus, Trash01 as Trash2, X } from '@untitledui/icons';
import { Download01 as Download, RefreshCw01, SearchLg } from '@untitledui/icons';
import { iconBtn } from '@/components/untitled/base';
import { PERUSAHAAN, TEKNISI, jumlah, namaBulan, type Biaya, type SemuaData } from '@/lib/bisnis';
import { cx, rupiah } from '@/lib/format';
import { Notice } from './AdminFrame';
import { MoneyInput } from './Fields';

export function Stat({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'danger' }) {
  return (
    <div className="card min-w-0 px-4 py-3">
      <p className="truncate text-caption font-medium text-ink-500">{label}</p>
      <p className={cx('tabular mt-0.5 truncate font-title text-h3', tone === 'danger' && 'text-red-600')}>{value}</p>
      {note && <p className="mt-0.5 truncate text-caption text-ink-500">{note}</p>}
    </div>
  );
}

export function Kosong({ children }: { children: ReactNode }) {
  return <p className="py-10 text-center text-body-s text-ink-500">{children}</p>;
}

export function Rangka({ n = 4 }: { n?: number }) {
  return (
    <div className="grid animate-pulse grid-cols-2 gap-3 lg:grid-cols-4" role="status" aria-label="Memuat data">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="h-20 rounded-lg bg-ink-200/70" />
      ))}
      <div className="col-span-full h-80 rounded-lg bg-ink-200/70" />
    </div>
  );
}

/** Jendela isian. onSubmit boleh melempar error; pesannya tampil di dalam jendela. */
export function Modal({ title, open, onClose, onSubmit, submit, children, wide, kembali = 'Batal', bahaya }: { title: string; open: boolean; onClose: () => void; onSubmit: () => Promise<void>; submit: string; children: ReactNode; wide?: boolean; kembali?: string; bahaya?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      setErr('');
      el.showModal();
    }
    if (!open && el.open) el.close();
  }, [open]);
  const go = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr('');
    try {
      await onSubmit();
      onClose();
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <dialog ref={ref} onClose={onClose} onCancel={(e) => busy && e.preventDefault()} className={cx('max-h-[92vh] overflow-y-auto rounded-lg bg-ink-0 p-0 text-ink-950 shadow-pop backdrop:bg-black/50', wide ? 'w-[min(94vw,44rem)]' : 'w-[min(94vw,30rem)]')}>
      {open && (
        <form onSubmit={go}>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-ink-200 bg-ink-0 px-5 py-3">
            <h2 className="font-title text-h4">{title}</h2>
            <button type="button" onClick={onClose} disabled={busy} className={iconBtn} aria-label="Tutup">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-4 p-5">{children}</div>
          <div className="sticky bottom-0 space-y-3 border-t border-ink-200 bg-ink-0 px-5 py-3">
            {err && <Notice tone="error">{err}</Notice>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} disabled={busy} className="btn-outline">
                {kembali}
              </button>
              <button type="submit" disabled={busy} className={cx('btn-primary', bahaya && 'bahaya')}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? 'Menyimpan' : submit}
              </button>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block min-w-0">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-caption text-ink-500">{hint}</span>}
    </label>
  );
}

export function daftarOrang(d: SemuaData | null, tambahan: string[] = []) {
  return Array.from(new Set([...(d?.orang || []).map((o) => o.nama), ...TEKNISI, ...(d?.transfer || []).map((t) => t.orang), ...tambahan])).filter((n) => n && n !== PERUSAHAAN);
}
export function daftarTeknisi(d: SemuaData | null, sekarang = '') {
  return Array.from(new Set([...TEKNISI, ...(d?.orang || []).filter((o) => o.peran.includes('teknisi')).map((o) => o.nama), sekarang])).filter(Boolean);
}

/** Pilih siapa yang membayar atau mengerjakan. "Orang lain" membuka isian nama. */
export function PilihOrang({ value, onChange, orang, label, perusahaan }: { value: string; onChange: (v: string) => void; orang: string[]; label: string; perusahaan?: string }) {
  const kenal = value === '' || orang.includes(value) || (perusahaan && value === PERUSAHAAN);
  const [lain, setLain] = useState(!kenal);
  if (lain)
    return (
      <span className="flex gap-1">
        <input className="input" value={value === PERUSAHAAN ? '' : value} onChange={(e) => onChange(e.target.value)} placeholder="Nama orang" aria-label={label} autoFocus required />
        <button type="button" className="px-2 text-ink-500" aria-label="Kembali ke pilihan" onClick={() => { setLain(false); onChange(perusahaan ? PERUSAHAAN : orang[0] || ''); }}>
          <X className="h-4 w-4" />
        </button>
      </span>
    );
  return (
    <select className="input" value={value} aria-label={label} onChange={(e) => (e.target.value === '__lain' ? (onChange(''), setLain(true)) : onChange(e.target.value))}>
      {!perusahaan && value === '' && <option value="">Pilih orang</option>}
      {perusahaan && <option value={PERUSAHAAN}>{perusahaan}</option>}
      {orang.map((o) => (
        <option key={o}>{o}</option>
      ))}
      <option value="__lain">Orang lain…</option>
    </select>
  );
}

/** Daftar sparepart dan ongkos antar jemput sebuah servis. */
export function BiayaServis({ sparepart, antar, onChange, orang }: { sparepart: Biaya[]; antar: Biaya[]; onChange: (v: { sparepart: Biaya[]; antar: Biaya[] }) => void; orang: string[] }) {
  const ubah = (jenis: 'sparepart' | 'antar', list: Biaya[]) => onChange({ sparepart, antar, [jenis]: list });
  const grup = (jenis: 'sparepart' | 'antar', list: Biaya[], judul: string, tambah: string, kosong: string) => (
    <fieldset className="min-w-0">
      <legend className="flex w-full items-center justify-between text-body-s font-semibold">
        <span>{judul}</span>
        <span className="font-normal text-ink-500">{rupiah(jumlah(list, (x) => x.harga))}</span>
      </legend>
      {!list.length && <p className="mt-1 text-caption text-ink-500">{kosong}</p>}
      <div className="mt-2 space-y-2">
        {list.map((b, i) => {
          const set = (p: Partial<Biaya>) => ubah(jenis, list.map((x, k) => (k === i ? { ...x, ...p } : x)));
          return (
            <div key={i} className="grid grid-cols-[1fr_1fr_2.5rem] items-center gap-2 rounded-sm bg-ink-50 p-2 sm:grid-cols-[1.4fr_1fr_1.2fr_2.5rem]">
              {jenis === 'sparepart' && <input className="input col-span-3 sm:col-span-1" value={b.nama} onChange={(e) => set({ nama: e.target.value })} placeholder="Nama sparepart" aria-label="Nama sparepart" />}
              <MoneyInput value={b.harga} onChange={(v) => set({ harga: v })} label={jenis === 'sparepart' ? 'Harga beli sparepart' : 'Ongkos antar jemput'} />
              <span className={cx('min-w-0', jenis === 'antar' && 'sm:col-span-2')}>
                <PilihOrang value={b.oleh} onChange={(v) => set({ oleh: v })} orang={orang} label={jenis === 'sparepart' ? 'Dibayar oleh' : 'Diantar oleh'} perusahaan={jenis === 'sparepart' ? 'Perusahaan' : undefined} />
              </span>
              <button type="button" onClick={() => ubah(jenis, list.filter((_, k) => k !== i))} className="flex h-9 items-center justify-center text-ink-500 hover:text-red-500" aria-label="Hapus baris">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => ubah(jenis, [...list, { nama: '', harga: 0, oleh: jenis === 'sparepart' ? PERUSAHAAN : '' }])} className="mt-2 inline-flex items-center gap-1.5 text-caption font-semibold text-blue-700">
        <Plus className="h-3.5 w-3.5" /> {tambah}
      </button>
    </fieldset>
  );
  return (
    <div className="space-y-5">
      {grup('sparepart', sparepart, 'Sparepart: harga beli dan siapa yang bayar', 'Tambah sparepart', 'Tidak ada. Isi kalau ada komponen yang dibeli.')}
      {grup('antar', antar, 'Antar jemput', 'Tambah antar jemput', 'Tidak ada. Uangnya diberikan ke orang yang mengantar.')}
    </div>
  );
}

/** Cek isian biaya sebelum dikirim. */
export function cekBiaya(b: { sparepart: Biaya[]; antar: Biaya[] }) {
  if (b.antar.some((a) => a.harga > 0 && !a.oleh.trim())) throw new Error('Pilih siapa yang mengantar atau menjemput.');
  if (b.sparepart.some((s) => s.harga > 0 && !s.oleh.trim())) throw new Error('Pilih siapa yang membayar sparepart.');
}

export function Unduh({ nama, baris }: { nama: string; baris: () => (string | number)[][] }) {
  const go = () => {
    // Teks yang diawali = + - @ diberi tanda kutip supaya tidak dibaca Excel sebagai rumus.
    const sel = (v: string | number) => (typeof v === 'number' ? String(v) : `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`);
    const blob = new Blob(['\ufeff' + baris().map((r) => r.map(sel).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${nama}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <button type="button" onClick={go} className="btn-outline">
      <Download className="h-4 w-4 text-ink-400" /> <span>Unduh<span className="hidden sm:inline"> untuk Excel</span></span>
    </button>
  );
}

/** Kotak pencarian. Tekan / dari mana saja untuk mulai mencari. */
export function Cari({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key !== '/' || (e.target as HTMLElement).closest('input,textarea,select,dialog')) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);
  return (
    <span className="relative min-w-0 flex-1 basis-56">
      <SearchLg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      <input ref={ref} type="search" className="input !pl-9 md:!pr-9" placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && onChange('')} />
      {!value && <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-[4px] border border-ink-200 px-1.5 font-sans text-[0.6875rem] text-ink-500 md:block">/</kbd>}
    </span>
  );
}

export function MuatUlang({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={loading} className="btn-outline !px-2.5" aria-label="Muat ulang" title="Ambil data terbaru dari Google Sheets">
      <RefreshCw01 className={cx('h-4 w-4 text-ink-500', loading && 'animate-spin')} />
      <span className="hidden sm:inline">{loading ? 'Memperbarui' : 'Muat ulang'}</span>
    </button>
  );
}

/** Pilihan bulan dari tanggal yang ada datanya. `b` kosong berarti semua waktu. */
export function useBulan(tanggal: string[]) {
  const [b, setB] = useState('');
  const semua = Array.from(new Set(tanggal.map((t) => t.slice(0, 7)))).filter(Boolean).sort().reverse();
  return {
    b,
    pilih: (
      <select className="input !w-auto" value={b} onChange={(e) => setB(e.target.value)} aria-label="Pilih bulan">
        <option value="">Semua waktu</option>
        {semua.map((x) => (
          <option key={x} value={x}>{namaBulan(x)}</option>
        ))}
      </select>
    ),
  };
}
