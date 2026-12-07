'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import type { Field } from './schemas';
import { uploadImage } from './api';
import { cx, slugify } from '@/lib/format';

type Ctx = { priceGroups: { id: string; title: string }[] };

function move<T>(arr: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function RowTools({ onUp, onDown, onDelete }: { onUp: () => void; onDown: () => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" onClick={onUp} className="flex h-9 w-8 items-center justify-center text-ink-400 hover:text-ink-950" aria-label="Naik">
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={onDown} className="flex h-9 w-8 items-center justify-center text-ink-400 hover:text-ink-950" aria-label="Turun">
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={onDelete} className="flex h-9 w-8 items-center justify-center text-ink-400 hover:text-red-500" aria-label="Hapus">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function AddBtn({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className="mt-2 inline-flex items-center gap-1 rounded-sm border border-dashed border-ink-300 px-3 py-2 text-caption font-semibold hover:border-ink-950">
      <Plus className="h-3.5 w-3.5" /> {children}
    </button>
  );
}

function ImageInput({ value, onChange, compact }: { value: string; onChange: (v: string) => void; compact?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      onChange(await uploadImage(f));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  };
  return (
    <div className={cx('flex gap-3', compact ? 'items-center' : 'items-start')}>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-ink-200 bg-ink-100 text-ink-400 hover:border-ink-950"
        aria-label="Unggah foto"
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : value ? <Image src={value} alt="" fill sizes="80px" className="object-cover" /> : <ImagePlus className="h-5 w-5" />}
      </button>
      <div className="min-w-0 flex-1">
        <input className="input" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="/img/foto.jpg atau https://..." />
        <div className="mt-1.5 flex gap-3 text-caption">
          <button type="button" onClick={() => ref.current?.click()} className="font-semibold text-blue-700">
            Unggah dari HP/komputer
          </button>
          {value && (
            <button type="button" onClick={() => onChange('')} className="text-ink-500">
              Hapus
            </button>
          )}
        </div>
        {err && <p className="mt-1 text-caption text-red-500">{err}</p>}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}

export function FieldInput({ field, value, onChange, item, ctx }: { field: Field; value: any; onChange: (v: any, extra?: any) => void; item: any; ctx: Ctx }) {
  switch (field.type) {
    case 'text':
      return <input className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'slug':
      return (
        <div className="flex gap-2">
          <input className="input" value={value ?? ''} onChange={(e) => onChange(slugify(e.target.value))} />
          {field.slugFrom && (
            <button type="button" onClick={() => onChange(slugify(String(item[field.slugFrom!] || '')))} className="shrink-0 rounded-sm border border-ink-200 px-3 text-caption font-semibold">
              Dari judul
            </button>
          )}
        </div>
      );
    case 'date':
      return <input type="date" className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return (
        <input
          className="input"
          inputMode="numeric"
          value={value ? Number(value).toLocaleString('id-ID') : '0'}
          onChange={(e) => onChange(Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}
        />
      );
    case 'textarea':
      return <textarea className="input min-h-24" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'markdown':
      return <textarea className="input min-h-96 font-mono text-caption" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'bool':
      return (
        <label className="flex cursor-pointer items-center gap-3">
          <span className={cx('relative h-6 w-11 rounded-full transition-colors', value ? 'bg-red-500' : 'bg-ink-300')}>
            <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-ink-0 shadow transition-transform', value ? 'translate-x-5' : 'translate-x-0.5')} />
          </span>
          <input type="checkbox" className="sr-only" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span className="text-body-s">{value ? 'Ya' : 'Tidak'}</span>
        </label>
      );
    case 'select': {
      const opts = field.options || [];
      return (
        <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {value && !opts.includes(value) && <option value={value}>{value}</option>}
          {opts.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }
    case 'multiselect': {
      const opts = field.optionsFrom === 'priceGroups' ? ctx.priceGroups.map((g) => ({ v: g.id, l: g.title })) : (field.options || []).map((o) => ({ v: o, l: o }));
      const cur: string[] = Array.isArray(value) ? value : [];
      return (
        <div className="flex flex-wrap gap-2">
          {opts.map((o) => {
            const on = cur.includes(o.v);
            return (
              <button
                key={o.v}
                type="button"
                onClick={() => onChange(on ? cur.filter((x) => x !== o.v) : [...cur, o.v])}
                className={cx('rounded-full border px-3 py-1.5 text-caption font-semibold', on ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200')}
              >
                {o.l}
              </button>
            );
          })}
        </div>
      );
    }
    case 'image':
      return <ImageInput value={value || ''} onChange={onChange} />;
    case 'images': {
      const list: string[] = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-3">
          {list.map((src, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex-1">
                <ImageInput compact value={src} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} />
              </div>
              <RowTools onUp={() => onChange(move(list, i, -1))} onDown={() => onChange(move(list, i, 1))} onDelete={() => onChange(list.filter((_, j) => j !== i))} />
            </div>
          ))}
          {list.length < 8 && <AddBtn onClick={() => onChange([...list, ''])}>Tambah foto</AddBtn>}
        </div>
      );
    }
    case 'strings': {
      const list: string[] = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-2">
          {list.map((s, i) => (
            <div key={i} className="flex items-center gap-1">
              <input className="input" value={s} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
              <RowTools onUp={() => onChange(move(list, i, -1))} onDown={() => onChange(move(list, i, 1))} onDelete={() => onChange(list.filter((_, j) => j !== i))} />
            </div>
          ))}
          <AddBtn onClick={() => onChange([...list, ''])}>Tambah</AddBtn>
        </div>
      );
    }
    case 'pairs': {
      const [ka, kb] = field.pairKeys || ['label', 'value'];
      const [la, lb] = field.pairLabels || ['Nama', 'Nilai'];
      const list: any[] = Array.isArray(value) ? value : [];
      const long = ka === 'q';
      return (
        <div className="space-y-3">
          {list.map((row, i) => (
            <div key={i} className="flex items-start gap-1 rounded-sm border border-ink-200 bg-ink-50 p-2.5">
              <div className={cx('grid flex-1 gap-2', long ? '' : 'sm:grid-cols-2')}>
                <input className="input" placeholder={la} value={row[ka] ?? ''} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, [ka]: e.target.value } : x)))} />
                {long ? (
                  <textarea className="input min-h-20" placeholder={lb} value={row[kb] ?? ''} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, [kb]: e.target.value } : x)))} />
                ) : (
                  <input className="input" placeholder={lb} value={row[kb] ?? ''} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, [kb]: e.target.value } : x)))} />
                )}
              </div>
              <RowTools onUp={() => onChange(move(list, i, -1))} onDown={() => onChange(move(list, i, 1))} onDelete={() => onChange(list.filter((_, j) => j !== i))} />
            </div>
          ))}
          <AddBtn onClick={() => onChange([...list, { [ka]: '', [kb]: '' }])}>{`Tambah ${la.toLowerCase()}`}</AddBtn>
        </div>
      );
    }
    case 'objects': {
      const sub = field.fields || [];
      const blankObj = () => Object.fromEntries(sub.map((f) => [f.key, f.type === 'pairs' ? [] : '']));
      if (field.optional) {
        // satu objek opsional
        if (!value || typeof value !== 'object') return <AddBtn onClick={() => onChange(blankObj())}>Tambahkan</AddBtn>;
        return (
          <div className="rounded-sm border border-ink-200 bg-ink-50 p-3">
            <FieldGrid fields={sub} item={value} onChange={onChange} ctx={ctx} />
            <button type="button" onClick={() => onChange(null)} className="mt-3 inline-flex items-center gap-1 text-caption text-red-500">
              <X className="h-3.5 w-3.5" /> Hapus bagian ini
            </button>
          </div>
        );
      }
      const list: any[] = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-3">
          {list.map((obj, i) => (
            <div key={i} className="rounded-sm border border-ink-200 bg-ink-50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-caption font-bold text-ink-500">#{i + 1}</span>
                <RowTools onUp={() => onChange(move(list, i, -1))} onDown={() => onChange(move(list, i, 1))} onDelete={() => onChange(list.filter((_, j) => j !== i))} />
              </div>
              <FieldGrid fields={sub} item={obj} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} ctx={ctx} />
            </div>
          ))}
          <AddBtn onClick={() => onChange([...list, blankObj()])}>Tambah</AddBtn>
        </div>
      );
    }
    case 'table': {
      // field 'rows' + kolom diambil dari item.columns
      const cols: string[] = Array.isArray(item.columns) ? item.columns : [];
      const rows: string[][] = Array.isArray(value) ? value : [];
      const setCols = (c: string[]) => onChange(rows.map((r) => c.map((_, j) => r[j] ?? '')), c);
      return (
        <TableEditor cols={cols} rows={rows} onRows={(r) => onChange(r)} onCols={setCols} />
      );
    }
    default:
      return null;
  }
}

