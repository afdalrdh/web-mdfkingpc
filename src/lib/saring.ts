import 'server-only';
import type { SemuaData } from './bisnis';
import { boleh, type Me } from './roles';

const NOL = { teknisi: 0, kas: 0, liburan: 0, darurat: 0 };

/** Buang data yang tidak boleh dilihat sebelum dikirim ke browser. */
export function saring(d: SemuaData, me: Me): SemuaData {
  if (boleh(me.peran, 'keuangan')) return d;
  const tiket = boleh(me.peran, 'tiket');
  return {
    ...d,
    tiket: tiket ? d.tiket : [],
    // Orang lain: hanya biaya servis yang terlihat. Bagi hasil hanya milik sendiri.
    transaksi: d.transaksi
      .filter((x) => tiket || x.teknisi === me.nama)
      .map((x) => ({ ...x, laba: 0, persen: NOL, catatan: '', bagian: { ...NOL, teknisi: x.teknisi === me.nama ? x.bagian.teknisi : 0 }, pemasukan: tiket ? x.pemasukan : 0 })),
    transfer: d.transfer.filter((t) => t.orang === me.nama),
    pengeluaran: d.pengeluaran.filter((p) => p.oleh === me.nama), // talangan sendiri
  };
}
