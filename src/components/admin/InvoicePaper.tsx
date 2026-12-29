'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize01 as Maximize2, X } from '@untitledui/icons';
import { INVOICE_CSS, invoiceBody, type InvoiceData } from '@/lib/invoice';

const PAGE_CSS = `${INVOICE_CSS}body{background:#fff;padding:40px 44px;width:820px;box-sizing:border-box}`;
const WIDTH = 820;

/** Kertas invoice yang diperkecil agar pas dengan lebar wadahnya. Isinya ikut berubah saat item diketik. */
function Paper({ data }: { data: InvoiceData }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [scale, setScale] = useState(0);
  const [height, setHeight] = useState(900);
  const html = invoiceBody(data);
  const tampak = scale > 0;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / WIDTH)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const body = frame.current?.contentDocument?.body;
    if (!ready || !body) return;
    body.innerHTML = html;
    setHeight(Math.max(700, body.scrollHeight));
    // Saat tabnya tersembunyi (di HP) tingginya terbaca 0, jadi diukur lagi begitu terlihat.
  }, [html, ready, tampak]);

  return (
    <div ref={box} className="w-full overflow-hidden bg-white" style={{ height: height * scale }}>
      <iframe
        ref={frame}
        title="Pratinjau invoice"
        tabIndex={-1}
        srcDoc={`<!DOCTYPE html><html lang="id"><head><style>${PAGE_CSS}</style></head><body></body></html>`}
        onLoad={() => setReady(true)}
        style={{ width: WIDTH, height, border: 0, transform: `scale(${scale})`, transformOrigin: '0 0', pointerEvents: 'none' }}
      />
    </div>
  );
}

export function InvoicePreview({ data }: { data: InvoiceData }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
    dialog.current?.showModal();
  };
  return (
    <>
      <button type="button" onClick={show} className="group relative block w-full overflow-hidden rounded-md border border-ink-200 text-left" aria-label="Perbesar pratinjau invoice">
        <Paper data={data} />
        <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-ink-950 px-3 py-1.5 text-caption font-semibold text-ink-0">
          <Maximize2 className="h-3.5 w-3.5" /> Perbesar
        </span>
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="max-h-[92vh] w-[min(94vw,54rem)] overflow-y-auto rounded-md bg-white p-0 backdrop:bg-black/60"
      >
        <button type="button" onClick={() => dialog.current?.close()} className="sticky top-3 z-10 float-right mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-ink-950 text-ink-0" aria-label="Tutup">
          <X className="h-4 w-4" />
        </button>
        {open && <Paper data={data} />}
      </dialog>
    </>
  );
}

/** Cetak langsung dari admin. Jendela baru dipakai supaya hasilnya sama di HP dan komputer. */
export function printInvoice(data: InvoiceData) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(
    `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><base href="${window.location.origin}/"><title>Invoice ${encodeURIComponent(data.id)}</title>` +
      `<style>${INVOICE_CSS}body{max-width:820px;margin:0 auto}@page{margin:14mm}</style></head><body>${invoiceBody(data)}</body></html>`,
  );
  w.document.close();
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    w.focus();
    w.print();
  };
  // Tunggu logo termuat dulu, paling lama 2 detik.
  const img = w.document.querySelector('img');
  img?.decode().then(go, go);
  setTimeout(go, 2000);
  return true;
}
