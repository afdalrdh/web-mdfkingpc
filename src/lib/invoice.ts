/**
 * Tampilan dan pesan invoice.
 * Isinya disalin dari Apps Script invoice (Code.gs), supaya pratinjau di admin sama dengan PDF yang dikirim.
 * PDF tetap dibuat oleh Apps Script. Kalau alamat, rekening, atau tata letak diubah, ubah di dua tempat: di sini dan di Code.gs.
 */
export const INVOICE = {
  company: { name: 'Mdfkingpc', address: ['Jl. Terusan Karang Sari No.312, Melong', 'Cimahi Selatan, Kota Cimahi', 'Jawa Barat 40534'] },
  bank: { bank: 'CIMB Niaga', number: '764047484800', holder: 'Afdal Ramdan Daman Huri' },
  footer: 'Kirim bukti transaksi jika sudah melakukan pembayaran.',
  website: 'www.mdfkingpc.store',
  logo: '/brand/invoice-logo.png',
};

export interface Line {
  group: string;
  name: string;
  qty: number;
  price: number;
}

export interface InvoiceData {
  id: string;
  nama: string;
  whatsapp: string;
  metode: string;
  date: string;
  items: Line[];
}

export const invoiceTotal = (items: Line[]) => items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Rp1,830,000. Nilai 0 menjadi "Free". */
function money(n: number, noFree = false) {
  if (!n && !noFree) return 'Free';
  return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Rp 1.830.000, untuk pesan WhatsApp. */
export const rupiahSpasi = (n: number) => 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function phoneIntl(p: string) {
  const s = String(p || '').replace(/\D/g, '');
  if (s.startsWith('0')) return '62' + s.slice(1);
  return s.startsWith('8') ? '62' + s : s;
}

function phoneLocal(p: string) {
  const s = phoneIntl(p);
  return s ? ('0' + s.replace(/^62/, '')).replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3') : '';
}

/** "Rp 130,000" di spreadsheet menjadi 130000. */
export function parseRp(v: string) {
  return Number(String(v || '').replace(/[^\d-]/g, '')) || 0;
}

export function invoiceDate(d = new Date()) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Jakarta' });
}

function groupItems(items: Line[]) {
  const map = new Map<string, Line[]>();
  items.forEach((it) => {
    const g = it.group.trim() || 'Lainnya';
    map.set(g, [...(map.get(g) || []), it]);
  });
  // Kelompok "Lainnya" selalu paling bawah.
  return Array.from(map, ([name, list]) => ({ name, list })).sort((a, b) => Number(a.name === 'Lainnya') - Number(b.name === 'Lainnya'));
}

export const INVOICE_CSS =
  '*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
  'td,th{font-family:Arial,Helvetica,sans-serif;font-size:12px}' +
  'body{font-family:Arial,Helvetica,sans-serif;color:#222;font-size:12px;margin:0}' +
  '.inv{width:100%;padding:8px 4px;box-sizing:border-box}' +
  'table{border-collapse:collapse;width:100%}' +
  '.title{font-size:38px;color:#333;font-weight:normal;letter-spacing:1px;line-height:1}' +
  '.no{font-size:15px;color:#888;margin-top:4px}' +
  '.lbl{color:#888}' +
  '.co,.co td{font-size:12px}.co b{font-size:13px}' +
  '.meta td{padding:5px 10px;font-size:13px}' +
  '.meta .due td{background:#f2f3f7;font-weight:bold;font-size:15px;padding:8px 10px}' +
  '.items th{background:#252a33;color:#fff;font-weight:bold;padding:8px 14px;text-align:left;font-size:12px}' +
  '.items th.r,.items td.num{text-align:right}' +
  '.items th.c,.items td.qty{text-align:center}' +
  '.items td{padding:6px 14px;font-size:12px}' +
  '.items .grp td{background:#efefef;font-style:italic;color:#333}' +
  '.items .nm{font-weight:bold}' +
  '.items .gap{height:14px;padding:0}' +
  '.total td{font-size:13px;padding:6px 14px;text-align:right}';

