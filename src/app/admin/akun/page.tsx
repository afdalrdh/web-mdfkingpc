'use client';

import { useCallback, useEffect, useState } from 'react';
import { Edit01, Loading01, Plus, RefreshCw01, Trash01, UserPlus01 } from '@untitledui/icons';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { api, forgetAll } from '@/components/admin/api';
import { Toggle } from '@/components/admin/Fields';
import { useMe } from '@/components/admin/Me';
import { useFeedback } from '@/components/admin/feedback';
import { Field, Modal } from '@/components/admin/ui';
import { Badge, Inisial, MenuAksi } from '@/components/untitled/base';
import { Sel, Tabel, type Kolom } from '@/components/untitled/table';
import type { AkunInfo } from '@/lib/bisnis';
import { cx } from '@/lib/format';
import { ROLES, type Role } from '@/lib/roles';

interface Isi { user: string; nama: string; peran: Role[]; aktif: boolean; password: string }
const AWAL: [string, Role][] = [['Afdal', 'super'], ['Uput', 'finance'], ['Iyan', 'website'], ['Fadil', 'teknisi'], ['Sadik', 'teknisi'], ['Pai', 'teknisi']];

/** Kata sandi awal yang mudah diketik di HP. Huruf yang mirip (l, 1, o, 0) tidak dipakai. */
function acak() {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint32Array(10)), (n) => a[n % a.length]).join('').replace(/^(.{5})/, '$1-');
}

