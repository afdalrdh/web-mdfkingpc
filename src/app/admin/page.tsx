'use client';

import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';
import { ChevronRight, Database, FileText, Loader2, RefreshCw, UserPlus } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { useMe } from '@/components/admin/Me';
import { SECTIONS } from '@/components/admin/schemas';
import { statusTone } from '@/components/admin/types';
import { Kosong, Rangka, Stat } from '@/components/admin/ui';
import { useBisnis } from '@/components/admin/useBisnis';
import { hariIni, jumlah, namaBulan, nomor, punyaInvoice, saldo, selisihHari, sla, tanggalPendek, type SemuaData, type Tiket } from '@/lib/bisnis';
import { cx, rupiah } from '@/lib/format';

export default function Dashboard() {
  const { d, loading, err, load, kirim } = useBisnis();
  const me = useMe();
  const uang = me.bisa('keuangan');
  return (
    <AdminFrame
      title="Dashboard"
      actions={
        <button type="button" onClick={() => load(true)} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200" aria-label="Muat ulang">
          <RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} />
        </button>
      }
    >
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {!d ? (
        !err && <Rangka />
      ) : (
        <div className="space-y-6">
          <Persiapan d={d} kirim={kirim} />
          {uang && d.siap !== false && <Uang d={d} />}
          {me.bisa('tiket') && (
            <div className={cx('grid gap-5', 'lg:grid-cols-2')}>
              <Tindakan d={d} uang={uang} />
              {uang ? <Teknisi d={d} /> : <TugasSaya d={d} nama={me.nama} />}
            </div>
          )}
          {uang && d.siap !== false && (
            <div className="grid gap-5 lg:grid-cols-2">
              <PerBulan d={d} />
              <Kategori d={d} />
            </div>
          )}
          {me.bisa('konten') && !uang && <Pintasan />}
        </div>
      )}
    </AdminFrame>
  );
}

