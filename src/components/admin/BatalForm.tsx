'use client';

import { useState } from 'react';
import { ALASAN_BATAL, BATAL, tandaBatal } from '@/lib/bisnis';
import { cx } from '@/lib/format';
import { Field, Modal } from './ui';

/** Batalkan pesanan beserta alasannya. Datanya tidak dihapus. */
export function BatalForm({ t, tindakan, onClose, onBatal }: { t: { id: string; nama: string; perangkat: string }; tindakan: string; onClose: () => void; onBatal: (isi: { status: string; tindakan: string }) => Promise<unknown> }) {
  const [pilih, setPilih] = useState(ALASAN_BATAL[0]);
  const [lain, setLain] = useState('');
  const simpan = async () => {
    const alasan = (pilih || lain).trim();
    if (!alasan) throw new Error('Tulis alasannya dulu.');
    await onBatal({ status: BATAL, tindakan: tandaBatal(alasan, tindakan) });
  };
  return (
    <Modal open onClose={onClose} onSubmit={simpan} title={`Batalkan ${t.id}?`} submit="Batalkan pesanan" kembali="Kembali" bahaya>
      <p className="text-body-s text-ink-500">
        {[t.perangkat, t.nama.trim()].filter(Boolean).join(' · ')}. Tiket ini hilang dari daftar aktif, tapi datanya tetap ada dan bisa diaktifkan lagi.
      </p>
      <fieldset>
        <legend className="label">Alasan</legend>
        <div className="space-y-1.5">
          {[...ALASAN_BATAL, ''].map((a) => (
            <label key={a} className={cx('flex cursor-pointer items-center gap-2.5 rounded-sm px-3 py-2 text-body-s ring-1 ring-inset', pilih === a ? 'bg-ink-50 font-medium ring-ink-950' : 'ring-ink-200 hover:ring-ink-400')}>
              <input type="radio" name="alasan" className="h-4 w-4 accent-black" checked={pilih === a} onChange={() => setPilih(a)} />
              {a || 'Alasan lain'}
            </label>
          ))}
        </div>
      </fieldset>
      {!pilih && (
        <Field label="Tulis alasannya">
          <input className="input" value={lain} maxLength={100} onChange={(e) => setLain(e.target.value)} autoFocus />
        </Field>
      )}
    </Modal>
  );
}