export default function Akun() {
  const me = useMe();
  const { tanya, pesan } = useFeedback();
  const [akun, setAkun] = useState<AkunInfo[] | null>(null);
  const [err, setErr] = useState('');
  const [form, setForm] = useState<(Isi & { baru: boolean }) | null>(null);
  const [riwayat, setRiwayat] = useState<{ waktu: string; siapa: string; ket: string }[] | null>(null);
  const [memuat, setMemuat] = useState(false);

  const load = useCallback(async () => {
    setErr('');
    try {
      setAkun((await api<{ akun: AkunInfo[] }>('/api/admin/akun')).akun);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const bukaRiwayat = async () => {
    setMemuat(true);
    try {
      setRiwayat((await api<{ riwayat: { waktu: string; siapa: string; ket: string }[] }>('/api/admin/akun?riwayat=1')).riwayat);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setMemuat(false);
    }
  };
  const simpan = async () => {
    if (!form!.peran.length) throw new Error('Pilih minimal satu role.');
    await api('/api/admin/akun', { method: 'POST', body: JSON.stringify({ akun: [{ ...form, password: form!.password || undefined }], baru: form!.baru }) });
    if (form!.user === me.user) {
      forgetAll();
      window.location.href = form!.password ? '/admin/masuk' : '/admin/akun';
      return;
    }
    await load();
    pesan({ teks: `Akun ${form!.nama} tersimpan.` });
  };
  const hapus = async (a: AkunInfo) => {
    if (!(await tanya({ judul: `Hapus akun ${a.nama}?`, isi: 'Orangnya tidak bisa masuk lagi. Catatan pekerjaannya tetap ada.', tombol: 'Hapus akun', bahaya: true }))) return;
    try {
      await api(`/api/admin/akun?user=${encodeURIComponent(a.user)}`, { method: 'DELETE' });
      await load();
      pesan({ teks: `Akun ${a.nama} dihapus.` });
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const buka = (a: AkunInfo) => setForm({ user: a.user, nama: a.nama, peran: a.peran, aktif: a.aktif, password: '', baru: false });
  const aksi = (a: AkunInfo) => <MenuAksi label={`Aksi akun ${a.nama}`} items={[{ label: 'Ubah atau ganti kata sandi', icon: Edit01, onAction: () => buka(a) }, a.user !== me.user && { label: 'Hapus', icon: Trash01, danger: true, onAction: () => hapus(a) }]} />;
  const kolom: Kolom<AkunInfo>[] = [
    { id: 'nama', label: 'Nama', sort: (a) => a.nama, cell: (a) => <span className="flex items-center gap-3"><Inisial nama={a.nama} /><Sel a={a.nama} b={`@${a.user}`} /></span> },
    { id: 'peran', label: 'Role', sort: (a) => a.peran.join(), cell: (a) => <span className="flex flex-wrap gap-1">{a.peran.map((p) => <Badge key={p} color={p === 'super' ? 'purple' : p === 'finance' ? 'green' : p === 'website' ? 'amber' : 'blue'}>{ROLES[p]?.label}</Badge>)}</span> },
    { id: 'aktif', label: 'Status', sort: (a) => (a.aktif ? 0 : 1), cell: (a) => <Badge color={a.aktif ? 'green' : 'gray'} dot>{a.aktif ? 'Aktif' : 'Nonaktif'}</Badge> },
    { id: 'aksi', label: '', lebar: 'w-12', kanan: true, cell: aksi },
  ];

  return (
    <AdminFrame
      title="Akun & riwayat"
      actions={akun && akun.length > 0 ? <button type="button" onClick={() => setForm({ user: '', nama: '', peran: ['teknisi'], aktif: true, password: acak(), baru: true })} className="btn-primary"><Plus className="h-4 w-4" /> <span className="hidden sm:inline">Tambah akun</span></button> : undefined}
    >
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {!akun ? (
        !err && <div className="h-64 animate-pulse rounded-lg bg-ink-200/70" />
      ) : !akun.length ? (
        <Perdana />
      ) : (
        <div className="space-y-6">
          <Tabel
            label="Daftar akun"
            rows={akun}
            kolom={kolom}
            kunci={(a) => a.user}
            onBuka={buka}
            redup={(a) => !a.aktif}
            hp={(a) => (
              <div className="flex items-center gap-3 py-3 pl-4 pr-2">
                <Inisial nama={a.nama} />
                <span className="min-w-0 flex-1"><Sel a={a.nama} b={`@${a.user} · ${a.peran.map((p) => ROLES[p]?.label).join(', ')}`} /></span>
                {aksi(a)}
              </div>
            )}
          />

          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="font-title text-h4">Riwayat perubahan</h2>
                <p className="text-caption text-ink-500">Siapa mengubah apa, 100 catatan terakhir.</p>
              </div>
              <button type="button" onClick={bukaRiwayat} disabled={memuat} className="btn-outline">
                {memuat ? <Loading01 className="h-4 w-4 animate-spin" /> : <RefreshCw01 className="h-4 w-4 text-ink-400" />} {riwayat ? 'Perbarui' : 'Tampilkan'}
              </button>
            </div>
            {riwayat && (
              <Tabel
                label="Riwayat perubahan"
                rows={riwayat.map((r, i) => ({ ...r, i: String(i) }))}
                kunci={(r) => r.i}
                kosong="Belum ada perubahan."
                kolom={[
                  { id: 'waktu', label: 'Waktu', lebar: 'w-44', cell: (r) => <span className="tabular whitespace-nowrap">{r.waktu}</span> },
                  { id: 'siapa', label: 'Siapa', lebar: 'w-40', sort: (r) => r.siapa, cell: (r) => <span className="font-medium text-ink-950">{r.siapa}</span> },
                  { id: 'ket', label: 'Perubahan', cell: (r) => <span className="break-words">{r.ket}</span> },
                ]}
                hp={(r) => <p className="px-4 py-3 text-body-s"><b className="font-semibold">{r.siapa}</b> {r.ket}<span className="block text-caption text-ink-500">{r.waktu}</span></p>}
              />
            )}
          </section>
        </div>
      )}

      <Modal title={form?.baru ? 'Tambah akun' : `Ubah akun ${form?.nama || ''}`} open={Boolean(form)} onClose={() => setForm(null)} onSubmit={simpan} submit={form?.baru ? 'Buat akun' : 'Simpan'}>
        {form && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama" hint={form.baru ? undefined : 'Jika diganti, catatan lama tetap memakai nama lama.'}>
                <input className="input" value={form.nama} required maxLength={40} onChange={(e) => setForm({ ...form, nama: e.target.value, user: form.baru ? e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 20) : form.user })} />
              </Field>
              <Field label="Username untuk masuk">
                <input className="input" value={form.user} required disabled={!form.baru} pattern="[a-z0-9._]{2,20}" title="Huruf kecil dan angka, 2–20 karakter" autoCapitalize="none" onChange={(e) => setForm({ ...form, user: e.target.value.toLowerCase() })} />
              </Field>
            </div>
            <PilihRole peran={form.peran} onChange={(peran) => setForm({ ...form, peran })} />
            <Field label={form.baru ? 'Kata sandi awal' : 'Kata sandi baru (kosongkan kalau tidak diganti)'} hint="Salin dan kirim langsung ke orangnya. Setelah disimpan tidak bisa dilihat lagi.">
              <input className="input font-mono" value={form.password} autoComplete="off" onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </Field>
            {!form.baru && (
              <div className="flex items-center justify-between gap-3 text-body-s">
                <span>Akun aktif</span>
                <Toggle on={form.aktif} onChange={(v) => setForm({ ...form, aktif: v })} label="Akun aktif" />
              </div>
            )}
          </>
        )}
      </Modal>
    </AdminFrame>
  );
}

function PilihRole({ peran, onChange }: { peran: Role[]; onChange: (p: Role[]) => void }) {
  return (
    <fieldset>
      <legend className="label">Role (boleh lebih dari satu)</legend>
      <div className="space-y-2">
        {(Object.keys(ROLES) as Role[]).map((r) => (
          <label key={r} className={cx('flex cursor-pointer items-start gap-3 rounded-sm border px-3 py-2', peran.includes(r) ? 'border-ink-950' : 'border-ink-200')}>
            <input type="checkbox" className="mt-1" checked={peran.includes(r)} onChange={(e) => onChange(e.target.checked ? [...peran, r] : peran.filter((x) => x !== r))} />
            <span>
              <span className="block text-body-s font-semibold">{ROLES[r].label}</span>
              <span className="block text-caption text-ink-500">{ROLES[r].desc}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Pembuatan akun pertama: enam orang sekaligus, tinggal salin kata sandinya. */
function Perdana() {
  const [list, setList] = useState<Isi[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [salin, setSalin] = useState(false);
  useEffect(() => setList(AWAL.map(([nama, r]) => ({ user: nama.toLowerCase(), nama, peran: [r], aktif: true, password: acak() }))), []);
  const set = (i: number, p: Partial<Isi>) => {
    setSalin(false);
    setList((l) => l.map((x, k) => (k === i ? { ...x, ...p } : x)));
  };
  const copy = async () => {
    await navigator.clipboard.writeText(list.map((a) => `${a.nama} (${ROLES[a.peran[0]].label})\nUsername: ${a.user}\nKata sandi: ${a.password}`).join('\n\n') + `\n\nMasuk di: ${window.location.origin}/admin`);
    setSalin(true);
  };
  const buat = async () => {
    setBusy(true);
    setErr('');
    try {
      await api('/api/admin/akun', { method: 'POST', body: JSON.stringify({ akun: list, baru: true }) });
      forgetAll();
      window.location.href = '/admin/masuk';
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <section className="card">
      <div className="p-5">
        <h2 className="flex items-center gap-2 font-title text-h4"><UserPlus01 className="h-5 w-5" /> Buat akun tim</h2>
        <p className="mt-1 text-body-s text-ink-500">Kata sandi sudah dibuatkan dan boleh diganti. Salin dulu semuanya, karena setelah disimpan tidak bisa dilihat lagi. Masing-masing orang bisa menggantinya sendiri setelah masuk.</p>
      </div>
      <ul className="divide-y divide-ink-200 border-y border-ink-200">
        {list.map((a, i) => (
          <li key={i} className="grid grid-cols-2 gap-3 px-5 py-3 lg:grid-cols-[1fr_1fr_1.2fr_1.2fr_2.5rem] lg:items-end">
            <Field label="Nama"><input className="input" value={a.nama} onChange={(e) => set(i, { nama: e.target.value })} /></Field>
            <Field label="Username"><input className="input" value={a.user} autoCapitalize="none" onChange={(e) => set(i, { user: e.target.value.toLowerCase() })} /></Field>
            <Field label="Role"><select className="input" value={a.peran[0]} onChange={(e) => set(i, { peran: [e.target.value as Role] })}>{(Object.keys(ROLES) as Role[]).map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}</select></Field>
            <Field label="Kata sandi"><input className="input font-mono" value={a.password} autoComplete="off" onChange={(e) => set(i, { password: e.target.value })} /></Field>
            <button type="button" onClick={() => setList((l) => l.filter((_, k) => k !== i))} className="flex h-9 items-center justify-center text-ink-500 hover:text-red-500" aria-label={`Hapus ${a.nama}`}><Trash01 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <div className="space-y-3 p-5">
        {err && <Notice tone="error">{err}</Notice>}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={copy} className="btn-outline">{salin ? 'Tersalin' : '1. Salin semua kata sandi'}</button>
          <button type="button" onClick={buat} disabled={busy || !salin} className="btn-primary" title={salin ? undefined : 'Salin kata sandinya dulu'}>{busy && <Loading01 className="h-4 w-4 animate-spin" />} 2. Buat {list.length} akun</button>
        </div>
        <p className="text-caption text-ink-500">Setelah ini Anda diminta masuk lagi dengan akun super admin, dan PIN tidak berlaku.</p>
      </div>
    </section>
  );
}
