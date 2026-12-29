'use client';

import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Database01, LinkExternal01, Loading01, UserPlus01 } from '@untitledui/icons';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { useMe } from '@/components/admin/Me';
import { SECTIONS } from '@/components/admin/schemas';
import { Kosong, MuatUlang, Rangka, Stat } from '@/components/admin/ui';
import { useBisnis } from '@/components/admin/useBisnis';
import { batal, hariIni, jumlah, namaBulan, nomor, punyaInvoice, saldo, selisihHari, sla, tanggalPendek, type SemuaData, type Tiket } from '@/lib/bisnis';
import { Badge, Inisial, StatusServis, type Warna } from '@/components/untitled/base';
import { Sel, Tabel, type Kolom } from '@/components/untitled/table';
import { rupiah } from '@/lib/format';

export default function Dashboard() {
  const { d, loading, err, load, kirim } = useBisnis();
  const me = useMe();
  const uang = me.bisa('keuangan');
  return (
    <AdminFrame
      title="Dashboard"
      actions={<MuatUlang loading={loading} onClick={() => load(true)} />}
    >
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {!d ? (
        !err && <Rangka />
      ) : (
        <div className="space-y-6">
          <Persiapan d={d} kirim={kirim} />
          {uang && d.siap !== false && <Uang d={d} />}
          {me.bisa('tiket') && (
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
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

function Judul({ children, kanan }: { children: ReactNode; kanan?: ReactNode }) {
  return (
    <div className="mb-2.5 flex min-h-6 items-center justify-between gap-3">
      <h2 className="font-title text-h4">{children}</h2>
      {kanan}
    </div>
  );
}

function Kotak({ judul, kanan, children }: { judul: string; kanan?: ReactNode; children: ReactNode }) {
  return (
    <section className="card min-w-0 p-4">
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
        <Link href="/admin/akun" className="card flex items-center gap-4 p-4">
          <UserPlus01 className="h-5 w-5 shrink-0" />
          <span className="flex-1">
            <span className="block font-title text-h4">Buat akun untuk tim</span>
            <span className="text-body-s text-ink-500">Anda masih masuk memakai PIN. PIN berhenti berlaku setelah akun super admin dibuat.</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0" />
        </Link>
      )}
      {!d.diimpor && (
        <div className="card flex flex-wrap items-center gap-4 p-4">
          <Database01 className="h-5 w-5 shrink-0" />
          <div className="min-w-0 flex-1 basis-64">
            <p className="font-title text-h4">Salin data cashflow lama</p>
            <p className="text-body-s text-ink-500">Transaksi, talangan, dan pengeluaran dari sheet MDFKING CASHFLOW disalin satu kali. Sheet lama tidak diubah.</p>
          </div>
          <button type="button" onClick={impor} disabled={busy} className="btn-dark">
            {busy && <Loading01 className="h-4 w-4 animate-spin" />} {busy ? 'Menyalin' : 'Salin sekarang'}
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
        <select className="input !w-auto" value={pilih} onChange={(e) => setPilih(e.target.value)} aria-label="Pilih bulan">
          <option value="">Semua waktu</option>
          {bulan.map((b) => (
            <option key={b} value={b}>{namaBulan(b)}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Pemasukan" value={rupiah(jumlah(isi, (x) => x.pemasukan))} note={`${isi.length} pembayaran`} />
        <Stat label="Laba bersih" value={rupiah(jumlah(isi, (x) => x.laba))} note="sebelum bagi hasil" />
        <Stat label="Kas saat ini" value={rupiah(s.kas)} tone={s.kas < s.talangan ? 'danger' : undefined} note={s.talangan ? `belum dikurangi talangan ${rupiah(s.talangan)}` : 'setelah pengeluaran'} />
        <Stat label="Harus ditransfer" value={rupiah(harus)} tone={harus ? 'danger' : undefined} note={<Link href="/admin/keuangan?t=transfer" className="font-semibold text-blue-700 hover:underline">Lihat rincian</Link>} />
      </div>
    </section>
  );
}

interface Tugas { t: Tiket; urut: number; apa: string; warna: Warna; tombol: string }

function Tindakan({ d, uang }: { d: SemuaData; uang: boolean }) {
  const router = useRouter();
  const now = hariIni();
  const rows = useMemo(() => {
    const lunas = new Set(d.transaksi.filter((x) => x.status === 'Lunas').flatMap((x) => x.tiket.split(/,\s*/)));
    const umur = (t: Tiket) => (t.masuk ? selisihHari(t.masuk, now) : 0);
    const cek = (t: Tiket): Tugas | null => {
      if (batal(t)) return null;
      const n = nomor(t.status);
      if (n < 4 && !lunas.has(t.id)) {
        if (sla(t)?.telat) return { t, urut: 0, apa: 'Lewat batas 4 hari', warna: 'red', tombol: 'Kejar pengerjaan' };
        if (!t.status && umur(t) <= 3) return { t, urut: 1, apa: 'Pesanan baru', warna: 'blue', tombol: 'Terima pesanan' };
        if (n < 3 && umur(t) > 3) return { t, urut: 3, apa: 'Belum jalan', warna: 'amber', tombol: 'Hubungi pelanggan' };
      } else if (d.siap !== false && n >= 4 && punyaInvoice(t) && !lunas.has(t.id)) return { t, urut: 2, apa: 'Belum dibayar', warna: 'amber', tombol: uang ? 'Tagih pembayaran' : 'Ingatkan finance' };
      else if (d.siap !== false && lunas.has(t.id) && n < 5) return { t, urut: 4, apa: 'Lunas, belum ditutup', warna: 'gray', tombol: 'Tutup tiket' };
      return null;
    };
    return (d.tiket.map(cek).filter(Boolean) as Tugas[]).sort((a, b) => a.urut - b.urut);
  }, [d, uang, now]);
  const jenis = Array.from(new Map(rows.map((r) => [r.apa, r])).values());
  const [apa, setApa] = useState('');
  const url = (r: Tugas) => `/admin/invoice/${r.t.id}`;
  const kolom: Kolom<Tugas>[] = [
    { id: 'apa', label: 'Masalah', cell: (r) => <Badge color={r.warna} dot>{r.apa}</Badge> },
    { id: 'tiket', label: 'Tiket', cell: (r) => <Link href={url(r)} className="whitespace-nowrap font-medium text-ink-950 hover:underline">{r.t.id}</Link> },
    { id: 'siapa', label: 'Pelanggan', cell: (r) => <span className="block max-w-[14rem]"><Sel a={r.t.nama} b={r.t.perangkat} /></span> },
    { id: 'teknisi', label: 'Teknisi', mulai: 'xl', cell: (r) => r.t.teknisi || '-' },
    { id: 'masuk', label: 'Masuk', mulai: 'xl', kanan: true, cell: (r) => tanggalPendek(r.t.masuk) },
    { id: 'saran', label: 'Yang perlu dilakukan', mulai: '2xl', cell: (r) => r.tombol },
  ];
  return (
    <section className="min-w-0">
      <Judul>Perlu tindakan</Judul>
      <Tabel
        key={apa}
        label="Perlu tindakan"
        rows={rows.filter((r) => !apa || r.apa === apa)}
        kolom={kolom}
        kunci={(r) => r.t.id}
        perHalaman={10}
        onBuka={(r) => router.push(url(r))}
        kosong="Semua beres. Tidak ada yang tertunda."
        atas={
          jenis.length > 1 && (
            <select className="input !w-auto" value={apa} onChange={(e) => setApa(e.target.value)} aria-label="Saring masalah">
              <option value="">Semua masalah ({rows.length})</option>
              {jenis.map((j) => <option key={j.apa} value={j.apa}>{j.apa} ({rows.filter((r) => r.apa === j.apa).length})</option>)}
            </select>
          )
        }
        hp={(r) => (
          <Link href={url(r)} className="flex items-center justify-between gap-3 px-4 py-3">
            <Sel a={r.t.perangkat || r.t.nama} b={`${r.t.id} · ${r.t.nama}`} />
            <Badge color={r.warna} dot>{r.apa}</Badge>
          </Link>
        )}
      />
    </section>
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
  type Baris = (typeof list)[number];
  const kolom: Kolom<Baris>[] = [
    { id: 'n', label: 'Nama', sort: (t) => t.n, cell: (t) => <span className="flex items-center gap-2.5"><Inisial nama={t.n} kecil /><Sel a={t.n} b={`${t.selesai} dibayar${t.jalan ? ` · ${t.jalan} dikerjakan` : ''}`} /></span> },
    { id: 'dapat', label: 'Pendapatan', kanan: true, sort: (t) => t.dapat, cell: (t) => <span className="font-medium text-ink-950">{rupiah(t.dapat)}</span> },
    { id: 'utang', label: 'Belum transfer', kanan: true, sort: (t) => t.utang, cell: (t) => (t.utang ? <span className="text-amber-800">{rupiah(t.utang)}</span> : '-') },
  ];
  return (
    <section className="min-w-0">
      <Judul>Teknisi</Judul>
      <Tabel label="Teknisi" rows={list} kolom={kolom} kunci={(t) => t.n} />
    </section>
  );
}

function TugasSaya({ d, nama }: { d: SemuaData; nama: string }) {
  const router = useRouter();
  const list = d.tiket.filter((t) => t.teknisi === nama && nomor(t.status) < 5).sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9'));
  const belum = jumlah(d.transfer.filter((t) => t.orang === nama && !t.lunas), (t) => t.jumlah);
  const url = (t: Tiket) => `/admin/invoice/${t.id}`;
  return (
    <section className="min-w-0">
      <Judul kanan={<Link href="/admin/pendapatan" className="text-caption font-semibold text-blue-700 hover:underline">Belum ditransfer {rupiah(belum)}</Link>}>Tugas saya</Judul>
      <Tabel
        label="Tugas saya"
        rows={list}
        kunci={(t) => t.id}
        onBuka={(t) => router.push(url(t))}
        kosong="Tidak ada tiket atas nama Anda. Ambil dari menu Tiket."
        kolom={[
          { id: 'tiket', label: 'Tiket', cell: (t) => <Link href={url(t)} className="whitespace-nowrap font-medium text-ink-950 hover:underline">{t.id}</Link> },
          { id: 'p', label: 'Perangkat', cell: (t) => <span className="block max-w-[14rem]"><Sel a={t.perangkat} b={t.kendala} /></span> },
          { id: 's', label: 'Status', cell: (t) => <StatusServis status={t.status} /> },
          { id: 'b', label: 'Batas waktu', mulai: 'xl', cell: (t) => { const x = sla(t); return x ? <Badge color={x.telat ? 'red' : 'gray'}>{x.teks}</Badge> : '-'; } },
        ]}
        hp={(t) => <Link href={url(t)} className="flex items-center justify-between gap-3 px-4 py-3"><Sel a={t.perangkat} b={`${t.id} · ${t.nama}`} /><StatusServis status={t.status} /></Link>}
      />
    </section>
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
      <ul className="space-y-3">
        {data.map((x) => (
          <li key={x.b}>
            <p className="flex justify-between text-caption">
              <span className="font-semibold">{namaBulan(x.b)} <span className="font-normal text-ink-500">· {x.n} servis</span></span>
              <span className="text-ink-500">{rupiah(x.masuk)} · laba <b className="text-ink-950">{rupiah(x.laba)}</b></span>
            </p>
            <div className="relative mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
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
      <ul className="space-y-3">
        {list.map(([k, v]) => (
          <li key={k}>
            <p className="flex justify-between text-caption"><span className="font-semibold">{k}</span><span className="text-ink-500">{v} pesanan</span></p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100"><div className="h-full rounded-full bg-ink-950" style={{ width: `${(v / max) * 100}%` }} /></div>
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
        <a href="/" target="_blank" className="card flex items-center gap-3 p-4 text-body-s font-semibold"><LinkExternal01 className="h-5 w-5" /> Lihat website</a>
      </div>
    </section>
  );
}
