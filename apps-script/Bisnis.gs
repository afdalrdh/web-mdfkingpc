/**
 * MDFKINGPC: akun, tiket, dan keuangan untuk halaman admin website.
 *
 * CARA PASANG (sekali saja), di project Apps Script "MDFKINGPC Website API":
 * 1. Tanda + di sebelah Files > Script. Beri nama: Bisnis. Hapus isinya, tempel seluruh file ini.
 * 2. Di file yang berisi WebsiteAPI, cari baris yang diawali "default:" lalu ganti menjadi:
 *        default: return bisnis_(p);
 * 3. Simpan. Pilih fungsi "siapkanBisnis" di bagian atas, klik Run, izinkan akses kalau diminta.
 * 4. Deploy > Manage deployments > ikon pensil > Version: New version > Deploy.
 *
 * Data keuangan disimpan di spreadsheet baru "MDFKINGPC Keuangan (Website)" milik akun yang memasang script ini.
 * Spreadsheet itu privat. Bagikan hanya ke orang yang boleh melihat keuangan.
 * Lupa kata sandi super admin: jalankan fungsi "resetAkun", lalu masuk lagi memakai ADMIN_PIN.
 */
var ID_CASHFLOW_LAMA = '1vbOJPLixNLkhLJbswlU7ONQBYOjJGD519-MNm8gGDq8';
var PERSEN_AWAL = { teknisi: 50, kas: 30, liburan: 10, darurat: 10 };

var KOLOM = {
  Transaksi: ['ID', 'Tiket', 'Status', 'Tanggal', 'Pelanggan', 'Teknisi', 'Pemasukan', 'Sparepart', 'Antar Jemput', 'Laba Bersih', '% Teknisi', '% Kas', '% Liburan', '% Darurat', 'Bagian Teknisi', 'Kas', 'Dana Liburan', 'Dana Darurat', 'Metode', 'Catatan', 'Rincian', 'Oleh', 'Diperbarui'],
  Transfer: ['ID', 'Sumber', 'Jenis', 'Orang', 'Jumlah', 'Status', 'Tanggal Transfer', 'Oleh'],
  Pengeluaran: ['ID', 'Tanggal', 'Nama', 'Jumlah', 'Total', 'Kategori', 'Dana', 'Dibayar Oleh', 'Catatan', 'Oleh'],
  Riwayat: ['Waktu', 'Siapa', 'Aksi', 'Keterangan']
};

function siapkanBisnis() {
  Object.keys(KOLOM).forEach(tab_);
  Logger.log('Siap. Spreadsheet keuangan: ' + kas_().getUrl());
}

function resetAkun() {
  props_().deleteProperty('AKUN');
  Logger.log('Semua akun dihapus. Masuk memakai ADMIN_PIN untuk membuat ulang.');
}

