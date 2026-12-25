'use client';

import Image from 'next/image';
import { useId, useRef, useState, type CSSProperties, type ClipboardEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Bold01 as Bold, ChevronDown, Heading02 as Heading2, ImagePlus, Image01 as Images, Link01 as Link2, List, Loading01 as Loader2, Plus, Star01 as Star, Trash01 as Trash2, X } from '@untitledui/icons';
import type { Field } from './schemas';
import { uploadImage } from './api';
import { cx, normalizePhone, slugify } from '@/lib/format';
import { KOLOM_HARGA, rapikanHarga } from '@/lib/harga';
import { renderMarkdown } from '@/lib/markdown';

export interface FieldCtx {
  priceGroups: { id: string; title: string }[];
  gallery: string[]; // foto yang sudah ada di website
}
type Patch = Record<string, unknown>;

function move<T>(arr: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

const tool = 'flex h-10 w-9 items-center justify-center rounded-sm text-ink-500 hover:bg-ink-100 hover:text-ink-950 disabled:opacity-30';

function RowTools({ i, n, onMove, onDelete, compact }: { compact?: boolean; i: number; n: number; onMove: (d: number) => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 items-center">
      {n > 1 && (
        <span className={cx('flex', compact && 'hidden sm:flex')}>
          <button type="button" onClick={() => onMove(-1)} disabled={i === 0} className={tool} aria-label="Pindah ke atas">
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={i === n - 1} className={tool} aria-label="Pindah ke bawah">
            <ArrowDown className="h-4 w-4" />
          </button>
        </span>
      )}
      <button type="button" onClick={onDelete} className={cx(tool, 'hover:text-red-500')} aria-label="Hapus">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function AddBtn({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-center gap-2 rounded-sm border border-dashed border-ink-300 px-3 py-2 text-body-s font-semibold text-ink-700 transition-colors hover:border-ink-950 hover:text-ink-950">
      <Plus className="h-4 w-4" /> {children}
    </button>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-green-600' : 'bg-ink-300')}>
      <span className={cx('absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-ink-0 shadow transition-transform', on && 'translate-x-4')} />
    </button>
  );
}

/** Angka rupiah dengan titik ribuan otomatis. */
export function MoneyInput({ value, onChange, id, label }: { value: number; onChange: (v: number) => void; id?: string; label?: string }) {
  return (
    <span className="relative block">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-body-s text-ink-500">Rp</span>
      <input
        id={id}
        aria-label={label}
        className="input !pl-9"
        inputMode="numeric"
        value={Number(value || 0).toLocaleString('id-ID')}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}
      />
    </span>
  );
}

function ImageInput({ value, onChange, gallery, onRemove }: { value: string; onChange: (v: string) => void; gallery: string[]; onRemove?: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [over, setOver] = useState(false);
  const [panel, setPanel] = useState<'' | 'galeri' | 'link'>('');
  const pick = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setErr('File ini bukan foto. Pilih JPG, PNG, atau WebP.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      onChange(await uploadImage(f));
      setPanel('');
    } catch (e) {
      setErr(`Foto gagal diunggah. ${(e as Error).message}`);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  };
  const small = 'inline-flex items-center gap-1.5 rounded-sm border border-ink-200 bg-ink-0 px-3 py-2 text-caption font-semibold hover:border-ink-950';
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => ref.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            pick(e.dataTransfer.files?.[0]);
          }}
          className={cx(
            'relative flex aspect-4/3 w-full shrink-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-sm border bg-ink-100 text-caption text-ink-500 transition-colors hover:border-ink-950 sm:w-44',
            over ? 'border-2 border-blue-500' : value ? 'border-ink-200' : 'border-dashed border-ink-300',
          )}
          aria-label={value ? 'Ganti foto' : 'Unggah foto'}
        >
          {value && <Image src={value} alt="" fill sizes="350px" className="object-cover" />}
          {busy ? (
            <span className="absolute inset-0 flex items-center justify-center bg-ink-0/80">
              <Loader2 className="h-6 w-6 animate-spin" />
            </span>
          ) : (
            !value && (
              <>
                <ImagePlus className="h-6 w-6" /> Klik atau seret foto ke sini
              </>
            )
          )}
        </button>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => ref.current?.click()} className={small}>
            <ImagePlus className="h-4 w-4" /> {value ? 'Ganti foto' : 'Unggah foto'}
          </button>
          <button type="button" onClick={() => setPanel(panel === 'galeri' ? '' : 'galeri')} className={small} aria-expanded={panel === 'galeri'}>
            <Images className="h-4 w-4" /> Foto yang sudah ada
          </button>
          <button type="button" onClick={() => setPanel(panel === 'link' ? '' : 'link')} className={small} aria-expanded={panel === 'link'}>
            <Link2 className="h-4 w-4" /> Link
          </button>
          {(value || onRemove) && (
            <button type="button" onClick={onRemove || (() => onChange(''))} className={cx(small, 'text-red-500')}>
              <Trash2 className="h-4 w-4" /> Hapus
            </button>
          )}
        </div>
      </div>
      {err && (
        <p role="alert" className="mt-2 text-caption text-red-500">
          {err}
        </p>
      )}
      {panel === 'link' && <input className="input mt-3" aria-label="Link foto" value={value || ''} onChange={(e) => onChange(e.target.value.trim())} placeholder="https://..." />}
      {panel === 'galeri' && (
        <div className="mt-3 grid max-h-72 grid-cols-4 gap-2 overflow-y-auto rounded-sm border border-ink-200 bg-ink-0 p-2 sm:grid-cols-6">
          {gallery.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                onChange(g);
                setPanel('');
              }}
              className={cx('relative aspect-square overflow-hidden rounded-sm bg-ink-100', g === value && 'outline outline-2 outline-blue-500')}
              aria-label="Pakai foto ini"
            >
              <Image src={g} alt="" fill sizes="110px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}

function MarkdownInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [view, setView] = useState(false);
  // Bungkus teks terpilih, atau beri awalan di awal baris.
  const apply = (kind: 'h' | 'b' | 'l' | 'a') => {
    const el = ref.current;
    if (!el) return;
    const [a, b] = [el.selectionStart, el.selectionEnd];
    const sel = value.slice(a, b);
    const line = value.lastIndexOf('\n', a - 1) + 1;
    let next = value;
    let pos: [number, number] = [a, b];
    if (kind === 'b') {
      const t = sel || 'teks tebal';
      next = `${value.slice(0, a)}**${t}**${value.slice(b)}`;
      pos = [a + 2, a + 2 + t.length];
    } else if (kind === 'a') {
      const t = sel || 'teks link';
      next = `${value.slice(0, a)}[${t}](https://)${value.slice(b)}`;
      pos = [a + t.length + 3, a + t.length + 11];
    } else if (kind === 'h') {
      next = `${value.slice(0, line)}## ${value.slice(line)}`;
      pos = [a + 3, b + 3];
    } else {
      const block = value.slice(line, b);
      const done = block.split('\n').map((x) => `- ${x}`).join('\n');
      next = value.slice(0, line) + done + value.slice(b);
      pos = [line + done.length, line + done.length];
    }
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(...pos);
    });
  };
  const btn = 'inline-flex h-10 items-center gap-1.5 rounded-sm px-2.5 text-caption font-semibold text-ink-700 hover:bg-ink-100';
  return (
    <div className="overflow-hidden rounded-sm border border-ink-200 bg-ink-0 focus-within:border-ink-950">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-ink-200 p-1">
        {!view && (
          <>
            <button type="button" onClick={() => apply('h')} className={btn}>
              <Heading2 className="h-4 w-4" /> Subjudul
            </button>
            <button type="button" onClick={() => apply('b')} className={btn}>
              <Bold className="h-4 w-4" /> Tebal
            </button>
            <button type="button" onClick={() => apply('l')} className={btn}>
              <List className="h-4 w-4" /> Poin
            </button>
            <button type="button" onClick={() => apply('a')} className={btn}>
              <Link2 className="h-4 w-4" /> Link
            </button>
          </>
        )}
        <button type="button" onClick={() => setView((v) => !v)} className={cx(btn, 'ml-auto text-blue-700')}>
          {view ? 'Kembali menulis' : 'Lihat hasil'}
        </button>
      </div>
      {view ? (
        <div className="prose-article min-h-96 px-5 pb-8">{renderMarkdown(value)}</div>
      ) : (
        <textarea id={id} ref={ref} className="block min-h-96 w-full resize-y bg-transparent p-4 text-body leading-relaxed outline-none" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Tulis isi artikel. Beri satu baris kosong untuk paragraf baru." />
      )}
    </div>
  );
}

function StarsInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const nums = [0, 1, 2, 3, 4].map((i) => Number(String(value || '').split(',')[i]?.replace(/\D/g, '')) || 0);
  return (
    <div className="grid grid-cols-5 gap-2">
      {nums.map((n, i) => (
        <label key={i} className="block">
          <span className="mb-1 flex items-center gap-1 text-caption text-ink-500">
            {5 - i} <Star className="h-3 w-3 fill-current" />
          </span>
          <input className="input" inputMode="numeric" value={n} onFocus={(e) => e.target.select()} onChange={(e) => onChange(nums.map((x, j) => (j === i ? Number(e.target.value.replace(/\D/g, '')) || 0 : x)).join(', '))} />
        </label>
      ))}
    </div>
  );
}

const blankOf = (fields: Field[]) => Object.fromEntries(fields.map((f) => [f.key, f.type === 'pairs' ? [] : f.type === 'bool' ? true : '']));

/** Daftar isian yang bisa dibuka-tutup, supaya halaman tetap pendek. */
function ObjectList({ field, list, onChange, ctx }: { field: Field; list: any[]; onChange: (v: any[]) => void; ctx: FieldCtx }) {
  const sub = field.fields || [];
  const [open, setOpen] = useState<number | null>(list.length === 1 ? 0 : null);
  const has = (k: string) => sub.some((f) => f.key === k);
  const titleKey = has('title') ? 'title' : has('name') ? 'name' : sub[0].key;
  const noteKey = ['price', 'quote', 'text', 'address'].find((k) => has(k) && k !== titleKey);
  return (
    <div className="space-y-2.5">
      {list.map((obj, i) => {
        const on = open === i;
        const head = [obj.badge || obj.tier, obj[titleKey]].filter(Boolean).join(' · ');
        const tools = (
          <RowTools
            i={i}
            n={list.length}
            onMove={(d) => {
              onChange(move(list, i, d));
              if (on) setOpen(i + d);
            }}
            onDelete={() => {
              onChange(list.filter((_, j) => j !== i));
              setOpen(null);
            }}
          />
        );
        return (
          <div key={i} className="rounded-sm border border-ink-200 bg-ink-0">
            <div className="flex items-center gap-1 p-2">
              <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex min-w-0 flex-1 items-center gap-3 rounded-sm p-1 text-left">
                {has('image') && <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-sm bg-ink-100">{obj.image && <Image src={obj.image} alt="" fill sizes="56px" className="object-cover" />}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-s font-semibold">{head || '(belum diisi)'}</span>
                  {noteKey && obj[noteKey] && <span className="block truncate text-caption text-ink-500">{obj[noteKey]}</span>}
                </span>
                <ChevronDown className={cx('h-4 w-4 shrink-0 text-ink-500 transition-transform', on && 'rotate-180')} />
              </button>
              {has('active') && <Toggle on={Boolean(obj.active)} onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, active: v } : x)))} label={`Tampilkan ${head}`} />}
              <span className="hidden sm:block">{tools}</span>
            </div>
            {on && (
              <div className="border-t border-ink-200 p-4">
                <FieldGrid fields={sub.filter((f) => f.key !== 'active')} item={obj} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} ctx={ctx} />
                <div className="mt-3 flex justify-end sm:hidden">{tools}</div>
              </div>
            )}
          </div>
        );
      })}
      <AddBtn
        onClick={() => {
          onChange([...list, blankOf(sub)]);
          setOpen(list.length);
        }}
      >
        {field.addLabel || 'Tambah'}
      </AddBtn>
    </div>
  );
}

