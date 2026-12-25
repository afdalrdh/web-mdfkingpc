'use client';

import Image from 'next/image';
import { Suspense, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { forgetAll } from '@/components/admin/api';

function Masuk() {
  const params = useSearchParams();
  const [pakaiPin, setPakaiPin] = useState(false);
  const [lihat, setLihat] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const kirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pakaiPin ? { pin: f.get('sandi') } : { user: f.get('user'), sandi: f.get('sandi') }),
      });
      const json = await res.json().catch(() => ({ ok: false, error: 'Server tidak merespons. Coba lagi.' }));
      if (!json.ok) throw new Error(json.error);
      forgetAll();
      const next = params.get('next');
      window.location.href = next && /^\/admin(\/|$)/.test(next) ? next : '/admin';
    } catch (x) {
      setErr((x as Error).message);
      setBusy(false);
    }
  };

  const isian = 'w-full rounded-sm border border-ink-800 bg-ink-900 px-4 py-3 text-body text-ink-0 placeholder:text-ink-500 focus:border-ink-400 focus:outline-none';
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-950 px-6 py-10 text-ink-0">
      <Image src="/logo-mark-white.png" alt="MDFKINGPC" width={56} height={53} priority />
      <h1 className="mt-6 font-title text-h3">Masuk admin</h1>
      <p className="mt-2 text-center text-body-s text-ink-400">{pakaiPin ? 'PIN hanya untuk menyiapkan akun pertama.' : 'Pakai username dan kata sandi dari super admin.'}</p>
      <form onSubmit={kirim} className="mt-8 w-full max-w-sm space-y-4">
        {!pakaiPin && (
          <label className="block">
            <span className="mb-1.5 block text-caption font-semibold text-ink-300">Username</span>
            <input name="user" className={isian} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required autoFocus />
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block text-caption font-semibold text-ink-300">{pakaiPin ? 'PIN' : 'Kata sandi'}</span>
          <span className="relative block">
            <input key={pakaiPin ? 'pin' : 'sandi'} name="sandi" type={lihat ? 'text' : 'password'} inputMode={pakaiPin ? 'numeric' : undefined} className={`${isian} pr-12`} autoComplete={pakaiPin ? 'off' : 'current-password'} required />
            <button type="button" onClick={() => setLihat((v) => !v)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ink-400" aria-label={lihat ? 'Sembunyikan' : 'Tampilkan'}>
              {lihat ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </span>
        </label>
        {err && <p className="text-body-s text-red-400" role="alert">{err}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? 'Memeriksa' : 'Masuk'}</button>
      </form>
      <button type="button" onClick={() => { setPakaiPin((v) => !v); setErr(''); }} className="mt-6 text-caption text-ink-400 underline">
        {pakaiPin ? 'Masuk dengan username' : 'Pertama kali? Masuk dengan PIN'}
      </button>
    </div>
  );
}

export default function MasukPage() {
  return (
    <Suspense fallback={null}>
      <Masuk />
    </Suspense>
  );
}