function bisnis_(p) {
  var tulis = {
    ubahTiket: ubahTiket_, simpanInvoice: simpanInvoice_, simpanBiaya: simpanBiaya_, lunas: lunas_, batalLunas: batalLunas_,
    transfer: transfer_, simpanPengeluaran: simpanPengeluaran_, hapusPengeluaran: hapusPengeluaran_,
    simpanPersen: simpanPersen_, simpanAkun: simpanAkun_, hapusAkun: hapusAkun_, impor: impor_
  };
  switch (p.action) {
    case 'semua': return json_({ ok: true, data: semua_() });
    case 'akun': return json_({ ok: true, data: { akun: akun_().map(tanpaSandi_) } });
    case 'cariAkun': return json_({ ok: true, data: cariAkun_(p.user) });
    case 'salahSandi': return json_({ ok: true, data: salahSandi_(p.user) });
    case 'riwayat': return json_({ ok: true, data: { riwayat: riwayat_() } });
  }
  if (!tulis[p.action]) return json_({ ok: false, error: 'Aksi tidak dikenal: ' + p.action });
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var hasil = tulis[p.action](p) || {};
    if (hasil.log) catat_(p.oleh, p.action, hasil.log);
    if (p.segarkan) hasil.semua = semua_(); // data terbaru ikut dikirim, website tidak perlu meminta lagi
    return json_({ ok: true, data: hasil });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------- TABEL */

function props_() { return PropertiesService.getScriptProperties(); }

var KAS_CACHE = null;
function kas_() {
  if (KAS_CACHE) return KAS_CACHE;
  var id = props_().getProperty('ID_KEUANGAN');
  if (id) return (KAS_CACHE = SpreadsheetApp.openById(id));
  var ss = SpreadsheetApp.create('MDFKINGPC Keuangan (Website)');
  ss.setSpreadsheetTimeZone('Asia/Jakarta');
  props_().setProperty('ID_KEUANGAN', ss.getId());
  return (KAS_CACHE = ss);
}

function tab_(nama) {
  var ss = kas_();
  var sh = ss.getSheetByName(nama);
  if (!sh) {
    sh = ss.insertSheet(nama);
    sh.getRange(1, 1, 1, KOLOM[nama].length).setValues([KOLOM[nama]]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function tgl_(v, tz) {
  if (v instanceof Date) return Utilities.formatDate(v, tz || 'Asia/Jakarta', 'yyyy-MM-dd');
  return String(v || '');
}

/** Baca tab menjadi daftar objek. _baris = nomor baris di sheet. */
function baca_(nama) {
  var v = tab_(nama).getDataRange().getValues();
  var out = [];
  for (var i = 1; i < v.length; i++) {
    if (v[i][0] === '') continue;
    var o = { _baris: i + 1 };
    KOLOM[nama].forEach(function (k, j) { o[k] = /^Tanggal/.test(k) ? tgl_(v[i][j]) : v[i][j]; });
    out.push(o);
  }
  return out;
}

function tulis_(nama, list) {
  var sh = tab_(nama), baru = [];
  list.forEach(function (o) {
    var row = KOLOM[nama].map(function (k) { return o[k] === undefined || o[k] === null ? '' : o[k]; });
    if (o._baris) sh.getRange(o._baris, 1, 1, row.length).setValues([row]);
    else baru.push(row);
  });
  if (baru.length) sh.getRange(sh.getLastRow() + 1, 1, baru.length, baru[0].length).setValues(baru);
}

function hapus_(nama, cocok) {
  var sh = tab_(nama);
  baca_(nama).filter(cocok).reverse().forEach(function (o) { sh.deleteRow(o._baris); });
}

function id_(awalan) { return awalan + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 8); }
function angka_(v) { return Math.round(Number(v) || 0); }
function rp_(n) { return 'Rp' + String(angka_(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
/** Teks dari pengguna yang diawali = + - @ bisa terbaca sebagai rumus. */
function teks_(v) { v = String(v === undefined || v === null ? '' : v).trim().slice(0, 500); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function hariIni_() { return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'); }
function tanggal_(v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : hariIni_(); }

function catat_(siapa, aksi, ket) {
  tab_('Riwayat').appendRow([Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'), siapa || '-', aksi, teks_(ket)]);
}

function riwayat_() {
  var sh = tab_('Riwayat'), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var ambil = Math.min(n, 100);
  return sh.getRange(n - ambil + 2, 1, ambil, 4).getValues().reverse().map(function (r) {
    return { waktu: r[0] instanceof Date ? Utilities.formatDate(r[0], 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss') : String(r[0]), siapa: String(r[1]), aksi: String(r[2]), ket: String(r[3]) };
  });
}

/* -------------------------------------------------------------- BACA */

function persen_() {
  try { return JSON.parse(props_().getProperty('PERSEN')) || PERSEN_AWAL; } catch (e) { return PERSEN_AWAL; }
}

/** Semua data admin dalam satu kali ambil, supaya tidak bolak-balik ke Google. */
function semua_() {
  var ss = ss_(), tz = ss.getSpreadsheetTimeZone();
  var v = ss.getSheetByName(SHEET_TICKETS).getDataRange().getValues(), h = headerIndex_(v[0]);
  var d = ss.getSheetByName(SHEET_ITEMS).getDataRange().getValues(), dh = headerIndex_(d[0]);
  var nilai = {};
  for (var i = 1; i < d.length; i++) {
    var t = String(d[i][dh['ID_Tiket']]);
    if (t) nilai[t] = (nilai[t] || 0) + (Number(d[i][dh['Qty']]) || 0) * (Number(d[i][dh['Harga_Satuan']]) || 0);
  }
  var tiket = [];
  for (var r = 1; r < v.length; r++) {
    if (!/^MDF-/.test(String(v[r][h['ID Tiket']]))) continue;
    var o = rowToTicket_(v[r], h);
    var masuk = v[r][h['Waktu Masuk']];
    o.masuk = masuk instanceof Date ? Utilities.formatDate(masuk, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm') : String(masuk || '');
    o.sampai = tgl_(v[r][h['Tanggal Barang Sampai']], tz);
    if (o.teknisi === 'Fadly') o.teknisi = 'Pai';
    o.deadline = tgl_(v[r][h['Deadline SLA (4 Hari)']], tz);
    o.nilai = nilai[o.id] === undefined ? null : nilai[o.id];
    tiket.push(o);
  }
  tiket.reverse();
  return {
    tiket: tiket,
    transaksi: baca_('Transaksi').map(function (x) {
      var rinci = {};
      try { rinci = JSON.parse(x['Rincian'] || '{}'); } catch (e) {}
      return {
        id: x['ID'], tiket: String(x['Tiket']), status: x['Status'], tanggal: x['Tanggal'], pelanggan: String(x['Pelanggan']), teknisi: String(x['Teknisi']),
        pemasukan: angka_(x['Pemasukan']), modal: angka_(x['Sparepart']), ongkir: angka_(x['Antar Jemput']), laba: angka_(x['Laba Bersih']),
        persen: { teknisi: x['% Teknisi'], kas: x['% Kas'], liburan: x['% Liburan'], darurat: x['% Darurat'] },
        bagian: { teknisi: angka_(x['Bagian Teknisi']), kas: angka_(x['Kas']), liburan: angka_(x['Dana Liburan']), darurat: angka_(x['Dana Darurat']) },
        metode: String(x['Metode']), catatan: String(x['Catatan']), sparepart: rinci.sparepart || [], antar: rinci.antar || [], oleh: String(x['Oleh'])
      };
    }),
    transfer: baca_('Transfer').map(function (x) {
      return { id: x['ID'], sumber: x['Sumber'], jenis: x['Jenis'], orang: String(x['Orang']), jumlah: angka_(x['Jumlah']), lunas: x['Status'] === 'Sudah', tanggal: x['Tanggal Transfer'] };
    }),
    pengeluaran: baca_('Pengeluaran').map(function (x) {
      return { id: x['ID'], tanggal: x['Tanggal'], nama: String(x['Nama']), jumlah: angka_(x['Jumlah']), total: angka_(x['Total']), kategori: String(x['Kategori']), dana: String(x['Dana']), oleh: String(x['Dibayar Oleh']), catatan: String(x['Catatan']) };
    }),
    persen: persen_(),
    orang: akun_().filter(function (a) { return a.aktif; }).map(function (a) { return { nama: a.nama, peran: a.peran }; }),
    diimpor: Boolean(props_().getProperty('IMPOR'))
  };
}

/* ------------------------------------------------------------- TIKET */

function barisTiket_(id) {
  var sh = ss_().getSheetByName(SHEET_TICKETS), v = sh.getDataRange().getValues(), h = headerIndex_(v[0]);
  for (var r = 1; r < v.length; r++) if (String(v[r][h['ID Tiket']]) === String(id)) return { sh: sh, h: h, baris: r + 1 };
  throw new Error('Tiket ' + id + ' tidak ditemukan.');
}

/** Hanya kolom isian admin. Kolom lain berisi rumus dari Google Form dan tidak boleh ditimpa. */
var KOLOM_TIKET = { teknisi: 'Teknisi', statusBarang: 'Status Barang', sampai: 'Tanggal Barang Sampai', status: 'Status Pengerjaan', tindakan: 'Tindakan & Suku Cadang (Admin)' };

function isiTiket_(id, isi) {
  var t = barisTiket_(id), ubah = [];
  Object.keys(KOLOM_TIKET).forEach(function (k) {
    if (isi[k] === undefined || isi[k] === null || t.h[KOLOM_TIKET[k]] === undefined) return;
    if (k === 'sampai' && isi[k] !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(isi[k])) return;
    t.sh.getRange(t.baris, t.h[KOLOM_TIKET[k]] + 1).setValue(k === 'sampai' ? isi[k] : k === 'teknisi' && isi[k] === 'Pai' ? 'Fadly' : teks_(isi[k])); // pilihan di spreadsheet bernama Fadly
    ubah.push(k);
  });
  return ubah;
}

function ubahTiket_(p) {
  var isi = p.isi || {};
  isiTiket_(p.id, isi);
  return { log: p.id + ': ' + Object.keys(isi).map(function (k) { return k + ' = ' + isi[k]; }).join(', ') };
}

function simpanInvoice_(p) {
  var id = String(p.id || ''), t = barisTiket_(id);
  var sh = ss_().getSheetByName(SHEET_ITEMS), v = sh.getDataRange().getValues(), h = headerIndex_(v[0]);
  for (var i = v.length - 1; i >= 1; i--) if (String(v[i][h['ID_Tiket']]) === id) sh.deleteRow(i + 1);
  var total = 0;
  var rows = (p.items || []).map(function (it) {
    var qty = Number(it.qty) || 0, harga = angka_(it.price), row = v[0].map(function () { return ''; });
    total += qty * harga;
    row[h['ID_Detail']] = Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    row[h['ID_Tiket']] = id;
    row[h['Kelompok_Item']] = teks_(it.group) || 'Lainnya';
    row[h['Nama_Barang_Jasa']] = teks_(it.name);
    row[h['Qty']] = qty;
    row[h['Harga_Satuan']] = harga;
    if (h['Subtotal'] !== undefined) row[h['Subtotal']] = qty * harga;
    return row;
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  t.sh.getRange(t.baris, t.h['Total Biaya (Rp)'] + 1).setValue(total).setNumberFormat('"Rp "#,##0');
  isiTiket_(id, { status: p.status, tindakan: p.tindakan });
  return { total: total, log: 'Invoice ' + id + ' ' + rp_(total) };
}

/* ---------------------------------------------------------- KEUANGAN */

/** Laba = pemasukan - sparepart - antar jemput. Kas menerima sisa pembulatan, dan bagian teknisi kalau teknisinya kosong. */
function hitung_(pemasukan, modal, ongkir, ps, adaTeknisi) {
  var laba = pemasukan - modal - ongkir;
  if (laba <= 0) return { laba: laba, teknisi: 0, liburan: 0, darurat: 0, kas: laba };
  var tek = adaTeknisi ? Math.round(laba * ps.teknisi / 100) : 0, lib = Math.round(laba * ps.liburan / 100), dar = Math.round(laba * ps.darurat / 100);
  return { laba: laba, teknisi: tek, liburan: lib, darurat: dar, kas: laba - tek - lib - dar };
}

function rincian_(p) {
  var bersih = function (list, nama) {
    return (list || []).map(function (x) { return { nama: teks_(x.nama) || nama, harga: Math.max(0, angka_(x.harga)), oleh: teks_(x.oleh) || 'Perusahaan' }; })
      .filter(function (x) { return x.harga > 0; });
  };
  return { sparepart: bersih(p.sparepart, 'Sparepart'), antar: bersih(p.antar, 'Antar jemput') };
}
function jumlah_(list) { return list.reduce(function (s, x) { return s + x.harga; }, 0); }

function cariTransaksi_(p) {
  return baca_('Transaksi').filter(function (x) {
    if (p.idTransaksi) return x['ID'] === p.idTransaksi;
    return p.tiket && String(x['Tiket']).split(/,\s*/).indexOf(String(p.tiket)) > -1;
  })[0];
}

/** Catatan biaya dari teknisi sebelum pelanggan membayar. */
function simpanBiaya_(p) {
  if (!p.tiket) throw new Error('ID tiket kosong.');
  var x = cariTransaksi_(p) || { ID: id_('TRX'), Tiket: p.tiket, Status: 'Menunggu' };
  if (x['Status'] === 'Lunas') throw new Error('Tiket ini sudah dicatat lunas. Biayanya hanya bisa diubah oleh finance.');
  var r = rincian_(p);
  x['Pelanggan'] = teks_(p.pelanggan); x['Teknisi'] = teks_(p.teknisi);
  x['Sparepart'] = jumlah_(r.sparepart); x['Antar Jemput'] = jumlah_(r.antar);
  x['Rincian'] = JSON.stringify(r); x['Oleh'] = p.oleh; x['Diperbarui'] = hariIni_();
  tulis_('Transaksi', [x]);
  return { log: 'Biaya ' + p.tiket + ': sparepart ' + rp_(x['Sparepart']) + ', antar jemput ' + rp_(x['Antar Jemput']) };
}

function lunas_(p) {
  var masuk = angka_(p.pemasukan);
  if (masuk <= 0) throw new Error('Jumlah pembayaran belum diisi.');
  var x = cariTransaksi_(p) || { ID: id_('TRX'), Tiket: p.tiket || '' };
  var baru = x['Status'] !== 'Lunas';
  if (!baru && baca_('Transfer').some(function (t) { return t['Sumber'] === x['ID'] && t['Status'] === 'Sudah'; })) {
    throw new Error('Sebagian uangnya sudah ditransfer. Batalkan dulu tanda transfernya, baru ubah catatan ini.');
  }
  // Persentase dikunci saat pertama dicatat, jadi perubahan persentase tidak mengubah catatan lama.
  var ps = baru ? persen_() : { teknisi: x['% Teknisi'], kas: x['% Kas'], liburan: x['% Liburan'], darurat: x['% Darurat'] };
  var r = rincian_(p), tek = teks_(p.teknisi);
  isiTransaksi_(x, { masuk: masuk, r: r, ps: ps, teknisi: tek, tanggal: tanggal_(p.tanggal), pelanggan: teks_(p.pelanggan), metode: teks_(p.metode), catatan: teks_(p.catatan), oleh: p.oleh });
  tulis_('Transaksi', [x]);
  hapus_('Transfer', function (t) { return t['Sumber'] === x['ID']; });
  tulis_('Transfer', kewajiban_(x['ID'], tek, x['Bagian Teknisi'], r));
  if (p.tutup && p.tiket) isiTiket_(p.tiket, { status: p.tutup });
  return { id: x['ID'], log: 'Lunas ' + (p.tiket || p.pelanggan) + ' ' + rp_(masuk) };
}

function isiTransaksi_(x, d) {
  var modal = jumlah_(d.r.sparepart), ongkir = jumlah_(d.r.antar), b = hitung_(d.masuk, modal, ongkir, d.ps, Boolean(d.teknisi));
  var isi = {
    'Status': 'Lunas', 'Tanggal': d.tanggal, 'Pelanggan': d.pelanggan, 'Teknisi': d.teknisi, 'Pemasukan': d.masuk, 'Sparepart': modal, 'Antar Jemput': ongkir, 'Laba Bersih': b.laba,
    '% Teknisi': d.ps.teknisi, '% Kas': d.ps.kas, '% Liburan': d.ps.liburan, '% Darurat': d.ps.darurat,
    'Bagian Teknisi': b.teknisi, 'Kas': b.kas, 'Dana Liburan': b.liburan, 'Dana Darurat': b.darurat,
    'Metode': d.metode, 'Catatan': d.catatan, 'Rincian': JSON.stringify(d.r), 'Oleh': d.oleh, 'Diperbarui': hariIni_()
  };
  Object.keys(isi).forEach(function (k) { x[k] = isi[k]; });
}

/** Uang yang harus ditransfer ke orang. Yang dibayar perusahaan tidak perlu ditransfer. */
function kewajiban_(sumber, teknisi, bagian, r) {
  var out = [], tambah = function (jenis, orang, jumlah) {
    if (!orang || orang === 'Perusahaan' || jumlah <= 0) return;
    out.push({ 'ID': id_('TF'), 'Sumber': sumber, 'Jenis': jenis, 'Orang': orang, 'Jumlah': jumlah, 'Status': 'Belum' });
  };
  tambah('Bagian teknisi', teknisi, bagian);
  r.antar.forEach(function (a) { tambah('Antar jemput', a.oleh, a.harga); });
  r.sparepart.forEach(function (s) { tambah('Ganti sparepart', s.oleh, s.harga); });
  return out;
}

function batalLunas_(p) {
  var x = cariTransaksi_(p);
  if (!x) throw new Error('Catatan tidak ditemukan.');
  if (baca_('Transfer').some(function (t) { return t['Sumber'] === x['ID'] && t['Status'] === 'Sudah'; })) throw new Error('Sebagian uangnya sudah ditransfer. Batalkan dulu tanda transfernya.');
  hapus_('Transfer', function (t) { return t['Sumber'] === x['ID']; });
  hapus_('Transaksi', function (t) { return t['ID'] === x['ID']; });
  return { log: 'Hapus catatan lunas ' + (x['Tiket'] || x['Pelanggan']) + ' ' + rp_(x['Pemasukan']) };
}

/** Tandai sudah atau belum ditransfer. */
function transfer_(p) {
  var ids = p.ids || [], total = 0, orang = {};
  var list = baca_('Transfer').filter(function (t) { return ids.indexOf(t['ID']) > -1; });
  if (!list.length) throw new Error('Data transfer tidak ditemukan. Muat ulang halaman.');
  list.forEach(function (t) {
    t['Status'] = p.sudah ? 'Sudah' : 'Belum';
    t['Tanggal Transfer'] = p.sudah ? tanggal_(p.tanggal) : '';
    t['Oleh'] = p.oleh;
    total += angka_(t['Jumlah']); orang[t['Orang']] = 1;
  });
  tulis_('Transfer', list);
  return { log: (p.sudah ? 'Transfer ' : 'Batal transfer ') + rp_(total) + ' ke ' + Object.keys(orang).join(', ') };
}

function simpanPengeluaran_(p) {
  var total = angka_(p.total), nama = teks_(p.nama), dana = ['Kas', 'Dana Liburan', 'Dana Darurat'].indexOf(p.dana) > -1 ? p.dana : 'Kas';
  if (!nama || total <= 0) throw new Error('Nama dan jumlah uangnya wajib diisi.');
  var x = { 'ID': id_('OUT'), 'Tanggal': tanggal_(p.tanggal), 'Nama': nama, 'Jumlah': Math.max(1, angka_(p.jumlah)), 'Total': total, 'Kategori': teks_(p.kategori) || 'Lainnya', 'Dana': dana, 'Dibayar Oleh': teks_(p.dibayar) || 'Perusahaan', 'Catatan': teks_(p.catatan), 'Oleh': p.oleh };
  tulis_('Pengeluaran', [x]);
  if (x['Dibayar Oleh'] !== 'Perusahaan') tulis_('Transfer', [{ 'ID': id_('TF'), 'Sumber': x['ID'], 'Jenis': 'Ganti talangan', 'Orang': x['Dibayar Oleh'], 'Jumlah': total, 'Status': 'Belum' }]);
  return { log: 'Pengeluaran ' + nama + ' ' + rp_(total) };
}

function hapusPengeluaran_(p) {
  var x = baca_('Pengeluaran').filter(function (o) { return o['ID'] === p.id; })[0];
  if (!x) throw new Error('Pengeluaran tidak ditemukan.');
  if (baca_('Transfer').some(function (t) { return t['Sumber'] === p.id && t['Status'] === 'Sudah'; })) throw new Error('Talangannya sudah diganti. Batalkan dulu tanda transfernya.');
  hapus_('Transfer', function (t) { return t['Sumber'] === p.id; });
  hapus_('Pengeluaran', function (o) { return o['ID'] === p.id; });
  return { log: 'Hapus pengeluaran ' + x['Nama'] + ' ' + rp_(x['Total']) };
}

function simpanPersen_(p) {
  var ps = {}, jml = 0;
  ['teknisi', 'kas', 'liburan', 'darurat'].forEach(function (k) { ps[k] = Number((p.persen || {})[k]) || 0; jml += ps[k]; if (ps[k] < 0) throw new Error('Persentase tidak boleh minus.'); });
  if (Math.abs(jml - 100) > 0.001) throw new Error('Jumlah persentase harus 100%, sekarang ' + jml + '%.');
  props_().setProperty('PERSEN', JSON.stringify(ps));
  return { log: 'Bagi hasil: teknisi ' + ps.teknisi + '%, kas ' + ps.kas + '%, liburan ' + ps.liburan + '%, darurat ' + ps.darurat + '%' };
}

/* -------------------------------------------------------------- AKUN */

function akun_() {
  try { return JSON.parse(props_().getProperty('AKUN')) || []; } catch (e) { return []; }
}
function tanpaSandi_(a) { return { user: a.user, nama: a.nama, peran: a.peran, aktif: a.aktif, versi: a.versi || 1, adaSandi: Boolean(a.sandi) }; }

function cariAkun_(user) {
  var list = akun_(), a = list.filter(function (x) { return x.user === String(user || ''); })[0];
  var adaSuper = list.some(function (x) { return x.aktif && x.sandi && x.peran.indexOf('super') > -1; });
  var gagal = Number(CacheService.getScriptCache().get('gagal_' + user)) || 0;
  return { akun: a || null, adaSuper: adaSuper, terkunci: gagal >= 6 };
}

function salahSandi_(user) {
  var c = CacheService.getScriptCache(), k = 'gagal_' + user, n = (Number(c.get(k)) || 0) + 1;
  c.put(k, String(n), 600);
  return { gagal: n };
}

function pastikanSuper_(list) {
  if (!list.some(function (a) { return a.aktif && a.sandi && a.peran.indexOf('super') > -1; })) throw new Error('Harus ada minimal satu super admin yang aktif dan punya kata sandi.');
}

/** Sandi sudah diacak oleh website sebelum sampai di sini. */
function simpanAkun_(p) {
  var list = akun_(), lama = {};
  list.forEach(function (a) { lama[a.user] = a; });
  (p.akun || []).forEach(function (a) {
    var user = String(a.user || '').toLowerCase();
    if (!/^[a-z0-9._]{2,20}$/.test(user) || !String(a.nama || '').trim() || !(a.peran || []).length) throw new Error('Nama, username, dan role wajib diisi.');
    if (p.baru && lama[user]) throw new Error('Username "' + user + '" sudah dipakai.');
    var x = lama[user] || { user: user, versi: 0 };
    var berubah = a.sandi || JSON.stringify(x.peran) !== JSON.stringify(a.peran) || x.aktif !== (a.aktif !== false);
    x.nama = String(a.nama).trim().slice(0, 40); x.peran = a.peran; x.aktif = a.aktif !== false;
    if (a.sandi) { x.sandi = a.sandi; CacheService.getScriptCache().remove('gagal_' + user); }
    if (berubah) x.versi = (x.versi || 0) + 1; // sesi lama otomatis keluar
    if (!lama[user]) { lama[user] = x; list.push(x); }
  });
  pastikanSuper_(list);
  props_().setProperty('AKUN', JSON.stringify(list));
  return { log: 'Simpan akun ' + (p.akun || []).map(function (a) { return a.nama; }).join(', ') };
}

function hapusAkun_(p) {
  var list = akun_().filter(function (a) { return a.user !== p.user; });
  pastikanSuper_(list);
  props_().setProperty('AKUN', JSON.stringify(list));
  return { log: 'Hapus akun ' + p.user };
}

/* ------------------------------------------------- IMPOR DATA LAMA */

/** Nama + pemasukan di sheet lama → nomor tiket. Annisa tidak lewat Google Form, jadi tidak punya tiket. */
var TIKET_LAMA = {
  'Raihan|130000': 'MDF-0002', 'Fahri|95000': 'MDF-0003', 'Mulki|85000': 'MDF-0004', 'Ken|60000': 'MDF-0005', 'Rahmat|85000': 'MDF-0006', 'Adela Pradikta|115000': 'MDF-0007',
  'Agung|155000': 'MDF-0008', 'Jufri|50000': 'MDF-0009', 'Tumbal Project|175000': 'MDF-0011', 'Fahri|180000': 'MDF-0012', 'Lenka|75000': 'MDF-0013', 'Yoga|85000': 'MDF-0014',
  'Jafar|160000': 'MDF-0016', 'Faisal|85000': 'MDF-0017', 'Ghifari|60000': 'MDF-0018', 'Khaerul misbah|100000': 'MDF-0019', 'Alfaturahman|75000': 'MDF-0020', 'Fajar Gumilar|70000': 'MDF-0022',
  'gilberto|155000': 'MDF-0023', 'Alan|60000': 'MDF-0024, MDF-0025', 'Thio|185000': 'MDF-0026', 'Kevin|60000': 'MDF-0027', 'Nanda|80000': 'MDF-0028', 'Mustika Vina|145000': 'MDF-0030'
};
var NAMA_LAMA = { 'Fadilatul Bahri': 'Fadil', 'Fadly': 'Pai' };

/** Salin sheet cashflow lama satu kali. Sheet lama hanya dibaca, tidak diubah. */
function impor_(p) {
  if (props_().getProperty('IMPOR')) throw new Error('Data lama sudah pernah diimpor.');
  var ss = SpreadsheetApp.openById(ID_CASHFLOW_LAMA), tz = ss.getSpreadsheetTimeZone(), sudahAda = {};
  baca_('Transaksi').forEach(function (x) { if (x['Status'] === 'Lunas') String(x['Tiket']).split(/,\s*/).forEach(function (t) { if (t) sudahAda[t] = 1; }); });
  var orang = function (n) { n = String(n).trim(); return NAMA_LAMA[n] || n; };
  var v = ss.getSheetByName('Sheet1').getDataRange().getValues(), trx = [], tf = [];
  for (var i = 9; i < v.length; i++) {
    var r = v[i];
    if (/^TOTAL/.test(String(r[0]))) break;
    if (!r[1] || !Number(r[3])) continue;
    var nama = String(r[1]).trim(), masuk = angka_(r[3]), modal = angka_(r[4]), ongkir = angka_(r[6]), tek = orang(r[2]);
    var tiket = TIKET_LAMA[nama + '|' + masuk] || '', tanggal = tgl_(r[0], tz), catatan = 'Dari sheet cashflow lama';
    if (tiket && sudahAda[tiket.split(',')[0]]) continue;
    // Tiket pertama masuk 31 Oktober, jadi tanggal 12-13 Oktober di sheet lama adalah salah ketik bulan.
    if (tiket && tanggal < '2026-10-31') { catatan += ' (di sheet lama tertulis ' + tanggal + ')'; tanggal = tanggal.replace('2026-10', '2026-11'); }
    // Kolom I = bagian teknisi + penggantian. Selisihnya menunjukkan apa saja yang ikut ditransfer ke teknisi.
    var selisih = angka_(r[8]) - angka_(r[7]), modalTek = modal > 0 && (selisih === modal || selisih === modal + ongkir), ongkirTek = ongkir > 0 && (selisih === ongkir || selisih === modal + ongkir);
    var rinci = {
      sparepart: modal ? [{ nama: 'Sparepart', harga: modal, oleh: modalTek ? tek : nama === 'Fahri' && masuk === 180000 ? 'Afdal' : 'Perusahaan' }] : [],
      antar: ongkir ? [{ nama: 'Antar jemput', harga: ongkir, oleh: ongkirTek ? tek : 'Pai' }] : []
    };
    var x = { 'ID': id_('TRX'), 'Tiket': tiket };
    isiTransaksi_(x, { masuk: masuk, r: rinci, ps: PERSEN_AWAL, teknisi: tek, tanggal: tanggal, pelanggan: nama, metode: '', catatan: catatan, oleh: 'Impor' });
    trx.push(x);
    var done = /^done/i.test(String(r[12]));
    kewajiban_(x['ID'], tek, x['Bagian Teknisi'], rinci).forEach(function (t) { if (done) { t['Status'] = 'Sudah'; t['Tanggal Transfer'] = tanggal; t['Oleh'] = 'Impor'; } tf.push(t); });
  }
  var e = ss.getSheetByName('Pengeluaran Alat & Barang').getDataRange().getValues(), out = [];
  for (var j = 7; j < e.length; j++) {
    // "Sparepart Service" adalah modal pesanan Annisa, sudah dihitung di transaksinya.
    if (!e[j][1] || !Number(e[j][3]) || /^TOTAL/.test(String(e[j][0])) || String(e[j][6]) === 'Sparepart Service') continue;
    var dari = /^Kas/i.test(String(e[j][4])) ? 'Perusahaan' : orang(e[j][4]);
    var o = { 'ID': id_('OUT'), 'Tanggal': tgl_(e[j][0], tz), 'Nama': teks_(e[j][1]), 'Jumlah': angka_(e[j][2]) || 1, 'Total': angka_(e[j][3]), 'Kategori': /banner|domain/i.test(e[j][1]) ? 'Promosi & website' : 'Alat kerja', 'Dana': 'Kas', 'Dibayar Oleh': dari, 'Catatan': 'Dari sheet cashflow lama', 'Oleh': 'Impor' };
    out.push(o);
    if (dari !== 'Perusahaan') tf.push({ 'ID': id_('TF'), 'Sumber': o['ID'], 'Jenis': 'Ganti talangan', 'Orang': dari, 'Jumlah': o['Total'], 'Status': /^sudah/i.test(String(e[j][5])) ? 'Sudah' : 'Belum' });
  }
  if (!trx.length) throw new Error('Tidak ada data yang bisa dibaca dari sheet cashflow lama.');
  tulis_('Transaksi', trx); tulis_('Pengeluaran', out); tulis_('Transfer', tf);
  props_().setProperty('IMPOR', hariIni_());
  return { transaksi: trx.length, pengeluaran: out.length, log: 'Impor ' + trx.length + ' transaksi dan ' + out.length + ' pengeluaran dari sheet lama' };
}