export function FieldInput({ field, value, onChange, item, ctx, id }: { field: Field; value: any; onChange: (v: any, patch?: Patch) => void; item: any; ctx: FieldCtx; id: string }) {
  switch (field.type) {
    case 'text':
      return <input id={id} className="input" value={value ?? ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
    case 'slug':
      return <input id={id} className="input" value={value ?? ''} placeholder="Dibuat otomatis saat disimpan" onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))} onBlur={(e) => onChange(slugify(e.target.value))} />;
    case 'whatsapp':
      return (
        <input
          id={id}
          className="input"
          inputMode="tel"
          value={item.whatsappDisplay ?? ''}
          placeholder="0812-3456-7890"
          onChange={(e) => onChange(normalizePhone(e.target.value), { whatsappDisplay: e.target.value })}
        />
      );
    case 'stars':
      return <StarsInput value={value} onChange={onChange} />;
    case 'date':
      return <input id={id} type="date" className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return /harga/i.test(field.label) ? (
        <MoneyInput id={id} value={value} onChange={onChange} />
      ) : (
        <input id={id} className="input" inputMode="numeric" value={Number(value || 0).toLocaleString('id-ID')} onFocus={(e) => e.target.select()} onChange={(e) => onChange(Number(e.target.value.replace(/[^0-9]/g, '')) || 0)} />
      );
    case 'textarea':
      return <textarea id={id} className="input min-h-24" value={value ?? ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
    case 'markdown':
      return <MarkdownInput id={id} value={value ?? ''} onChange={onChange} />;
    case 'bool':
      return <Toggle on={Boolean(value)} onChange={onChange} label={field.label} />;
    case 'select': {
      const opts = field.options || [];
      return (
        <select id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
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
                aria-pressed={on}
                onClick={() => onChange(on ? cur.filter((x) => x !== o.v) : [...cur, o.v])}
                className={cx('rounded-sm border px-3.5 py-2 text-caption font-semibold', on ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200 bg-ink-0')}
              >
                {o.l}
              </button>
            );
          })}
        </div>
      );
    }
    case 'image':
      return <ImageInput value={value || ''} onChange={onChange} gallery={ctx.gallery} />;
    case 'images': {
      const list: string[] = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-3">
          {list.map((src, i) => (
            <div key={i} className="rounded-sm border border-ink-200 p-3">
              <div className="mb-2 flex items-center justify-between text-caption font-semibold text-ink-500">
                {i === 0 ? 'Foto utama' : `Foto ${i + 1}`}
                {i > 0 && (
                  <button type="button" onClick={() => onChange([src, ...list.filter((_, j) => j !== i)])} className="text-blue-700">
                    Jadikan foto utama
                  </button>
                )}
              </div>
              <ImageInput value={src} gallery={ctx.gallery} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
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
              <input className="input" aria-label={`${field.label} ${i + 1}`} value={s} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
              <RowTools i={i} n={list.length} onMove={(d) => onChange(move(list, i, d))} onDelete={() => onChange(list.filter((_, j) => j !== i))} />
            </div>
          ))}
          <AddBtn onClick={() => onChange([...list, ''])}>{field.addLabel || 'Tambah'}</AddBtn>
        </div>
      );
    }
    case 'pairs': {
      const [ka, kb] = field.pairKeys || ['label', 'value'];
      const [la, lb] = field.pairLabels || ['Nama', 'Nilai'];
      const list: any[] = Array.isArray(value) ? value : [];
      const long = ka === 'q';
      const set = (i: number, k: string, v: string) => onChange(list.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
      return (
        <div className="space-y-2">
          {list.map((row, i) => (
            <div key={i} className={cx('flex items-start gap-1', long && 'rounded-sm border border-ink-200 p-3')}>
              <div className={cx('grid min-w-0 flex-1 gap-2', !long && 'grid-cols-2')}>
                <input className={cx('input', long && 'font-semibold')} aria-label={la} placeholder={la} value={row[ka] ?? ''} onChange={(e) => set(i, ka, e.target.value)} />
                {long ? (
                  <textarea className="input min-h-20" aria-label={lb} placeholder={lb} value={row[kb] ?? ''} onChange={(e) => set(i, kb, e.target.value)} />
                ) : (
                  <input className="input" aria-label={lb} placeholder={lb} value={row[kb] ?? ''} onChange={(e) => set(i, kb, e.target.value)} />
                )}
              </div>
              <RowTools i={i} n={list.length} onMove={(d) => onChange(move(list, i, d))} onDelete={() => onChange(list.filter((_, j) => j !== i))} />
            </div>
          ))}
          <AddBtn onClick={() => onChange([...list, { [ka]: '', [kb]: '' }])}>{field.addLabel || `Tambah ${la.toLowerCase()}`}</AddBtn>
        </div>
      );
    }
    case 'objects': {
      if (field.optional) {
        if (!value || typeof value !== 'object') return <AddBtn onClick={() => onChange(blankOf(field.fields || []))}>Tambahkan</AddBtn>;
        return (
          <div className="rounded-sm border border-ink-200 p-4">
            <FieldGrid fields={field.fields || []} item={value} onChange={onChange} ctx={ctx} />
            <button type="button" onClick={() => onChange(null)} className="mt-4 inline-flex items-center gap-1.5 text-caption font-semibold text-red-500">
              <X className="h-4 w-4" /> Hapus bagian ini
            </button>
          </div>
        );
      }
      return <ObjectList field={field} list={Array.isArray(value) ? value : []} onChange={onChange} ctx={ctx} />;
    }
    case 'table':
      return <TableEditor cols={Array.isArray(item.columns) ? item.columns : []} rows={Array.isArray(value) ? value : []} onChange={(rows, columns) => onChange(rows, columns ? { columns } : undefined)} />;
    default:
      return null;
  }
}

