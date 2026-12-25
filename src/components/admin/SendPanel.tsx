'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, FileText, Loader2, Mail, Pencil, Printer } from 'lucide-react';
import { invoiceMessage, phoneIntl, type InvoiceData } from '@/lib/invoice';
import { cx } from '@/lib/format';
import { Notice } from './AdminFrame';
import { api } from './api';
import { printInvoice } from './InvoicePaper';

interface Props {
  data: InvoiceData;
  total: number;
  perangkat: string;
  email: string;
  pdfUrl: string;
  emailReady: boolean;
}

/** Tombol kirim setelah PDF siap: WhatsApp, draf email, cetak, buka PDF, salin link. */
export function SendPanel({ data, total, perangkat, email, pdfUrl, emailReady }: Props) {
  const standard = invoiceMessage({ id: data.id, nama: data.nama, perangkat, total, pdfUrl });
  const [text, setText] = useState(standard);
  const [edit, setEdit] = useState(false);
  const [copied, setCopied] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [note, setNote] = useState<{ tone: 'error' | 'success'; text: string; url?: string } | null>(null);
  const phone = phoneIntl(data.whatsapp);

  useEffect(() => setText(standard), [standard]);

  const copy = async () => {
    await navigator.clipboard.writeText(pdfUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const draft = async () => {
    setNote(null);
    // Tab dibuka saat tombol ditekan supaya tidak diblokir browser.
    const w = window.open('', '_blank');
    w?.document.write('<p style="font-family:Arial;padding:24px">Menyiapkan draf email...</p>');
    setDrafting(true);
    try {
      const r = await api<{ data: { url: string; to: string } }>('/api/admin/invoice/draft', { method: 'POST', body: JSON.stringify({ id: data.id }) });
      if (w && !w.closed) w.location.href = r.data.url;
      setNote({ tone: 'success', text: `Draf untuk ${r.data.to} siap. Tinggal tekan Kirim di Gmail.`, url: r.data.url });
    } catch (e) {
      w?.close();
      setNote({ tone: 'error', text: (e as Error).message });
    } finally {
      setDrafting(false);
    }
  };

  const small = 'btn-outline w-full px-3';
  return (
    <section id="kirim" className="card scroll-mt-20 p-5">
      <h2 className="flex items-center gap-2 font-title text-h4">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-ink-0">
          <Check className="h-3.5 w-3.5" />
        </span>
        Invoice siap dikirim
      </h2>

      {edit ? (
        <textarea className="input mt-4 min-h-64" value={text} onChange={(e) => setText(e.target.value)} aria-label="Pesan WhatsApp" />
      ) : (
        <div className="relative mt-4 max-h-44 overflow-hidden whitespace-pre-line break-words rounded-md bg-ink-50 p-4 text-caption text-ink-700">
          {text}
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-ink-50 to-transparent" />
        </div>
      )}
      <button type="button" onClick={() => setEdit((v) => !v)} className="mt-2 inline-flex items-center gap-1.5 text-caption font-semibold text-blue-700">
        <Pencil className="h-3.5 w-3.5" /> {edit ? 'Selesai mengubah pesan' : 'Ubah pesan'}
      </button>

      {phone ? (
        <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="btn-wa mt-3 w-full">
          Kirim WhatsApp
        </a>
      ) : (
        <p className="mt-3 text-caption text-red-500">Nomor WhatsApp pelanggan kosong di Master_Servis.</p>
      )}
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={draft} disabled={drafting || !email || !emailReady} className={cx(small, 'disabled:opacity-50')}>
          {drafting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />} Siapkan email
        </button>
        <button type="button" onClick={() => printInvoice(data) || setNote({ tone: 'error', text: 'Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini.' })} className={small}>
          <Printer className="h-4 w-4" /> Print
        </button>
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className={small}>
          <FileText className="h-4 w-4" /> Buka PDF
        </a>
        <button type="button" onClick={copy} className={small}>
          <Copy className="h-4 w-4" /> {copied ? 'Tersalin' : 'Salin link'}
        </button>
      </div>
      {!email && <p className="mt-3 text-caption text-ink-500">Email pelanggan kosong, jadi draf email tidak bisa dibuat.</p>}
      {email && !emailReady && <p className="mt-3 text-caption text-ink-500">Tombol email aktif setelah file InvoiceWebsite.gs dipasang di Apps Script (sekali saja, lihat PANDUAN-ADMIN.md).</p>}
      {note && (
        <div className="mt-3">
          <Notice tone={note.tone}>
            {note.text}{' '}
            {note.url && (
              <a href={note.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                Buka draf
              </a>
            )}
          </Notice>
        </div>
      )}
    </section>
  );
}
