/**
 * MDFKINGPC — Website API (Google Apps Script)
 *
 * Penghubung antara website (Vercel) dan Google Sheets "Servis MDFKINGPC".
 * - Konten website (layanan, harga, produk, artikel, pengaturan) disimpan di tab "Website_CMS".
 * - Admin invoice membaca tab "Master_Servis" dan menulis ke "Tabel_Detail_Invoice".
 * - Upload foto produk/artikel disimpan ke Google Drive folder "MDFKINGPC Website".
 *
 * CARA PASANG (sekali saja):
 * 1. Buka https://script.google.com > New project. Beri nama "MDFKINGPC Website API".
 * 2. Hapus isi Code.gs, tempel seluruh file ini.
 * 3. Ubah API_KEY di bawah menjadi kata sandi acak yang panjang (simpan, nanti dipakai di Vercel).
 * 4. Deploy > New deployment > Type: Web app
 *      Execute as: Me
 *      Who has access: Anyone
 *    Klik Deploy, izinkan akses (Advanced > Go to project), lalu salin "Web app URL".
 * 5. Di Vercel > Project > Settings > Environment Variables, isi:
 *      SHEETS_API_URL = Web app URL tadi
 *      SHEETS_API_KEY = API_KEY yang sama
 *    lalu Redeploy.
 * Setiap kali file ini diubah: Deploy > Manage deployments > Edit > Version: New version > Deploy.
 */

var API_KEY = 'GANTI-DENGAN-KATA-SANDI-ACAK';
var SPREADSHEET_ID = '1r0okZ02Z4H2urN3yZjYaAfDHN2a4jg530euCZGWhzwI';

var SHEET_CMS = 'Website_CMS';
var SHEET_TICKETS = 'Master_Servis';
var SHEET_ITEMS = 'Tabel_Detail_Invoice';
var DRIVE_FOLDER = 'MDFKINGPC Website';
var COLLECTIONS = ['settings', 'services', 'prices', 'products', 'articles', 'presets'];

function doGet(e) {
  return handle_(e.parameter || {});
}

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse(e.postData && e.postData.contents ? e.postData.contents : '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Body bukan JSON yang valid' });
  }
  return handle_(body);
}