function TableEditor({ cols, rows, onChange }: { cols: string[]; rows: string[][]; onChange: (rows: string[][], cols?: string[]) => void }) {
  const [editCols, setEditCols] = useState(false);
  const set = (i: number, j: number, v: string) => onChange(rows.map((r, k) => (k === i ? cols.map((_, m) => (m === j ? v : r[m] ?? '')) : r)));
  // Tempel dari Excel / Google Sheets: kolom dipisah tab, baris dipisah enter.
  const paste = (e: ClipboardEvent, i: number, j: number) => {
    const text = e.clipboardData.getData('text/plain').replace(/\r/g, '').replace(/\n$/, '');
    if (!/[\t\n]/.test(text)) return;
    e.preventDefault();
    const next = rows.map((r) => cols.map((_, m) => r[m] ?? ''));
    text.split('\n').forEach((line, di) => {
      while (next.length <= i + di) next.push(cols.map(() => ''));
      line.split('\t').forEach((cell, dj) => {
        if (j + dj < cols.length) next[i + di][j + dj] = cell.trim();
      });
    });
    onChange(next);
  };
  // Di HP, tabel dengan lebih dari 2 kolom ditumpuk supaya isinya terbaca.
  const grid = { '--kolom': `repeat(${Math.max(cols.length, 1)}, minmax(0, 1fr))` } as CSSProperties;
  const stack = cols.length > 2;
  const gridCls = cx('grid min-w-0 flex-1 gap-2', stack ? 'sm:[grid-template-columns:var(--kolom)]' : '[grid-template-columns:var(--kolom)]');
  return (
    <div>
      <div className="mb-2 flex items-center gap-1">
        <div className={cx(gridCls, stack && !editCols && 'hidden sm:grid')} style={grid}>
          {cols.map((c, i) =>
            editCols ? (
              <span key={i} className="flex items-center">
                <input className="input" aria-label={`Nama kolom ${i + 1}`} value={c} onChange={(e) => onChange(rows, cols.map((x, j) => (j === i ? e.target.value : x)))} />
                {cols.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onChange(rows.map((r) => r.filter((_, j) => j !== i)), cols.filter((_, j) => j !== i))}
                    className="px-1.5 text-ink-500 hover:text-red-500"
                    aria-label={`Hapus kolom ${c}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </span>
            ) : (
              <span key={i} className="truncate px-1 text-caption font-semibold text-ink-500">
                {c}
              </span>
            ),
          )}
        </div>
        <button type="button" onClick={() => setEditCols((v) => !v)} className="ml-auto shrink-0 text-right sm:w-[6.75rem] text-caption font-semibold text-blue-700">
          {editCols ? 'Selesai' : 'Ubah kolom'}
        </button>
      </div>
      {editCols && cols.length < 5 && (
        <button type="button" onClick={() => onChange(rows.map((r) => [...cols.map((_, m) => r[m] ?? ''), '']), [...cols, 'Kolom baru'])} className="mb-3 text-caption font-semibold text-blue-700">
          + Tambah kolom
        </button>
      )}
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className={cx('flex items-center gap-1', stack && 'rounded-sm border border-ink-200 p-2 sm:border-0 sm:p-0')}>
            <div className={gridCls} style={grid}>
              {cols.map((c, j) => (
                <input key={j} className="input" placeholder={c} aria-label={`${c}, baris ${i + 1}`} value={r[j] ?? ''} onPaste={(e) => paste(e, i, j)} onBlur={(e) => KOLOM_HARGA.test(c) && rapikanHarga(e.target.value) !== (r[j] ?? '') && set(i, j, rapikanHarga(e.target.value))} onChange={(e) => set(i, j, e.target.value)} />
              ))}
            </div>
            <RowTools compact i={i} n={rows.length} onMove={(d) => onChange(move(rows, i, d))} onDelete={() => onChange(rows.filter((_, k) => k !== i))} />
          </div>
        ))}
        <AddBtn onClick={() => onChange([...rows, cols.map(() => '')])}>Tambah baris</AddBtn>
      </div>
    </div>
  );
}

export function FieldGrid({ fields, item, onChange, ctx, hideLabel }: { fields: Field[]; item: any; onChange: (v: any) => void; ctx: FieldCtx; hideLabel?: boolean }) {
  const uid = useId();
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {fields.map((f) => {
        const id = `${uid}-${f.key}`;
        const len = typeof item?.[f.key] === 'string' ? item[f.key].length : 0;
        const input = (
          <FieldInput id={id} field={f} value={item?.[f.key]} item={item || {}} ctx={ctx} onChange={(v, patch) => onChange({ ...(item || {}), [f.key]: v, ...(patch || {}) })} />
        );
        const help = f.help && <p className="mt-1.5 text-caption text-ink-500">{f.help}</p>;
        if (f.type === 'bool')
          return (
            <div key={f.key} className="flex items-center justify-between gap-4 rounded-sm border border-ink-200 px-4 py-3 sm:col-span-2">
              <div>
                <p className="text-body-s font-semibold">{f.label}</p>
                {help}
              </div>
              {input}
            </div>
          );
        return (
          <div key={f.key} className={cx('min-w-0', !f.half && 'sm:col-span-2')}>
            <div className={cx('mb-1.5 flex items-baseline justify-between gap-3', hideLabel && 'sr-only')}>
              <label htmlFor={id} className="text-body-s font-semibold text-ink-950">
                {f.label}
              </label>
              {f.max && <span className={cx('text-caption', len > f.max ? 'font-semibold text-red-500' : 'text-ink-500')}>{len > f.max ? `${len - f.max} huruf terlalu panjang` : `${len}/${f.max}`}</span>}
            </div>
            {input}
            {help}
          </div>
        );
      })}
    </div>
  );
}
