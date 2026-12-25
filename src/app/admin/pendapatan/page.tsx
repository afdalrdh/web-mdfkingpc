'use client';

import { useState, type FormEvent } from 'react';
import { Loading01 } from '@untitledui/icons';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { api } from '@/components/admin/api';
import { useMe } from '@/components/admin/Me';
import { Field, MuatUlang, Rangka, Stat } from '@/components/admin/ui';
import { useBisnis } from '@/components/admin/useBisnis';
import { Badge } from '@/components/untitled/base';
import { Sel, Tabel, type Kolom } from '@/components/untitled/table';
import { jumlah, tanggalPendek, type Transfer } from '@/lib/bisnis';
import { rupiah } from '@/lib/format';

/** Uang milik orang yang sedang masuk, dan ganti kata sandi. */
export default function Pendapatan() {
  const { d, err, loading, load } = useBisnis();
  const me = useMe();
  const milik = (d?.transfer || []).filter((t) => t.orang === me.nama);
  const belum = milik.filter((t) => !t.lunas);
  const nama = (sumber: string) => {
    const x = d?.transaksi.find((k) => k.id === sumber);
    return x ? { a: x.pelanggan, b: x.tiket } : { a: d?.pengeluaran.find((k) => k.id === sumber)?.nama || '', b: '' };
  };
  const daftar = [...belum, ...milik.filter((t) => t.lunas).sort((a, b) => b.tanggal.localeCompare(a.tanggal))];
  const status = (t: Transfer) => (t.lunas ? <Badge color="green" dot>Diterima {t.tanggal && tanggalPendek(t.tanggal)}</Badge> : <Badge color="amber" dot>Belum ditransfer</Badge>);
  const kolom: Kolom<Transfer>[] = [
    { id: 'dari', label: 'Dari', sort: (t) => nama(t.sumber).a, cell: (t) => <Sel a={nama(t.sumber).a || t.jenis} b={nama(t.sumber).b} /> },
    { id: 'jenis', label: 'Jenis', sort: (t) => t.jenis, cell: (t) => t.jenis },
    { id: 'status', label: 'Status', sort: (t) => (t.lunas ? t.tanggal : ''), cell: status },
    { id: 'jumlah', label: 'Jumlah', kanan: true, sort: (t) => t.jumlah, cell: (t) => <span className="font-medium text-ink-950">{rupiah(t.jumlah)}</span> },
  ];
  return (
    <AdminFrame title="Akun saya" actions={<MuatUlang loading={loading} onClick={() => load(true)} />}>
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {!d ? (
        !err && <Rangka n={3} />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Stat label="Belum ditransfer" value={rupiah(jumlah(belum, (t) => t.jumlah))} tone={belum.length ? 'danger' : undefined} note={`${belum.length} catatan`} />
            <Stat label="Sudah diterima" value={rupiah(jumlah(milik.filter((t) => t.lunas), (t) => t.jumlah))} />
            <Stat label="Bagian servis" value={rupiah(jumlah(milik.filter((t) => t.jenis === 'Bagian teknisi'), (t) => t.jumlah))} note="tanpa ganti sparepart dan antar jemput" />
          </div>
          <Tabel
            label="Pendapatan"
            rows={daftar}
            kunci={(t) => t.id}
            kosong={`Belum ada pendapatan atas nama ${me.nama || 'Anda'}.`}
            kolom={kolom}
            hp={(t) => (
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <Sel a={nama(t.sumber).a || t.jenis} b={t.jenis} />
                <span className="shrink-0 space-y-1 text-right"><span className="tabular block text-body-s font-semibold">{rupiah(t.jumlah)}</span>{status(t)}</span>
              </div>
            )}
          />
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
      <button type="submit" disabled={busy} className="btn-outline">{busy && <Loading01 className="h-4 w-4 animate-spin" />} Ganti kata sandi</button>
    </form>
  );
}
