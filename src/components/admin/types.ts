export interface Ticket {
  id: string;
  teknisi: string;
  kategori: string;
  masuk: string;
  nama: string;
  email: string;
  whatsapp: string;
  metode: string;
  perangkat: string;
  kendala: string;
  catatan: string;
  statusBarang: string;
  deadline: string;
  sla: string;
  status: string;
  tindakan: string;
  total: string;
  linkInvoice: string;
  promo: string;
}

export interface InvoiceItem {
  key: string;
  group: string;
  name: string;
  qty: number;
  price: number; // minus = potongan harga
  discount?: boolean; // baris potongan yang nilainya masih 0
}

export function statusTone(status: string): string {
  const n = parseInt(status, 10);
  if (n === 1) return 'bg-ink-100 text-ink-700';
  if (n === 2) return 'bg-blue-50 text-blue-700';
  if (n === 3) return 'bg-red-50 text-red-700';
  if (n === 4) return 'bg-green-500/10 text-green-600';
  if (n >= 5) return 'bg-ink-950 text-ink-0';
  return 'bg-ink-100 text-ink-500';
}