function Kotak({ judul, kanan, children }: { judul: string; kanan?: ReactNode; children: ReactNode }) {
  return (
    <section className="card min-w-0 p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-title text-h4">{judul}</h2>
        {kanan}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Langkah awal yang belum selesai. Hilang sendiri setelah beres. */
function Persiapan({ d, kirim }: { d: SemuaData; kirim: (a: string) => Promise<Record<string, unknown>> }) {
  const me = useMe();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  if (!me.bisa('akun')) return null;
  if (d.siap === false)
    return (
      <Notice tone="warn">
        <b>Satu langkah lagi:</b> pasang file <b>Bisnis.gs</b> di Apps Script supaya akun, keuangan, dan dashboard aktif. Langkahnya ada di PANDUAN-ADMIN.md bagian 1. Tiket dan invoice sudah bisa dipakai.
      </Notice>
    );
  const impor = async () => {
    setBusy(true);
    setNote(null);
    try {
      const r = await kirim('impor');
      setNote({ tone: 'success', text: `${r.transaksi} transaksi dan ${r.pengeluaran} pengeluaran sudah masuk. Periksa di menu Keuangan.` });
    } catch (e) {
      setNote({ tone: 'error', text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {!d.orang.length && (
        <Link href="/admin/akun" className="card flex items-center gap-4 border-ink-950 p-5">
          <UserPlus className="h-6 w-6 shrink-0" />
          <span className="flex-1">
            <span className="block font-title text-h4">Buat akun untuk tim</span>
            <span className="text-body-s text-ink-500">Anda masih masuk memakai PIN. PIN berhenti berlaku setelah akun super admin dibuat.</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0" />
        </Link>
      )}
      {!d.diimpor && (
        <div className="card flex flex-wrap items-center gap-4 p-5">
          <Database className="h-6 w-6 shrink-0" />
          <div className="min-w-0 flex-1 basis-64">
            <p className="font-title text-h4">Salin data cashflow lama</p>
            <p className="text-body-s text-ink-500">Transaksi, talangan, dan pengeluaran dari sheet MDFKING CASHFLOW disalin satu kali. Sheet lama tidak diubah.</p>
          </div>
          <button type="button" onClick={impor} disabled={busy} className="btn-dark">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? 'Menyalin' : 'Salin sekarang'}
          </button>
        </div>
      )}
      {note && <Notice tone={note.tone}>{note.text}</Notice>}
    </>
  );
}

function Uang({ d }: { d: SemuaData }) {
  const lunas = useMemo(() => d.transaksi.filter((x) => x.status === 'Lunas'), [d]);
  const bulan = useMemo(() => Array.from(new Set([hariIni().slice(0, 7), ...lunas.map((x) => x.tanggal.slice(0, 7))])).sort().reverse(), [lunas]);
  const [pilih, setPilih] = useState('');
  const isi = lunas.filter((x) => !pilih || x.tanggal.startsWith(pilih));
  const s = saldo(d);
  const belum = d.transfer.filter((t) => !t.lunas);
  const harus = jumlah(belum, (t) => t.jumlah);
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-title text-h4">Keuangan</h2>
        <select className="input !w-auto !py-1.5" value={pilih} onChange={(e) => setPilih(e.target.value)} aria-label="Pilih bulan">
          <option value="">Semua waktu</option>
          {bulan.map((b) => (
            <option key={b} value={b}>{namaBulan(b)}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat label="Pemasukan" value={rupiah(jumlah(isi, (x) => x.pemasukan))} note={`${isi.length} pembayaran`} />
        <Stat label="Laba bersih" value={rupiah(jumlah(isi, (x) => x.laba))} note="sebelum bagi hasil" />
        <Stat label="Kas saat ini" value={rupiah(s.kas)} tone={s.kas < s.talangan ? 'danger' : undefined} note={s.talangan ? `belum dikurangi talangan ${rupiah(s.talangan)}` : 'setelah pengeluaran'} />
        <Stat label="Harus ditransfer" value={rupiah(harus)} tone={harus ? 'danger' : undefined} note={<Link href="/admin/keuangan?t=transfer" className="font-semibold text-blue-700 underline">Lihat rincian</Link>} />
      </div>
    </section>
  );
}

function Tindakan({ d, uang }: { d: SemuaData; uang: boolean }) {
  const now = hariIni();
  const lunas = new Set(d.transaksi.filter((x) => x.status === 'Lunas').flatMap((x) => x.tiket.split(/,\s*/)));
  const aktif = d.tiket.filter((t) => nomor(t.status) < 4 && !lunas.has(t.id));
  const umur = (t: Tiket) => (t.masuk ? selisihHari(t.masuk, now) : 0);
  const telat = aktif.filter((t) => sla(t)?.telat);
  const baru = aktif.filter((t) => !t.status && umur(t) <= 3);
  const lama = aktif.filter((t) => !telat.includes(t) && !baru.includes(t) && nomor(t.status) < 3 && umur(t) > 3);
  const tagih = d.tiket.filter((t) => nomor(t.status) >= 4 && punyaInvoice(t) && !lunas.has(t.id));
  const tutup = d.tiket.filter((t) => lunas.has(t.id) && nomor(t.status) < 5);
  const rows: { teks: string; tiket: Tiket[]; tag: string; tone: string }[] = [
    { teks: 'Pesanan baru, belum diterima', tiket: baru, tag: 'Terima', tone: 'bg-blue-50 text-blue-700' },
    { teks: 'Lewat batas 4 hari pengerjaan', tiket: telat, tag: 'Kejar', tone: 'bg-red-50 text-red-700' },
    { teks: 'Pesanan lama yang belum jalan', tiket: lama, tag: 'Hubungi', tone: 'bg-red-50 text-red-700' },
    ...(d.siap === false ? [] : [
      { teks: 'Selesai, belum dibayar', tiket: tagih, tag: uang ? 'Tagih' : 'Ingatkan', tone: 'bg-ink-100 text-ink-800' },
      { teks: 'Sudah lunas, status belum ditutup', tiket: tutup, tag: 'Tutup', tone: 'bg-ink-100 text-ink-800' },
    ]),
  ].filter((r) => r.tiket.length);
  return (
    <Kotak judul="Perlu tindakan">
      {!rows.length && <Kosong>Semua beres. Tidak ada yang tertunda.</Kosong>}
      <ul className="divide-y divide-ink-200">
        {rows.map((r) => (
          <li key={r.teks} className="py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-body-s font-semibold">
                {r.tiket.length} · {r.teks}
              </p>
              <span className={cx('shrink-0 rounded-full px-2.5 py-1 text-caption font-semibold', r.tone)}>{r.tag}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {r.tiket.slice(0, 6).map((t) => (
                <Link key={t.id} href={`/admin/invoice/${t.id}`} title={`${t.nama} · ${t.perangkat}`} className="rounded-sm border border-ink-200 px-2 py-1 text-caption hover:border-ink-950">
                  {t.id} <span className="text-ink-500">{t.nama.trim().split(' ')[0]}</span>
                </Link>
              ))}
              {r.tiket.length > 6 && <Link href="/admin/tiket" className="px-1 py-1 text-caption text-blue-700 underline">+{r.tiket.length - 6} lagi</Link>}
            </div>
          </li>
        ))}
      </ul>
    </Kotak>
  );
}

function Teknisi({ d }: { d: SemuaData }) {
  const lunas = d.transaksi.filter((x) => x.status === 'Lunas' && x.teknisi);
  const list = Array.from(new Set([...lunas.map((x) => x.teknisi), ...d.tiket.map((t) => t.teknisi)]))
    .filter(Boolean)
    .map((n) => ({
      n,
      selesai: lunas.filter((x) => x.teknisi === n).length,
      jalan: d.tiket.filter((t) => t.teknisi === n && nomor(t.status) < 4).length,
      dapat: jumlah(lunas.filter((x) => x.teknisi === n), (x) => x.bagian.teknisi),
      utang: jumlah(d.transfer.filter((t) => t.orang === n && !t.lunas), (t) => t.jumlah),
    }))
    .sort((a, b) => b.dapat - a.dapat);
  return (
    <Kotak judul="Teknisi">
      {!list.length && <Kosong>Belum ada data.</Kosong>}
      <ul className="divide-y divide-ink-200">
        {list.map((t) => (
          <li key={t.n} className="flex items-center justify-between gap-3 py-3">
            <div>
              <p className="text-body-s font-semibold">{t.n}</p>
              <p className="text-caption text-ink-500">
                {t.selesai} dibayar{t.jalan > 0 && ` · ${t.jalan} sedang dikerjakan`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-body-s font-semibold">{rupiah(t.dapat)}</p>
              <p className={cx('text-caption', t.utang ? 'text-red-500' : 'text-ink-500')}>{t.utang ? `belum ditransfer ${rupiah(t.utang)}` : 'semua sudah ditransfer'}</p>
            </div>
          </li>
        ))}
      </ul>
    </Kotak>
  );
}

function TugasSaya({ d, nama }: { d: SemuaData; nama: string }) {
  const list = d.tiket.filter((t) => t.teknisi === nama && nomor(t.status) < 5).sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9'));
  const belum = jumlah(d.transfer.filter((t) => t.orang === nama && !t.lunas), (t) => t.jumlah);
  return (
    <Kotak judul="Tugas saya" kanan={<Link href="/admin/pendapatan" className="text-caption font-semibold text-blue-700 underline">Belum ditransfer {rupiah(belum)}</Link>}>
      {!list.length && <Kosong>Tidak ada tiket atas nama Anda. Ambil dari menu Tiket.</Kosong>}
      <ul className="divide-y divide-ink-200">
        {list.map((t) => (
          <li key={t.id}>
            <Link href={`/admin/invoice/${t.id}`} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block truncate text-body-s font-semibold">{t.perangkat}</span>
                <span className="block truncate text-caption text-ink-500">{t.id} · {t.nama} · {t.kendala}</span>
              </span>
              <span className={cx('shrink-0 rounded-full px-2 py-0.5 text-caption font-semibold', statusTone(t.status))}>{sla(t)?.teks || t.status || 'Baru'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Kotak>
  );
}

function PerBulan({ d }: { d: SemuaData }) {
  const lunas = d.transaksi.filter((x) => x.status === 'Lunas');
  const bulan = Array.from(new Set(lunas.map((x) => x.tanggal.slice(0, 7)))).sort().slice(-6);
  const data = bulan.map((b) => {
    const l = lunas.filter((x) => x.tanggal.startsWith(b));
    return { b, n: l.length, masuk: jumlah(l, (x) => x.pemasukan), laba: jumlah(l, (x) => x.laba) };
  });
  const max = Math.max(1, ...data.map((x) => x.masuk));
  return (
    <Kotak
      judul="Per bulan"
      kanan={
        <span className="flex gap-3 text-caption text-ink-500">
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-ink-300" /> Pemasukan</span>
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Laba</span>
        </span>
      }
    >
      {!data.length && <Kosong>Belum ada pembayaran yang dicatat.</Kosong>}
      <ul className="space-y-4">
        {data.map((x) => (
          <li key={x.b}>
            <p className="flex justify-between text-caption">
              <span className="font-semibold">{namaBulan(x.b)} <span className="font-normal text-ink-500">· {x.n} servis</span></span>
              <span className="text-ink-500">{rupiah(x.masuk)} · laba <b className="text-ink-950">{rupiah(x.laba)}</b></span>
            </p>
            <div className="relative mt-1.5 h-3 overflow-hidden rounded-full bg-ink-100">
              <div className="absolute inset-y-0 left-0 rounded-full bg-ink-300" style={{ width: `${(x.masuk / max) * 100}%` }} />
              <div className="absolute inset-y-0 left-0 rounded-full bg-blue-500" style={{ width: `${(Math.max(0, x.laba) / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Kotak>
  );
}

function Kategori({ d }: { d: SemuaData }) {
  const n = new Map<string, number>();
  d.tiket.forEach((t) => n.set(t.kategori || 'Lainnya', (n.get(t.kategori || 'Lainnya') || 0) + 1));
  const list = Array.from(n).sort((a, b) => b[1] - a[1]);
  const max = list[0]?.[1] || 1;
  return (
    <Kotak judul="Pesanan per layanan">
      <ul className="space-y-4">
        {list.map(([k, v]) => (
          <li key={k}>
            <p className="flex justify-between text-caption"><span className="font-semibold">{k}</span><span className="text-ink-500">{v} pesanan</span></p>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-ink-100"><div className="h-full rounded-full bg-ink-950" style={{ width: `${(v / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
      {d.tiket[0]?.masuk && <p className="mt-4 text-caption text-ink-500">Pesanan terakhir masuk {tanggalPendek(d.tiket[0].masuk)}.</p>}
    </Kotak>
  );
}

function Pintasan() {
  return (
    <section>
      <h2 className="mb-3 font-title text-h4">Ubah website</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <Link key={s.id} href={`/admin/konten?b=${s.id}`} className="card flex items-start gap-3 p-4 transition-colors hover:border-ink-400">
            <s.icon className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              <span className="block text-body-s font-semibold">{s.label}</span>
              <span className="block text-caption text-ink-500">{s.desc}</span>
            </span>
          </Link>
        ))}
        <a href="/" target="_blank" className="card flex items-center gap-3 p-4 text-body-s font-semibold"><FileText className="h-5 w-5" /> Lihat website</a>
      </div>
    </section>
  );
}
