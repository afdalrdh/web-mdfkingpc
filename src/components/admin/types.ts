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
