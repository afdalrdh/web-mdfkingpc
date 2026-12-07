'use client';

import Image from 'next/image';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Delete, Loader2 } from 'lucide-react';

function PinPad() {
  const params = useSearchParams();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (value: string) => {
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: value }) });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'PIN salah');
      const next = params.get('next');
      window.location.href = next && next.startsWith('/admin') ? next : '/admin';
    } catch (e) {
      setErr((e as Error).message);
      setPin('');
      setBusy(false);
    }
  };

  const press = (d: string) => {
    if (busy) return;
    setErr('');
    setPin((p) => (p.length < 12 ? p + d : p));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') setPin((p) => p.slice(0, -1));
      else if (e.key === 'Enter' && pin) submit(pin);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-950 px-6 py-10 text-ink-0">
      <Image src="/logo-mark-white.png" alt="MDFKINGPC" width={56} height={53} priority />
      <h1 className="mt-6 font-display text-h2-sm uppercase">Masuk admin</h1>
      <p className="mt-2 text-body-s text-ink-400">Masukkan PIN untuk mengelola invoice dan konten.</p>
      <div className="mt-8 flex h-4 items-center gap-3" aria-live="polite" aria-label={`${pin.length} digit dimasukkan`}>
        {Array.from({ length: Math.max(6, pin.length) }).map((_, i) => (
          <span key={i} className={`h-3.5 w-3.5 rounded-full transition-colors ${i < pin.length ? 'bg-red-500' : 'bg-ink-800'}`} />
        ))}
      </div>
      <p className="mt-4 h-5 text-body-s text-red-400">{err}</p>
      <div className="mt-4 grid w-full max-w-xs grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} className="h-16 rounded-md bg-ink-900 font-display text-h3 transition-colors hover:bg-ink-850 active:bg-ink-800">
            {d}
          </button>
        ))}
        <button type="button" onClick={() => setPin((p) => p.slice(0, -1))} className="flex h-16 items-center justify-center rounded-md text-ink-400 hover:text-ink-0" aria-label="Hapus">
          <Delete className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => press('0')} className="h-16 rounded-md bg-ink-900 font-display text-h3 hover:bg-ink-850">
          0
        </button>
        <button
          type="button"
          disabled={!pin || busy}
          onClick={() => submit(pin)}
          className="flex h-16 items-center justify-center rounded-md bg-red-500 text-body-s font-semibold hover:bg-red-600 disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Masuk'}
        </button>
      </div>
    </div>
  );
}

export default function MasukPage() {
  return (
    <Suspense fallback={null}>
      <PinPad />
    </Suspense>
  );
}
