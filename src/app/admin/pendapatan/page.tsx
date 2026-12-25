'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { api } from '@/components/admin/api';
import { useMe } from '@/components/admin/Me';
import { Field, Kosong, Rangka, Stat } from '@/components/admin/ui';
import { useBisnis } from '@/components/admin/useBisnis';
import { jumlah, tanggalPendek } from '@/lib/bisnis';
import { rupiah } from '@/lib/format';

/** Uang milik orang yang sedang masuk, dan ganti kata sandi. */
export default function Pendapatan() {
  const { d, err } = useBisnis();
  const me = useMe();
  const milik = (d?.transfer || []).filter((t) => t.orang === me.nama);
  const belum = milik.filter((t) => !t.lunas);
  const nama = (sumber: string) => {
    const x = d?.transaksi.find((k) => k.id === sumber);
    return x ? `${x.pelanggan}${x.tiket ? ` (${x.tiket})` : ''}` : d?.pengeluaran.find((k) => k.id === sumber)?.nama || '';
  };
  const daftar = [...belum, ...milik.filter((t) => t.lunas).sort((a, b) => b.tanggal.localeCompare(a.tanggal))];
  return (
    <AdminFrame title="Akun saya">
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {!d ? (
        !err && <Rangka n={3} />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
            <Stat label="Belum ditransfer" value={rupiah(jumlah(belum, (t) => t.jumlah))} tone={belum.length ? 'danger' : undefined} note={`${belum.length} catatan`} />
            <Stat label="Sudah diterima" value={rupiah(jumlah(milik.filter((t) => t.lunas), (t) => t.jumlah))} />
            <Stat label="Bagian servis" value={rupiah(jumlah(milik.filter((t) => t.jenis === 'Bagian teknisi'), (t) => t.jumlah))} note="tanpa ganti sparepart dan antar jemput" />
          </div>
          <section className="card">
            {!daftar.length && <Kosong>Belum ada pendapatan atas nama {me.nama || 'Anda'}.</Kosong>}
            <ul className="divide-y divide-ink-200">
              {daftar.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <span className="min-w-0">
                    <span className="block truncate text-body-s font-semibold">{nama(t.sumber) || t.jenis}</span>
                    <span className="text-caption text-ink-500">{t.jenis}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-body-s font-semibold">{rupiah(t.jumlah)}</span>
                    <span className={t.lunas ? 'text-caption text-green-600' : 'text-caption text-red-500'}>{t.lunas ? `Diterima ${tanggalPendek(t.tanggal)}` : 'Belum ditransfer'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          {me.user && !me.user.startsWith('-') && <Sandi />}
        </div>
      )}
    </AdminFrame>
  );
}

function Sandi() {
  const [f, setF] = useState({ lama: '', baru: '', ulang: '' });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    if (f.baru !== f.ulang) return setNote({ tone: 'error', text: 'Kata sandi baru dan ulangannya tidak sama.' });
    setBusy(true);
    setNote(null);
    try {
      await api('/api/admin/sandi', { method: 'POST', body: JSON.stringify(f) });
      setF({ lama: '', baru: '', ulang: '' });
      setNote({ tone: 'success', text: 'Kata sandi diganti. Perangkat lain otomatis keluar.' });
    } catch (x) {
      setNote({ tone: 'error', text: (x as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const isian = (k: keyof typeof f, label: string, auto: string) => (
    <Field label={label}>
      <input type="password" className="input" autoComplete={auto} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} required minLength={k === 'lama' ? 1 : 8} />
    </Field>
  );
  return (
    <form id="sandi" onSubmit={kirim} className="card max-w-xl scroll-mt-20 space-y-4 p-5">
      <h2 className="font-title text-h4">Ganti kata sandi</h2>
      {isian('lama', 'Kata sandi sekarang', 'current-password')}
      <div className="grid gap-4 sm:grid-cols-2">
        {isian('baru', 'Kata sandi baru (min. 8 karakter)', 'new-password')}
        {isian('ulang', 'Ulangi kata sandi baru', 'new-password')}
      </div>
      {note && <Notice tone={note.tone}>{note.text}</Notice>}
      <button type="submit" disabled={busy} className="btn-dark">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Ganti kata sandi</button>
    </form>
  );
}