function TableEditor({ cols, rows, onRows, onCols }: { cols: string[]; rows: string[][]; onRows: (r: string[][]) => void; onCols: (c: string[]) => void }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="label">Kolom</p>
        <div className="flex flex-wrap items-center gap-2">
          {cols.map((c, i) => (
            <div key={i} className="flex items-center gap-1">
              <input className="input w-40" value={c} onChange={(e) => onCols(cols.map((x, j) => (j === i ? e.target.value : x)))} />
              {cols.length > 1 && (
                <button type="button" onClick={() => onCols(cols.filter((_, j) => j !== i))} className="text-ink-400 hover:text-red-500" aria-label="Hapus kolom">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          {cols.length < 5 && (
            <button type="button" onClick={() => onCols([...cols, 'Kolom'])} className="text-caption font-semibold text-blue-700">
              + Kolom
            </button>
          )}
        </div>
      </div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-1">
            <div className="grid flex-1 gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(cols.length, 1)}, minmax(0, 1fr))` }}>
              {cols.map((_, j) => (
                <input key={j} className="input" placeholder={cols[j]} value={r[j] ?? ''} onChange={(e) => onRows(rows.map((x, k) => (k === i ? cols.map((__, m) => (m === j ? e.target.value : x[m] ?? '')) : x)))} />
              ))}
            </div>
            <RowTools onUp={() => onRows(move(rows, i, -1))} onDown={() => onRows(move(rows, i, 1))} onDelete={() => onRows(rows.filter((_, k) => k !== i))} />
          </div>
        ))}
        <AddBtn onClick={() => onRows([...rows, cols.map(() => '')])}>Tambah baris</AddBtn>
      </div>
    </div>
  );
}

export function FieldGrid({ fields, item, onChange, ctx }: { fields: Field[]; item: any; onChange: (v: any) => void; ctx: Ctx }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={f.half ? '' : 'sm:col-span-2'}>
          <label className="label">{f.label}</label>
          <FieldInput
            field={f}
            value={item?.[f.key]}
            item={item || {}}
            ctx={ctx}
            onChange={(v: any, extra?: any) => {
              const next = { ...(item || {}), [f.key]: v };
              if (f.type === 'table' && extra) next.columns = extra;
              onChange(next);
            }}
          />
          {f.help && <p className="mt-1 text-caption text-ink-500">{f.help}</p>}
        </div>
      ))}
    </div>
  );
}
