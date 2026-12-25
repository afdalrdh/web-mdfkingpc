'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy01, Loading01, Mail01, X } from '@untitledui/icons';
import { iconBtn } from '@/components/untitled/base';
import { invoiceMessage, phoneIntl, type InvoiceData } from '@/lib/invoice';
import { rupiah } from '@/lib/format';
import { Notice } from './AdminFrame';
import { api } from './api';

interface Props {
  open: boolean;
  onClose: () => void;
  data: InvoiceData;
  total: number;
  perangkat: string;
  email: string;
  pdfUrl: string;
  emailReady: boolean;
}

/** Jendela kirim setelah PDF siap: WhatsApp, draf email, salin link. */
export function SendPanel({ open, onClose, data, total, perangkat, email, pdfUrl, emailReady }: Props) {
  const standard = invoiceMessage({ id: data.id, nama: data.nama, perangkat, total, pdfUrl });
  const [text, setText] = useState(standard);
  const [copied, setCopied] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [note, setNote] = useState<{ tone: 'error' | 'success'; text: string; url?: string } | null>(null);
  const phone = phoneIntl(data.whatsapp);

  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => setText(standard), [standard]);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
  }, [open]);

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

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === e.currentTarget && ref.current?.close()} className="max-h-[92vh] w-[min(94vw,32rem)] overflow-y-auto rounded-lg bg-ink-0 p-0 text-ink-950 shadow-pop backdrop:bg-black/50" aria-labelledby="judul-kirim">
      <div id="kirim">
        <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-3">
          <div className="min-w-0">
            <h2 id="judul-kirim" className="font-title text-h4">Kirim invoice {data.id}</h2>
            <p className="truncate text-caption text-ink-500">{data.nama} · {rupiah(total)}</p>
          </div>
          <button type="button" onClick={() => ref.current?.close()} className={iconBtn} aria-label="Tutup"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-4 p-5">
          <label className="block">
            <span className="label">Pesan WhatsApp ke {data.whatsapp || 'pelanggan'}</span>
            <textarea className="input min-h-64 !text-body-s" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          {text !== standard && <button type="button" onClick={() => setText(standard)} className="text-caption font-semibold text-blue-700">Kembalikan pesan bawaan</button>}
          {!phone && <p className="text-caption text-red-600">Nomor WhatsApp pelanggan kosong di Master_Servis.</p>}
          {!email && <p className="text-caption text-ink-500">Email pelanggan kosong, jadi draf email tidak bisa dibuat.</p>}
          {email && !emailReady && <p className="text-caption text-ink-500">Tombol email aktif setelah file InvoiceWebsite.gs dipasang di Apps Script (sekali saja, lihat PANDUAN-ADMIN.md).</p>}
          {note && (
            <Notice tone={note.tone}>
              {note.text}{' '}
              {note.url && <a href={note.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Buka draf</a>}
            </Notice>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-ink-200 px-5 py-3">
          <button type="button" onClick={copy} className="btn-outline mr-auto">
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy01 className="h-4 w-4 text-ink-400" />} {copied ? 'Tersalin' : 'Salin link PDF'}
          </button>
          <button type="button" onClick={draft} disabled={drafting || !email || !emailReady} className="btn-outline">
            {drafting ? <Loading01 className="h-4 w-4 animate-spin" /> : <Mail01 className="h-4 w-4 text-ink-400" />} Siapkan email
          </button>
          {phone && <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="btn-wa">Kirim WhatsApp</a>}
        </div>
      </div>
    </dialog>
  );
}
