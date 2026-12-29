'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, Check, ChevronDown, Copy01, Gift01, Loading01, MarkerPin01, Receipt, SlashCircle01 } from '@untitledui/icons';
import { Badge, MenuAksi, iconBtn } from '@/components/untitled/base';
import { STATUS_SERVIS, bacaBatal, batal, daftarKendala, gantiCatatan, isiStatus, nomor, penyerahan, sla, tanggalPendek, tanpaBatal, type SemuaData, type Tiket } from '@/lib/bisnis';
import { cx, rupiah } from '@/lib/format';
import { BatalForm } from './BatalForm';
import { useFeedback } from './feedback';
import { useMe } from './Me';
import { daftarTeknisi } from './ui';

export type IsiTiket = Partial<Pick<Tiket, 'status' | 'statusBarang' | 'sampai' | 'teknisi' | 'tindakan'>>;

const LANGKAH = ['Menunggu barang', 'Barang sampai', 'Dikerjakan', 'Selesai', 'Diantar'];
/** Satu tombol untuk langkah berikutnya, dihitung dari status sekarang. */
const LANJUT = ['Barang sudah sampai', 'Barang sudah sampai', 'Mulai servis', 'Tandai selesai', 'Sudah diantar'];

interface Props {
  t: Tiket;
  d: SemuaData | null;
  bisaUbah: boolean; // false = Bisnis.gs belum dipasang
  tindakan: string;
  tersimpan: string; // isi kolom Tindakan yang sudah ada di spreadsheet
  onTindakan: ((v: string) => void) | null; // null = data invoice masih dimuat
  simpan: (isi: IsiTiket) => Promise<void>;
  waLink: string;
  invoice: { ada: boolean; total: number; lunas: boolean };
  onInvoice: () => void;
}