function handle_(p) {
  try {
    if (String(p.key || '') !== API_KEY) return json_({ ok: false, error: 'Kunci API salah' });
    switch (p.action) {
      case 'ping': return json_({ ok: true, time: new Date().toISOString() });
      case 'cms': return json_({ ok: true, data: readCms_() });
      case 'saveCollection': return json_(saveCollection_(p.collection, p.items));
      case 'tickets': return json_({ ok: true, data: readTickets_() });
      case 'ticket': return json_({ ok: true, data: readTicket_(p.id) });
      case 'saveInvoice': return json_(saveInvoice_(p));
      case 'updateStatus': return json_(updateStatus_(p.id, p.status));
      case 'uploadImage': return json_(uploadImage_(p));
      default: return json_({ ok: false, error: 'Aksi tidak dikenal: ' + p.action });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ss_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/* ------------------------------------------------------------------ CMS */

function cmsSheet_() {
  var ss = ss_();
  var sh = ss.getSheetByName(SHEET_CMS);
  if (!sh) {
    sh = ss.insertSheet(SHEET_CMS);
    sh.getRange(1, 1, 1, 5).setValues([['collection', 'id', 'urutan', 'json', 'diperbarui']]);
    sh.setFrozenRows(1);
    sh.setColumnWidth(4, 600);
  }
  return sh;
}

function readCms_() {
  var sh = cmsSheet_();
  var last = sh.getLastRow();
  var out = {};
  if (last < 2) return out;
  var values = sh.getRange(2, 1, last - 1, 4).getValues();
  var rows = values
    .filter(function (r) { return r[0] && r[3]; })
    .sort(function (a, b) { return Number(a[2]) - Number(b[2]); });
  rows.forEach(function (r) {
    var col = String(r[0]);
    var item;
    try { item = JSON.parse(r[3]); } catch (e) { return; }
    if (col === 'settings') { out.settings = item; return; }
    if (!out[col]) out[col] = [];
    out[col].push(item);
  });
  return out;
}

function saveCollection_(collection, items) {
  if (COLLECTIONS.indexOf(collection) < 0) return { ok: false, error: 'Koleksi tidak dikenal' };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = cmsSheet_();
    var last = sh.getLastRow();
    // hapus baris lama koleksi ini (dari bawah ke atas)
    if (last >= 2) {
      var cols = sh.getRange(2, 1, last - 1, 1).getValues();
      for (var i = cols.length - 1; i >= 0; i--) {
        if (String(cols[i][0]) === collection) sh.deleteRow(i + 2);
      }
    }
    var list = collection === 'settings' ? [items] : (items || []);
    var now = new Date();
    var rows = list.map(function (it, idx) {
      var id = it && (it.slug || it.id || it.name) ? String(it.slug || it.id || it.name) : collection + '-' + idx;
      var s = JSON.stringify(it);
      if (s.length > 49000) throw new Error('Isi "' + id + '" terlalu panjang (maks ~49.000 karakter).');
      return [collection, id, idx, s, now];
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
    return { ok: true, count: rows.length };
  } finally {
    lock.releaseLock();
  }
}

/* -------------------------------------------------------------- TIKET */

function headerIndex_(headers) {
  var map = {};
  headers.forEach(function (h, i) { map[String(h).trim()] = i; });
  return map;
}

function fmtDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  return String(v || '');
}

function rowToTicket_(r, h) {
  function g(name) { return h[name] === undefined ? '' : r[h[name]]; }
  return {
    id: String(g('ID Tiket')),
    teknisi: String(g('Teknisi')),
    kategori: String(g('Kategori Layanan')),
    masuk: fmtDate_(g('Waktu Masuk')),
    nama: String(g('Nama Pelanggan')),
    email: String(g('Email')),
    whatsapp: String(g('WhatsApp')),
    metode: String(g('Metode Penyerahan')),
    perangkat: String(g('Merk & Tipe Perangkat')),
    kendala: String(g('Kendala')),
    catatan: String(g('Catatan Tambahan')),
    statusBarang: String(g('Status Barang')),
    deadline: fmtDate_(g('Deadline SLA (4 Hari)')),
    sla: String(g('Indikator SLA')),
    status: String(g('Status Pengerjaan')),
    tindakan: String(g('Tindakan & Suku Cadang (Admin)')),
    total: String(g('Total Biaya (Rp)')),
    linkInvoice: String(g('Status & Link Invoice')),
    promo: String(g('Promo Gratis Jasa Bongkar Pasang')),
  };
}

function statusOptions_(sh, col) {
  try {
    var dv = sh.getRange(2, col).getDataValidation();
    if (dv) {
      var vals = dv.getCriteriaValues();
      if (vals && vals[0] && vals[0].length) return vals[0].map(String);
    }
  } catch (e) {}
  return [];
}

function readTickets_() {
  var sh = ss_().getSheetByName(SHEET_TICKETS);
  var values = sh.getDataRange().getValues();
  var h = headerIndex_(values[0]);
  var tickets = [];
  for (var i = 1; i < values.length; i++) {
    if (!values[i][h['ID Tiket']]) continue;
    tickets.push(rowToTicket_(values[i], h));
  }
  tickets.reverse();
  var opts = statusOptions_(sh, h['Status Pengerjaan'] + 1);
  if (!opts.length) {
    var seen = {};
    tickets.forEach(function (t) { if (t.status) seen[t.status] = 1; });
    opts = Object.keys(seen).sort();
  }
  return { tickets: tickets, statusOptions: opts };
}

function readItems_(id) {
  var sh = ss_().getSheetByName(SHEET_ITEMS);
  var values = sh.getDataRange().getValues();
  var h = headerIndex_(values[0]);
  var items = [];
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][h['ID_Tiket']]) !== String(id)) continue;
    items.push({
      idDetail: String(values[i][h['ID_Detail']]),
      group: String(values[i][h['Kelompok_Item']]),
      name: String(values[i][h['Nama_Barang_Jasa']]),
      qty: Number(values[i][h['Qty']]) || 0,
      price: Number(values[i][h['Harga_Satuan']]) || 0,
    });
  }
  return items;
}

