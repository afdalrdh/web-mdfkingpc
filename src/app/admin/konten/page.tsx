'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Copy, ExternalLink, Loader2, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { api } from '@/components/admin/api';
import { COLLECTIONS, type CollectionDef } from '@/components/admin/schemas';
import { FieldGrid } from '@/components/admin/Fields';
import type { SiteContent } from '@/content/types';
import { cx, slugify } from '@/lib/format';


export default function KontenPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [stored, setStored] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [col, setCol] = useState<CollectionDef | null>(null);
  const [draft, setDraft] = useState<any>(null); // salinan koleksi yang sedang diedit
  const [index, setIndex] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setErr('');
    try {
      const res = await api<{ content: SiteContent; stored: string[] }>('/api/admin/content');
      setContent(res.content);
      setStored(res.stored);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const open = (c: CollectionDef) => {
    if (!content) return;
    setCol(c);
    setDraft(JSON.parse(JSON.stringify(content[c.key])));
    setIndex(c.single ? 0 : null);
    setDirty(false);
    setMsg('');
    setErr('');
    window.scrollTo({ top: 0 });
  };

  const closeCollection = () => {
    if (dirty && !confirm('Perubahan belum disimpan. Tinggalkan?')) return;
    setCol(null);
    setDraft(null);
    setIndex(null);
    setDirty(false);
  };

  const ctx = useMemo(() => ({ priceGroups: ((col?.key === 'prices' ? draft : content?.prices) || []).map((g: any) => ({ id: g.id, title: g.title })) }), [content, draft, col]);

  const setItem = (i: number, v: any) => {
    setDirty(true);
    setMsg('');
    if (col?.single) setDraft(v);
    else setDraft((d: any[]) => d.map((x, j) => (j === i ? v : x)));
  };

  const validate = (): string | null => {
    if (!col || col.single) return null;
    const list: any[] = draft;
    if (['products', 'services', 'articles'].includes(col.key)) {
      const seen = new Set<string>();
      for (const it of list) {
        if (!it.slug) return `"${it[col.titleKey || 'name']}" belum punya slug URL.`;
        if (seen.has(it.slug)) return `Slug "${it.slug}" dipakai lebih dari sekali.`;
        seen.add(it.slug);
      }
    }
    if (col.key === 'prices') {
      for (const g of list) if (!g.id) return `Tabel "${g.title}" belum punya ID.`;
    }
    return null;
  };

  const save = async () => {
    if (!col || !content) return;
    const v = validate();
    if (v) {
      setErr(v);
      return;
    }
    setSaving(true);
    setErr('');
    try {
      await api('/api/admin/content', { method: 'POST', body: JSON.stringify({ collection: col.key, items: draft }) });
      setContent({ ...content, [col.key]: draft });
      setDirty(false);
      setStored((s) => Array.from(new Set([...s, col.key])));
      setMsg('Tersimpan. Website diperbarui dalam beberapa detik.');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const list: any[] = col && !col.single && Array.isArray(draft) ? draft : [];
  const current = col ? (col.single ? draft : index !== null ? list[index] : null) : null;

  const addItem = () => {
    if (!col?.blank) return;
    const item = col.blank();
    if ('slug' in item && !item.slug) item.slug = slugify(item[col.titleKey || 'name'] + '-' + Date.now().toString(36).slice(-4));
    if (col.key === 'prices') item.id = 'tabel-' + Date.now().toString(36).slice(-4);
    setDraft((d: any[]) => [item, ...d]);
    setIndex(0);
    setDirty(true);
  };
  const duplicate = (i: number) => {
    const copy = JSON.parse(JSON.stringify(list[i]));
    if ('slug' in copy) copy.slug = `${copy.slug}-salinan`;
    if (col?.key === 'prices') copy.id = `${copy.id}-salinan`;
    copy[col?.titleKey || 'name'] = `${copy[col?.titleKey || 'name']} (salinan)`;
    setDraft((d: any[]) => [...d.slice(0, i + 1), copy, ...d.slice(i + 1)]);
    setIndex(i + 1);
    setDirty(true);
  };
  const removeItem = (i: number) => {
    if (!confirm('Hapus item ini? Perubahan baru permanen setelah Anda menekan Simpan.')) return;
    setDraft((d: any[]) => d.filter((_, j) => j !== i));
    setIndex(null);
    setDirty(true);
  };
  const moveItem = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setDraft(next);
    setDirty(true);
  };

  const saveBar = col && (
    <div className="fixed inset-x-0 bottom-16 z-20 border-t border-ink-200 bg-ink-0 px-4 py-3 sm:bottom-0">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <p className={cx('text-caption', dirty ? 'font-semibold text-red-500' : 'text-ink-500')}>{dirty ? 'Ada perubahan belum disimpan' : msg || 'Semua perubahan tersimpan'}</p>
        <button type="button" onClick={save} disabled={saving || (!dirty && stored.includes(col.key))} className="btn-primary px-6">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Simpan
        </button>
      </div>
    </div>
  );

  return (
    <AdminFrame
      title={col ? col.label : 'Konten Website'}
      back={
        col ? (
          <button type="button" onClick={index !== null && !col.single ? () => setIndex(null) : closeCollection} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200" aria-label="Kembali">
            <ArrowLeft className="h-4 w-4" />
          </button>
        ) : undefined
      }
    >
      {content && (col ? !stored.includes(col.key) : stored.length === 0) && (
        <div className="mb-4">
          <Notice tone="warn">
            {col ? 'Bagian ini masih memakai konten bawaan dari kode. Tekan Simpan sekali agar tersimpan di Google Sheets (tab Website_CMS).' : 'Konten masih bawaan dari kode. Buka tiap bagian lalu tekan Simpan agar tersimpan di Google Sheets (tab Website_CMS).'}
          </Notice>
        </div>
      )}
      {err && (
        <div className="mb-4">
          <Notice tone="error">{err}</Notice>
        </div>
      )}
      {msg && !dirty && (
        <div className="mb-4">
          <Notice tone="success">{msg}</Notice>
        </div>
      )}

      {!content ? (
        !err && (
          <div className="flex justify-center py-20 text-ink-500">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )
      ) : !col ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {COLLECTIONS.map((c) => {
            const v = content[c.key];
            const count = Array.isArray(v) ? v.length : null;
            return (
              <li key={c.key}>
                <button type="button" onClick={() => open(c)} className="card flex w-full items-center gap-4 p-5 text-left transition-colors hover:border-ink-400">
                  <div className="flex-1">
                    <p className="font-display text-h4 uppercase">
                      {c.label} {count !== null && <span className="text-ink-400">({count})</span>}
                    </p>
                    <p className="mt-1 text-caption text-ink-500">{c.desc}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-ink-400" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : col.single || index !== null ? (
        current && (
          <div className="pb-28">
            {!col.single && index !== null && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <p className="mr-auto font-display text-h4 uppercase">{current[col.titleKey || 'name']}</p>
                {col.previewPath && (
                  <a href={col.previewPath(current)} target="_blank" rel="noopener noreferrer" className="btn-outline px-3 py-2 text-caption">
                    Lihat <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button type="button" onClick={() => duplicate(index)} className="btn-outline px-3 py-2 text-caption">
                  Duplikat <Copy className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => removeItem(index)} className="btn px-3 py-2 text-caption text-red-500 hover:bg-red-50">
                  Hapus <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <div className="card p-5">
              <FieldGrid fields={col.fields} item={current} onChange={(v) => setItem(index ?? 0, v)} ctx={ctx} />
            </div>
            {!col.single && (
              <button type="button" onClick={() => setIndex(null)} className="btn-outline mt-4">
                <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
              </button>
            )}
          </div>
        )
      ) : (
        <div className="pb-28">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-body-s text-ink-500">{col.desc}</p>
            <button type="button" onClick={addItem} className="btn-dark px-4 py-2.5">
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </div>
          <ul className="card divide-y divide-ink-200">
            {list.map((it, i) => {
              const img = col.imageKey?.(it);
              return (
                <li key={i} className="flex items-center gap-2 p-3">
                  <button type="button" onClick={() => setIndex(i)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    {col.imageKey && (
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-ink-100">{img && <Image src={img} alt="" fill sizes="48px" className="object-cover" />}</span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-body-s font-semibold">{it[col.titleKey || 'name'] || '(tanpa judul)'}</span>
                      {col.subtitle && <span className="block truncate text-caption text-ink-500">{col.subtitle(it)}</span>}
                    </span>
                  </button>
                  <button type="button" onClick={() => moveItem(i, -1)} className="flex h-9 w-8 items-center justify-center text-ink-400 hover:text-ink-950" aria-label="Naik">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => moveItem(i, 1)} className="flex h-9 w-8 items-center justify-center text-ink-400 hover:text-ink-950" aria-label="Turun">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <ChevronRight className="h-4 w-4 text-ink-400" />
                </li>
              );
            })}
            {!list.length && <li className="p-6 text-center text-body-s text-ink-500">Belum ada data.</li>}
          </ul>
        </div>
      )}
      {saveBar}
    </AdminFrame>
  );
}