/** Halaman pertama saat tiket dibuka: apa kendalanya, apa yang harus dikerjakan, dan punya siapa. */
export function ServisDetail({ t, d, bisaUbah, tindakan, tersimpan, onTindakan, simpan, waLink, invoice, onInvoice }: Props) {
  const { pesan } = useFeedback();
  const me = useMe();
  const [busy, setBusy] = useState('');
  const [mauBatal, setMauBatal] = useState(false);
  const [sampai, setSampai] = useState(t.sampai || '');
  useEffect(() => setSampai(t.sampai || ''), [t.sampai]);

  const n = nomor(t.status);
  const dibatalkan = batal(t);
  const alasan = bacaBatal(t.tindakan);
  const kirim = penyerahan(t.metode);
  const kendala = daftarKendala(t.kendala);
  const batas = sla(t);
  const catatan = tanpaBatal(tindakan);
  const catatanBerubah = tindakan.trim() !== tersimpan.trim();

  /** Simpan ke spreadsheet. Pesan suksesnya punya tombol urungkan yang mengembalikan isian lama. */
  const ubah = async (tombol: string, isi: IsiTiket, teks: string, urung = true) => {
    if (busy) return;
    const lama = Object.fromEntries(Object.keys(isi).map((k) => [k, k === 'tindakan' ? tersimpan : t[k as keyof IsiTiket] || ''])) as IsiTiket;
    setBusy(tombol);
    try {
      await simpan(isi);
      pesan({ teks, urungkan: urung ? () => void simpan(lama).then(() => pesan({ teks: 'Dikembalikan seperti semula.' }), (e: Error) => pesan({ teks: e.message, salah: true })) : undefined });
    } catch (e) {
      pesan({ teks: (e as Error).message, salah: true });
    } finally {
      setBusy('');
    }
  };
  const keStatus = (tombol: string, s: string) => {
    const isi: IsiTiket = isiStatus(t, s);
    // Teknisi yang menekan "Mulai servis" otomatis tercatat sebagai pengerjanya.
    if (nomor(s) === 3 && !t.teknisi && me.peran.includes('teknisi')) isi.teknisi = me.nama;
    return ubah(tombol, isi, `Status: ${LANGKAH[nomor(s) - 1].toLowerCase()}.${isi.teknisi ? ` Teknisi: ${isi.teknisi}.` : ''}`);
  };
  const salin = (v: string, apa: string) => navigator.clipboard.writeText(v).then(() => pesan({ teks: `${apa} disalin.` }));
  const putar = (id: string) => busy === id && <Loading01 className="h-4 w-4 animate-spin" />;

  return (
    <div className="space-y-4">
      {/* Progres */}
      {dibatalkan ? (
        <section className="card flex flex-wrap items-center justify-between gap-3 border-l-4 !border-l-red-500 p-4">
          <div className="flex min-w-0 items-start gap-3">
            <SlashCircle01 className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div className="min-w-0">
              <h2 className="font-title text-h4">Pesanan dibatalkan</h2>
              <p className="mt-0.5 text-body-s text-ink-500">{alasan ? `${alasan.alasan} · ${alasan.tanggal}` : 'Alasannya tidak dicatat.'}</p>
            </div>
          </div>
          {bisaUbah && (
            <button
              type="button"
              disabled={Boolean(busy) || !onTindakan}
              onClick={() => ubah('aktif', { status: STATUS_SERVIS[t.sampai ? 1 : 0], tindakan: tanpaBatal(tindakan) }, 'Pesanan aktif lagi.')}
              className="btn-outline"
            >
              {putar('aktif')} Aktifkan lagi
            </button>
          )}
        </section>
      ) : (
        <section className="card p-4">
          <ol className="grid grid-cols-5 gap-1.5 sm:gap-2" aria-label="Progres servis">
            {LANGKAH.map((l, i) => {
              const sudah = i + 1 < n || n === 5;
              const kini = i + 1 === Math.max(1, n);
              return (
                <li key={l} aria-current={kini ? 'step' : undefined} className="min-w-0">
                  <span className={cx('block h-1.5 rounded-full', sudah ? 'bg-emerald-500' : kini ? 'bg-blue-500' : 'bg-ink-200')} />
                  <span className={cx('mt-2 hidden items-center gap-1 text-caption sm:flex', kini ? 'font-semibold text-ink-950' : sudah ? 'text-ink-700' : 'text-ink-500')}>
                    {sudah && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                    <span className="truncate">{l}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h2 className="font-title text-h4">{n ? LANGKAH[n - 1] || t.status : 'Pesanan baru'}</h2>
              {batas && <Badge color={batas.telat ? 'red' : 'gray'}>{batas.teks}</Badge>}
            </div>
            {bisaUbah && (
              <div className="flex w-full gap-2 sm:w-auto">
                <MenuAksi
                  label="Ubah status"
                  className="btn-outline"
                  trigger={
                    <>
                      Ubah status <ChevronDown className="h-4 w-4 text-ink-400" />
                    </>
                  }
                  items={[
                    ...STATUS_SERVIS.map((s, i) => i + 1 !== n && { label: LANGKAH[i], onAction: () => void keStatus('lanjut', s) }),
                    !invoice.lunas && Boolean(onTindakan) && { label: 'Batalkan pesanan', icon: SlashCircle01, danger: true, garis: true, onAction: () => setMauBatal(true) },
                  ]}
                />
                {n < 5 &&
                  (n === 4 && !invoice.ada ? (
                    <button type="button" onClick={onInvoice} className="btn-primary flex-1 sm:flex-none">
                      Buat invoice <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button type="button" onClick={() => keStatus('lanjut', STATUS_SERVIS[Math.max(1, n)])} disabled={Boolean(busy)} className="btn-primary flex-1 sm:flex-none">
                      {putar('lanjut') || <Check className="h-4 w-4" />} {LANJUT[n]}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </section>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          {/* Yang harus dikerjakan */}
          <section className="card divide-y divide-ink-200">
            <div className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-caption text-ink-500">Perangkat</p>
                <h2 className="break-words font-title text-h3">{t.perangkat || 'Belum diisi'}</h2>
              </div>
              {t.kategori && <Badge>{t.kategori}</Badge>}
            </div>
            <div className="p-4">
              <h3 className="text-body-s font-semibold">Yang diminta</h3>
              {kendala.length ? (
                <ul className="mt-2 space-y-1.5">
                  {kendala.map((k) => (
                    <li key={k} className="flex items-start gap-2.5 text-body">
                      <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-ink-400" aria-hidden />
                      <span className="min-w-0 break-words font-medium">
                        {k}
                        {/^(lainnya|kerusakan lain)$/i.test(k) && <span className="font-normal text-ink-500"> (lihat cerita pelanggan)</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-body-s text-ink-500">Tidak diisi di form.</p>
              )}
              <h3 className="mt-4 text-body-s font-semibold">Cerita pelanggan</h3>
              {t.catatan.trim() ? (
                <p className="mt-2 whitespace-pre-line break-words rounded-sm bg-ink-50 px-3 py-2.5 text-body-s leading-relaxed">{t.catatan.trim()}</p>
              ) : (
                <p className="mt-1 text-body-s text-ink-500">Pelanggan tidak menulis catatan.</p>
              )}
              {/^ya/i.test(t.promo) && (
                <p className="mt-3 flex items-center gap-2 rounded-sm bg-emerald-50 px-3 py-2 text-caption text-emerald-800">
                  <Gift01 className="h-4 w-4 shrink-0" /> Ikut promo gratis jasa bongkar pasang.
                </p>
              )}
            </div>
          </section>

          {/* Catatan teknisi */}
          <section className="card p-4">
            <label htmlFor="catatan-servis" className="block font-title text-h4">
              Catatan pengerjaan
            </label>
            <p className="mt-0.5 text-caption text-ink-500">Apa yang sudah dikerjakan dan komponen yang dipakai. Tidak tampil di invoice.</p>
            <textarea
              id="catatan-servis"
              rows={3}
              maxLength={400}
              className="input mt-2.5"
              value={catatan}
              disabled={!onTindakan}
              placeholder="Contoh: ganti switch kiri Huano silent, bersihkan encoder"
              onChange={(e) => onTindakan?.(gantiCatatan(tindakan, e.target.value))}
            />
            {bisaUbah && onTindakan && catatanBerubah && (
              <div className="mt-2.5 flex gap-2">
                <button type="button" onClick={() => ubah('catatan', { tindakan }, 'Catatan tersimpan.')} disabled={Boolean(busy)} className="btn-primary">
                  {putar('catatan')} Simpan catatan
                </button>
                <button type="button" onClick={() => onTindakan(tersimpan)} disabled={Boolean(busy)} className="btn-outline">
                  Batal
                </button>
              </div>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-4">
          {/* Pelanggan */}
          <section className="card divide-y divide-ink-200">
            <div className="p-4">
              <p className="text-caption text-ink-500">Pelanggan</p>
              <h2 className="break-words font-title text-h4">{t.nama.trim() || 'Tanpa nama'}</h2>
              <div className="mt-1 flex items-center gap-1 text-body-s">
                <span className="tabular">{t.whatsapp || 'Nomor WA kosong'}</span>
                {t.whatsapp && (
                  <button type="button" onClick={() => salin(t.whatsapp, 'Nomor')} className={cx(iconBtn, '!h-7 !w-7')} aria-label="Salin nomor WhatsApp">
                    <Copy01 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {t.email && <p className="truncate text-caption text-ink-500">{t.email}</p>}
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-wa mt-3 w-full">
                  Chat WhatsApp
                </a>
              )}
            </div>
            <div className="p-4">
              <p className="text-caption text-ink-500">Penyerahan</p>
              <p className="text-body-s font-medium">{kirim.cara || '-'}</p>
              {kirim.alamat && <p className="mt-1 whitespace-pre-line break-words text-body-s text-ink-700">{kirim.alamat}</p>}
              {(kirim.peta || kirim.alamat) && (
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption font-semibold text-blue-700">
                  {kirim.peta && (
                    <a href={kirim.peta} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                      <MarkerPin01 className="h-3.5 w-3.5" /> Buka peta
                    </a>
                  )}
                  {kirim.alamat && (
                    <button type="button" onClick={() => salin(kirim.alamat, 'Alamat')} className="inline-flex items-center gap-1 hover:underline">
                      <Copy01 className="h-3.5 w-3.5" /> Salin alamat
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Teknisi dan tanggal */}
          <section className="card space-y-3 p-4 text-body-s">
            <Baris label="Teknisi">
              {bisaUbah ? (
                <select className="input" value={t.teknisi} disabled={Boolean(busy)} aria-label="Teknisi" onChange={(e) => ubah('teknisi', { teknisi: e.target.value }, e.target.value ? `Teknisi: ${e.target.value}.` : 'Teknisi dikosongkan.')}>
                  <option value="">Belum ditentukan</option>
                  {daftarTeknisi(d, t.teknisi).map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                t.teknisi || '-'
              )}
            </Baris>
            <Baris label="Pesanan masuk">{tanggalPendek(t.masuk) || '-'}</Baris>
            <Baris label="Barang sampai">
              {bisaUbah && n >= 2 && !dibatalkan ? (
                <span className="flex gap-2">
                  <input type="date" className="input min-w-0" value={sampai} aria-label="Tanggal barang sampai" onChange={(e) => setSampai(e.target.value)} />
                  {sampai !== (t.sampai || '') && (
                    <button type="button" onClick={() => ubah('sampai', { sampai }, 'Tanggal tersimpan.')} disabled={Boolean(busy)} className="btn-primary">
                      {putar('sampai') || 'Simpan'}
                    </button>
                  )}
                </span>
              ) : (
                (t.sampai && tanggalPendek(t.sampai)) || 'Belum'
              )}
            </Baris>
            {t.deadline && !dibatalkan && <Baris label="Batas servis">{tanggalPendek(t.deadline)}</Baris>}
          </section>

          {/* Invoice */}
          {(!dibatalkan || invoice.ada) && (
            <button type="button" onClick={onInvoice} className="card flex w-full items-center gap-3 p-4 text-left transition-colors hover:border-ink-400">
              <Receipt className="h-5 w-5 shrink-0 text-ink-400" />
              <span className="min-w-0 flex-1">
                <span className="block text-caption text-ink-500">Invoice</span>
                <span className="tabular block text-body-s font-semibold">{invoice.ada ? rupiah(invoice.total) : 'Belum dibuat'}</span>
              </span>
              {invoice.ada && !dibatalkan && (
                <Badge color={invoice.lunas ? 'green' : 'amber'} dot>
                  {invoice.lunas ? 'Lunas' : 'Belum dibayar'}
                </Badge>
              )}
              <ArrowRight className="h-4 w-4 shrink-0 text-ink-400" />
            </button>
          )}
        </div>
      </div>
      {mauBatal && <BatalForm t={t} tindakan={tindakan} onClose={() => setMauBatal(false)} onBatal={(isi) => simpan(isi).then(() => pesan({ teks: `${t.id} dibatalkan. Bisa dilihat di tab Dibatalkan.` }))} />}
    </div>
  );
}

function Baris({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3">
      <span className="text-ink-500">{label}</span>
      <span className="min-w-0">{children}</span>
    </div>
  );
}
