import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { BISNIS_TAG } from '@/lib/admin-cache';
import { jaga } from '@/lib/admin-guard';
import type { SemuaData } from '@/lib/bisnis';
import { boleh, type Akses } from '@/lib/roles';
import { saring } from '@/lib/saring';
import { sheetsPost } from '@/lib/sheets';

export const maxDuration = 60;

const AKSI: Record<string, Akses> = {
  ubahTiket: 'tiket',
  simpanBiaya: 'tiket',
  lunas: 'keuangan',
  batalLunas: 'keuangan',
  transfer: 'keuangan',
  simpanPengeluaran: 'keuangan',
  hapusPengeluaran: 'keuangan',
  simpanPersen: 'akun',
  impor: 'akun',
};

export const POST = jaga(null, async (req, me) => {
  const { aksi, ...isi } = (await req.json()) as { aksi: string } & Record<string, unknown>;
  const akses = Object.prototype.hasOwnProperty.call(AKSI, aksi) ? AKSI[aksi] : null;
  if (!akses) return NextResponse.json({ ok: false, error: 'Aksi tidak dikenal' }, { status: 400 });
  if (!boleh(me.peran, akses)) return NextResponse.json({ ok: false, error: 'Akun Anda tidak punya akses untuk ini.' }, { status: 403 });
  const { semua, ...hasil } = await sheetsPost<{ semua: SemuaData } & Record<string, unknown>>(aksi, { ...isi, oleh: me.nama, segarkan: true });
  revalidateTag(BISNIS_TAG);
  return NextResponse.json({ ok: true, at: Date.now(), hasil, data: saring(semua, me) });
});
