/**
 * MDFKINGPC: penghubung invoice ke halaman admin website.
 *
 * Tambahkan sebagai FILE BARU di project Apps Script invoice (yang berisi Code.gs dan Logo.gs).
 * Code.gs tidak perlu diubah. Tombol "View Invoice" di AppSheet tetap jalan seperti biasa.
 *
 * CARA PASANG (sekali saja):
 * 1. Buka project "mdfkingpc Form" > tanda + di sebelah Files > Script. Beri nama: InvoiceWebsite
 * 2. Hapus isinya, tempel seluruh file ini, lalu simpan (Ctrl+S).
 * 3. Deploy > Manage deployments > ikon pensil > Version: New version > Deploy.
 *    Jangan pakai "New deployment", karena link Web App-nya akan berubah.
 */
function doPost(e) {
  var out;
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var id = String(p.id || '').trim();
    checkKey_(p.key);
    if (!id) throw new Error('ID tiket kosong.');

    if (p.action === 'pdf') {
      var data = getInvoiceData_(id);
      var pdf = ensurePdf_(data);
      out = { ok: true, data: { pdfUrl: pdf.url, date: data.date, total: data.total } };
    } else if (p.action === 'draft') {
      out = { ok: true, data: prepareInvoiceDraft(id, p.key) };
    } else {
      throw new Error('Aksi tidak dikenal: ' + p.action);
    }
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