function readTicket_(id) {
  var sh = ss_().getSheetByName(SHEET_TICKETS);
  var values = sh.getDataRange().getValues();
  var h = headerIndex_(values[0]);
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][h['ID Tiket']]) === String(id)) {
      return {
        ticket: rowToTicket_(values[i], h),
        items: readItems_(id),
        statusOptions: statusOptions_(sh, h['Status Pengerjaan'] + 1),
      };
    }
  }
  throw new Error('Tiket ' + id + ' tidak ditemukan');
}

function formatRp_(n) {
  return 'Rp ' + Number(n || 0).toLocaleString('en-US');
}

function saveInvoice_(p) {
  var id = String(p.id || '');
  var items = p.items || [];
  if (!id) return { ok: false, error: 'ID tiket kosong' };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = ss_();
    var sh = ss.getSheetByName(SHEET_ITEMS);
    var values = sh.getDataRange().getValues();
    var h = headerIndex_(values[0]);
    var width = values[0].length;
    for (var i = values.length - 1; i >= 1; i--) {
      if (String(values[i][h['ID_Tiket']]) === id) sh.deleteRow(i + 1);
    }
    var total = 0;
    var rows = items.map(function (it) {
      var qty = Number(it.qty) || 0;
      var price = Number(it.price) || 0;
      total += qty * price;
      var row = new Array(width).fill('');
      row[h['ID_Detail']] = Utilities.getUuid().replace(/-/g, '').slice(0, 8);
      row[h['ID_Tiket']] = id;
      row[h['Kelompok_Item']] = it.group || 'Lainnya';
      row[h['Nama_Barang_Jasa']] = it.name || '';
      row[h['Qty']] = qty;
      row[h['Harga_Satuan']] = price;
      if (h['Subtotal'] !== undefined) row[h['Subtotal']] = qty * price;
      return row;
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, width).setValues(rows);

    // tulis ringkasan ke Master_Servis
    var ms = ss.getSheetByName(SHEET_TICKETS);
    var mv = ms.getDataRange().getValues();
    var mh = headerIndex_(mv[0]);
    for (var r = 1; r < mv.length; r++) {
      if (String(mv[r][mh['ID Tiket']]) !== id) continue;
      if (mh['Total Biaya (Rp)'] !== undefined) ms.getRange(r + 1, mh['Total Biaya (Rp)'] + 1).setValue(formatRp_(total));
      if (p.tindakan !== undefined && mh['Tindakan & Suku Cadang (Admin)'] !== undefined) {
        ms.getRange(r + 1, mh['Tindakan & Suku Cadang (Admin)'] + 1).setValue(String(p.tindakan));
      }
      if (p.status && mh['Status Pengerjaan'] !== undefined) {
        ms.getRange(r + 1, mh['Status Pengerjaan'] + 1).setValue(String(p.status));
      }
      break;
    }
    return { ok: true, total: total, count: rows.length };
  } finally {
    lock.releaseLock();
  }
}

function updateStatus_(id, status) {
  var ms = ss_().getSheetByName(SHEET_TICKETS);
  var mv = ms.getDataRange().getValues();
  var mh = headerIndex_(mv[0]);
  for (var r = 1; r < mv.length; r++) {
    if (String(mv[r][mh['ID Tiket']]) === String(id)) {
      ms.getRange(r + 1, mh['Status Pengerjaan'] + 1).setValue(String(status));
      return { ok: true };
    }
  }
  return { ok: false, error: 'Tiket tidak ditemukan' };
}

/* -------------------------------------------------------------- UPLOAD */

function uploadImage_(p) {
  if (!p.data) return { ok: false, error: 'Data gambar kosong' };
  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(DRIVE_FOLDER);
  var bytes = Utilities.base64Decode(String(p.data).replace(/^data:[^,]+,/, ''));
  var blob = Utilities.newBlob(bytes, p.mime || 'image/jpeg', p.name || ('foto-' + Date.now() + '.jpg'));
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: file.getId(), url: 'https://lh3.googleusercontent.com/d/' + file.getId() };
}