/** Isi invoice, sama dengan buildInvoiceHtml_ di Code.gs. */
export function invoiceBody(d: InvoiceData) {
  const items = d.items.filter((i) => i.name.trim() && i.qty > 0);
  const total = invoiceTotal(items);
  const alamat = d.metode.split('|')[0].trim();
  const rows = groupItems(items)
    .map(
      (g, gi) =>
        (gi > 0 ? '<tr><td colspan="4" class="gap"></td></tr>' : '') +
        `<tr class="grp"><td colspan="4">${esc(g.name)}</td></tr>` +
        g.list
          .map(
            (it) =>
              `<tr class="item"><td class="nm">${esc(it.name.trim())}</td><td class="qty">${it.qty}</td>` +
              `<td class="num">${money(it.price)}</td><td class="num">${money(it.qty * it.price)}</td></tr>`,
          )
          .join(''),
    )
    .join('');
  const billTo = esc(phoneLocal(d.whatsapp) || d.whatsapp) + (d.nama ? ` (${esc(d.nama.trim())})` : '');

  return (
    '<div class="inv">' +
    '<table><tr>' +
    `<td style="vertical-align:middle"><img src="${INVOICE.logo}" alt="MDFKINGPC" style="width:260px"></td>` +
    '<td style="text-align:right;vertical-align:top"><div class="title">INVOICE</div>' +
    `<div class="no">${esc(d.id)}</div></td></tr></table>` +
    '<table style="margin-top:28px"><tr>' +
    `<td class="co" style="vertical-align:top;width:55%;line-height:1.45"><b>${esc(INVOICE.company.name)}</b><br>${INVOICE.company.address.map(esc).join('<br>')}</td>` +
    '<td style="vertical-align:top"><table class="meta">' +
    `<tr><td class="lbl" style="text-align:right">Date:</td><td style="text-align:right">${esc(d.date)}</td></tr>` +
    `<tr class="due"><td>Balance Due</td><td style="text-align:right">${money(total, true)}</td></tr>` +
    '</table></td></tr></table>' +
    `<div style="margin-top:22px;line-height:1.5"><span class="lbl">Bill To:</span><br><b>${billTo}</b>` +
    (alamat ? `<br><span style="color:#555">${esc(alamat)}</span>` : '') +
    '</div>' +
    '<table class="items" style="margin-top:22px">' +
    '<tr><th style="width:52%">Item</th><th class="c" style="width:12%">Quantity</th>' +
    '<th class="r" style="width:18%">Rate</th><th class="r" style="width:18%">Amount</th></tr>' +
    rows +
    '</table>' +
    `<table class="total" style="margin-top:40px"><tr><td><b>${money(total, true)}</b></td></tr></table>` +
    `<div style="margin-top:44px;line-height:1.45"><span class="lbl">Notes:</span><br>Pembayaran dapat dilakukan melalui rekening :<br>${INVOICE.bank.number} - ${INVOICE.bank.bank} a/n ${INVOICE.bank.holder}</div>` +
    `<div style="margin-top:26px">${esc(INVOICE.footer)}</div>` +
    '</div>'
  );
}

/** Pesan WhatsApp, sama dengan tombol "Kirim WA" di Apps Script. */
export function invoiceMessage(d: { id: string; nama: string; perangkat: string; total: number; pdfUrl: string }) {
  return [
    `Halo Kak ${d.nama.trim()},`,
    '',
    `Servis ${d.perangkat.trim()} Kakak (tiket *${d.id}*) sudah selesai.`,
    '',
    `Total tagihan: *${rupiahSpasi(d.total)}*`,
    '',
    'Invoice (PDF):',
    d.pdfUrl,
    '',
    'Pembayaran via transfer:',
    `*${INVOICE.bank.bank} ${INVOICE.bank.number}*`,
    `a/n ${INVOICE.bank.holder}`,
    '',
    'Mohon kirim bukti transfer setelah pembayaran ya. Terima kasih!',
    '',
    '*MDFKINGPC*',
    INVOICE.website,
  ].join('\n');
}

/** Pembuka chat untuk tiket yang invoice-nya belum siap. Lanjutannya diketik sendiri di WhatsApp. */
export function chatMessage(d: { id: string; nama: string; perangkat: string }) {
  return [`Halo Kak ${d.nama.trim()},`, '', `Kami dari MDFKINGPC, mengenai servis ${d.perangkat.trim()} Kakak (tiket *${d.id}*).`, '', ''].join('\n');
}
