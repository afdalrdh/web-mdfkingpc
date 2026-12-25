'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle, X } from '@untitledui/icons';

interface Pesan {
  teks: string;
  salah?: boolean;
  urungkan?: () => void;
}
interface Tanya {
  judul: string;
  isi?: ReactNode;
  tombol: string;
  bahaya?: boolean;
}
const Ctx = createContext<{ pesan: (p: Pesan) => void; tanya: (t: Tanya) => Promise<boolean> }>({ pesan: () => {}, tanya: async () => false });
export const useFeedback = () => useContext(Ctx);

/** Pesan singkat di bawah layar dan jendela konfirmasi, satu gaya untuk semua halaman admin. */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Pesan | null>(null);
  const [t, setT] = useState<(Tanya & { jawab: (v: boolean) => void }) | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!p) return;
    const id = setTimeout(() => setP(null), p.urungkan || p.salah ? 8000 : 3500);
    return () => clearTimeout(id);
  }, [p]);
  useEffect(() => {
    if (t) ref.current?.showModal();
  }, [t]);
  const pesan = useCallback((x: Pesan) => setP(x), []);
  const tanya = useCallback((x: Tanya) => new Promise<boolean>((jawab) => setT({ ...x, jawab })), []);
  const tutup = (v: boolean) => {
    t?.jawab(v);
    setT(null);
    ref.current?.close();
  };
  const [nilai] = useState({ pesan, tanya });
  return (
    <Ctx.Provider value={nilai}>
      {children}
      {p && (
        <div role={p.salah ? 'alert' : 'status'} className="fixed inset-x-4 bottom-20 z-50 mx-auto flex w-fit max-w-lg items-center gap-3 rounded-md bg-ink-0 py-2.5 pl-3.5 pr-2 text-body-s shadow-pop ring-1 ring-ink-200 lg:bottom-6">
          {p.salah ? <AlertCircle className="h-5 w-5 shrink-0 text-red-500" /> : <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />}
          <span className="min-w-0">{p.teks}</span>
          {p.urungkan && (
            <button type="button" className="shrink-0 font-semibold text-blue-700" onClick={() => { p.urungkan?.(); setP(null); }}>
              Urungkan
            </button>
          )}
          <button type="button" onClick={() => setP(null)} aria-label="Tutup pesan" className="flex h-7 w-7 shrink-0 items-center justify-center text-ink-400 hover:text-ink-950">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <dialog ref={ref} onCancel={(e) => { e.preventDefault(); tutup(false); }} className="w-[min(92vw,25rem)] rounded-lg bg-ink-0 p-5 text-ink-950 shadow-pop backdrop:bg-black/50">
        {t && (
          <>
            <h2 className="text-body font-semibold">{t.judul}</h2>
            {t.isi && <p className="mt-1 text-body-s text-ink-500">{t.isi}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" autoFocus className="btn-outline" onClick={() => tutup(false)}>Batal</button>
              <button type="button" className={t.bahaya ? 'btn-primary' : 'btn-outline !bg-ink-950 !text-ink-0'} onClick={() => tutup(true)}>{t.tombol}</button>
            </div>
          </>
        )}
      </dialog>
    </Ctx.Provider>
  );
}
