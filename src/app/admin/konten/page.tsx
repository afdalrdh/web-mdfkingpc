'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowDown, ArrowUp, SwitchVertical01 as ArrowUpDown, Check, ChevronDown, ChevronRight, Copy01 as Copy, LinkExternal01 as ExternalLink, Loading01 as Loader2, Plus, ReverseLeft as RotateCcw, SearchLg as Search, CheckCircle, Trash01 as Trash2, X } from '@untitledui/icons';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { api, apiQuick, forget } from '@/components/admin/api';
import { MENUS, SECTIONS, sectionFields, type FieldGroup, type SectionDef } from '@/components/admin/schemas';
import { FieldGrid, MoneyInput, Toggle, type FieldCtx } from '@/components/admin/Fields';
import { Previews } from '@/components/admin/Previews';
import { defaultContent } from '@/content/defaults';
import type { CollectionKey, SiteContent } from '@/content/types';
import { cx, slugify } from '@/lib/format';
import { KOLOM_HARGA, rapikanHarga } from '@/lib/harga';
import { productReady } from '@/lib/seo';

type Drafts = Partial<Record<CollectionKey, any>>;
interface Toast {
  text: string;
  tone?: 'error';
  undo?: () => void;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** Bagian mana saja yang isinya berbeda dari yang tersimpan. */
function dirtySections(content: SiteContent | null, drafts: Drafts): SectionDef[] {
  if (!content) return [];
  return SECTIONS.filter((s) => {
    const d = drafts[s.key];
    if (d === undefined) return false;
    if (!s.single) return !same(d, content[s.key]);
    const keys = sectionFields(s).flatMap((f) => (f.key === 'whatsapp' ? ['whatsapp', 'whatsappDisplay'] : [f.key]));
    return keys.some((k) => !same(d[k], (content[s.key] as any)[k]));
  });
}

/** Pindahkan perubahan yang belum disimpan ke data terbaru. */
function rebase(d: Drafts, old: SiteContent, now: SiteContent, onLost: () => void): Drafts {
  const out: Drafts = {};
  (Object.keys(d) as CollectionKey[]).forEach((k) => {
    if (same(old[k], now[k])) out[k] = d[k];
    else if (k === 'settings') {
      const changed = Object.entries(d[k]).filter(([f, v]) => !same(v, (old.settings as any)[f]));
      if (changed.length) out[k] = { ...now.settings, ...Object.fromEntries(changed) };
    } else if (!same(d[k], old[k])) onLost();
  });
  return out;
}

/** Lengkapi alamat halaman yang kosong, lalu cek isian wajib. */
function prepare(s: SectionDef, list: any[]): { list: any[]; error?: string; index?: number } {
  const idKey = s.key === 'prices' ? 'id' : ['products', 'services', 'articles'].includes(s.key) ? 'slug' : '';
  const title = s.titleKey || 'name';
  const used = new Set(list.map((x) => x[idKey]).filter(Boolean));
  const out: any[] = [];
  for (let i = 0; i < list.length; i++) {
    const it = { ...list[i] };
    if (!String(it[title] || '').trim()) return { list, index: i, error: `${s.label}: ada ${s.noun} yang belum diberi ${title === 'title' ? 'judul' : 'nama'}.` };
    if (s.key === 'prices' && !it.tab) it.tab = it.title;
    if (s.key === 'prices') it.rows = it.rows.map((r: string[]) => r.map((v, j) => (KOLOM_HARGA.test(it.columns[j] || '') ? rapikanHarga(v || '') : v)));
    if (idKey && !it[idKey]) {
      const base = slugify(it[title]) || 'baru';
      let slug = base;
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
      it[idKey] = slug;
      used.add(slug);
    }
    if (idKey && list.findIndex((x) => x[idKey] === it[idKey]) < i && list[i][idKey]) return { list, index: i, error: `${s.label}: alamat "${it[idKey]}" dipakai dua kali. Ubah salah satunya di bagian Tambahan.` };
    out.push(it);
  }
  return { list: out };
}

function Konten() {
  const router = useRouter();
  const params = useSearchParams();
  const section = SECTIONS.find((s) => s.id === params.get('b')) || null;
  const rawIndex = params.get('i');
  const index = section && !section.single && rawIndex !== null ? Number(rawIndex) : null;

  const [content, setContent] = useState<SiteContent | null>(null);
  const [stored, setStored] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [fresh, setFresh] = useState(false); // false = masih menampilkan salinan
  const shown = useRef<SiteContent | null>(null);
  const [loadErr, setLoadErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('');
  const [sorting, setSorting] = useState(false);

  const go = useCallback((b?: string, i?: number) => router.push(`/admin/konten${b ? `?b=${b}${i !== undefined ? `&i=${i}` : ''}` : ''}`), [router]);

  const load = useCallback(async () => {
    setLoadErr('');
    try {
      await apiQuick<{ at: number; content: SiteContent; stored: string[] }>('/api/admin/content', (res, isFresh) => {
        const old = shown.current;
        shown.current = res.content;
        setContent(res.content);
        setStored(res.stored);
        setFresh(isFresh);
        // Sudah mulai mengubah saat salinan masih tampil: pertahankan, kecuali isinya ternyata berubah di Google Sheets.
        if (old) setDrafts((d) => rebase(d, old, res.content, () => setToast({ text: 'Bagian ini baru saja diubah dari tempat lain. Isinya sudah diperbarui, silakan ulangi perubahan Anda.', tone: 'error' })));
      });
    } catch (e) {
      setLoadErr((e as Error).message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setQ('');
    setFilter('');
    setSorting(false);
  }, [section?.id]);

  const dirty = useMemo(() => dirtySections(content, drafts), [content, drafts]);
  const dirtyKeys = useMemo(() => Array.from(new Set(dirty.map((s) => s.key))), [dirty]);

  useEffect(() => {
    if (!dirty.length) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.undo || toast.tone ? 8000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const valueOf = (key: CollectionKey): any => (drafts[key] !== undefined ? drafts[key] : content?.[key]);
  const setValue = (key: CollectionKey, v: any) => {
    setDrafts((d) => ({ ...d, [key]: v }));
    setToast((t) => (t?.tone === 'error' ? null : t)); // pesan salah hilang begitu isinya diperbaiki
  };

  const save = async () => {
    if (!content || saving || !dirty.length) return;
    if (!fresh) {
      setToast({ text: 'Sebentar, masih mencocokkan dengan data terbaru. Coba simpan lagi beberapa detik lagi.', tone: 'error' });
      load();
      return;
    }
    const ready: Drafts = {};
    for (const key of dirtyKeys) {
      const s = SECTIONS.find((x) => x.key === key)!;
      if (s.single) {
        ready[key] = drafts[key];
        continue;
      }
      const r = prepare(s, drafts[key]);
      if (r.error) {
        setToast({ text: r.error, tone: 'error' });
        go(s.id, r.index);
        return;
      }
      ready[key] = r.list;
    }
    setSaving(true);
    forget('/api/admin/content');
    let done = content;
    try {
      for (const key of dirtyKeys) {
        await api('/api/admin/content', { method: 'POST', body: JSON.stringify({ collection: key, items: ready[key] }) });
        done = { ...done, [key]: ready[key] };
        setContent(done);
        shown.current = done;
        setStored((st) => Array.from(new Set([...st, key])));
        setDrafts((d) => {
          const { [key]: _, ...rest } = d;
          return rest;
        });
      }
      setToast({ text: 'Tersimpan. Website ikut berubah dalam beberapa detik.' });
    } catch (e) {
      setToast({ text: `Belum tersimpan. ${(e as Error).message} Perubahan Anda masih ada di halaman ini.`, tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const discard = () => {
    const before = drafts;
    setDrafts({});
    if (index !== null) go(section?.id);
    setToast({ text: 'Perubahan dibatalkan.', undo: () => setDrafts(before) });
  };

  const ctx: FieldCtx = useMemo(() => {
    const all = JSON.stringify([defaultContent, content, drafts]);
    const found = Array.from(all.matchAll(/"(\/img\/[^"]+|https:\/\/(?:lh3\.googleusercontent\.com|drive\.google\.com|res\.cloudinary\.com)[^"]+)"/g), (m) => m[1]);
    return {
      priceGroups: ((drafts.prices ?? content?.prices) || []).map((g: any) => ({ id: g.id, title: g.title })),
      gallery: Array.from(new Set(found)).reverse(),
    };
  }, [content, drafts]);

  /* ---------- Aksi daftar ---------- */
  const list: any[] = section && !section.single ? valueOf(section.key) || [] : [];
  const setList = (v: any[]) => section && setValue(section.key, v);
  const current = section ? (section.single ? valueOf(section.key) : index !== null ? list[index] : null) : null;
  const titleOf = (it: any) => it?.[section?.titleKey || 'name'] || `${section?.noun || 'item'} baru`;

  const addTo = (s: SectionDef) => {
    if (!s.blank) return;
    setValue(s.key, [s.blank(), ...(valueOf(s.key) || [])]);
    go(s.id, 0);
  };
  const duplicate = (i: number) => {
    if (!section) return;
    const copy = clone(list[i]);
    if ('slug' in copy) copy.slug = '';
    if (section.key === 'prices') copy.id = '';
    copy[section.titleKey || 'name'] = `${titleOf(copy)} (salinan)`;
    setList([...list.slice(0, i + 1), copy, ...list.slice(i + 1)]);
    go(section.id, i + 1);
    setToast({ text: 'Salinan dibuat. Ubah isinya, lalu simpan.' });
  };
  const remove = (i: number) => {
    if (!section) return;
    const before = list;
    const key = section.key;
    setList(list.filter((_, j) => j !== i));
    go(section.id);
    setToast({ text: `"${titleOf(list[i])}" dihapus. Tekan Simpan supaya hilang dari website.`, undo: () => setValue(key, before) });
  };
  const moveItem = (i: number, d: number) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setList(next);
  };
  const patchItem = (i: number, patch: any) => setList(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const resetSection = () => {
    if (!section) return;
    const before = valueOf(section.key);
    const def: any = defaultContent[section.key];
    if (section.single) {
      const keys = sectionFields(section).flatMap((f) => (f.key === 'whatsapp' ? ['whatsapp', 'whatsappDisplay'] : [f.key]));
      setValue(section.key, { ...before, ...Object.fromEntries(keys.map((k) => [k, clone(def[k])])) });
    } else setValue(section.key, clone(def));
    setToast({ text: 'Isi bawaan dimuat. Periksa dulu, lalu tekan Simpan.', undo: () => setValue(section.key, before) });
  };

  /* ---------- Hal yang perlu dicek ---------- */
  const todos = useMemo(() => {
    if (!content) return [];
    const products: any[] = drafts.products ?? content.products;
    const services: any[] = drafts.services ?? content.services;
    const noLink = products.filter((p) => !productReady(p, drafts.settings ?? content.settings)).length;
    const noPhoto = products.filter((p) => !p.images?.[0]).length;
    const noMeta = services.filter((s) => !s.metaDescription || !s.metaTitle).length;
    return [
      noLink && { id: 'produk', text: `${noLink} produk belum punya link Tokopedia sendiri. Tombol belinya masih membuka halaman toko, dan produknya belum didaftarkan ke Google.` },
      noPhoto && { id: 'produk', text: `${noPhoto} produk belum punya foto.` },
      noMeta && { id: 'servis', text: `${noMeta} halaman servis belum punya judul atau deskripsi untuk Google.` },
    ].filter(Boolean) as { id: string; text: string }[];
  }, [content, drafts]);

  const crumbs = section ? [{ label: 'Konten', href: '/admin/konten' }, ...(index !== null && current ? [{ label: section.label, href: `/admin/konten?b=${section.id}` }] : [])] : [];

  const preview = section?.previewPath && (section.single || (current && (current.slug || section.key === 'prices'))) ? section.previewPath(current) : null;

  return (
    <AdminFrame
      title={section ? (index !== null && current ? titleOf(current) : section.label) : 'Konten website'}
      crumbs={crumbs}
      section={section?.id}
      dirty={dirty.map((s) => s.id)}
      actions={
        preview && (
          <a href={preview} target="_blank" className="btn-outline">
            <span className="hidden sm:inline">Lihat di website</span> <ExternalLink className="h-4 w-4" aria-label="Lihat di website" />
          </a>
        )
      }
    >
      {loadErr && (
        <Notice tone="error">
          {content ? 'Yang tampil adalah salinan terakhir. Data terbaru belum bisa diambil, jadi perubahan belum bisa disimpan.' : 'Konten tidak bisa dimuat.'} {loadErr}{' '}
          <button type="button" onClick={load} className="font-semibold underline">
            Coba lagi
          </button>
        </Notice>
      )}
      {!content ? (
        !loadErr && (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Memuat konten">
            {Array.from({ length: 9 }, (_, k) => (
              <div key={k} className="relative h-24 overflow-hidden rounded-md">
                <span className="skel" />
              </div>
            ))}
          </div>
        )
      ) : !section ? (
        <Overview content={content} drafts={drafts} todos={todos} dirty={dirty.map((s) => s.id)} onAdd={(id) => addTo(SECTIONS.find((s) => s.id === id)!)} />
      ) : section.single || current ? (
        <Editor
          key={`${section.id}-${index}`}
          section={section}
          item={current}
          ctx={ctx}
          onChange={(v) => (section.single ? setValue(section.key, v) : setList(list.map((x, j) => (j === index ? v : x))))}
          footer={
            section.single ? (
              stored.includes(section.key) && <ResetBox onReset={resetSection} />
            ) : (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => duplicate(index!)} className="btn-outline">
                  <Copy className="h-4 w-4" /> Buat salinan
                </button>
                <button type="button" onClick={() => remove(index!)} className="btn-outline !text-red-600">
                  <Trash2 className="h-4 w-4" /> Hapus {section.noun}
                </button>
              </div>
            )
          }
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 basis-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input className="input !pl-9" aria-label={`Cari ${section.noun}`} placeholder={`Cari ${section.noun}`} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {list.length > 1 && (
              <button
                type="button"
                aria-pressed={sorting}
                onClick={() => {
                  setSorting((v) => !v);
                  setQ('');
                  setFilter('');
                }}
                className={cx('btn-outline', sorting && '!bg-ink-950 !text-ink-0')}
              >
                <ArrowUpDown className="h-4 w-4" /> {sorting ? 'Selesai' : 'Atur urutan'}
              </button>
            )}
            <button type="button" onClick={() => addTo(section)} className="btn-primary">
              <Plus className="h-4 w-4" /> Tambah {section.noun}
            </button>
          </div>
          {section.filterKey && !sorting && (
            <div className="scrollbar-none mb-4 flex gap-2 overflow-x-auto">
              {['', ...Array.from(new Set(list.map((x) => x[section.filterKey!]).filter(Boolean)))].map((c) => (
                <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={cx('shrink-0 rounded-sm px-2.5 py-1.5 text-body-s font-medium', filter === c ? 'bg-ink-0 text-ink-950 shadow-xs ring-1 ring-ink-200' : 'text-ink-500 hover:text-ink-950')}>
                  {c || 'Semua'}
                </button>
              ))}
            </div>
          )}
          <ul className="card divide-y divide-ink-200 overflow-hidden">
            {!sorting && <KepalaDaftar section={section} />}
            {list.map((it, i) => {
              const hay = `${titleOf(it)} ${it[section.filterKey || ''] || ''}`.toLowerCase();
              if ((q && !hay.includes(q.trim().toLowerCase())) || (filter && it[section.filterKey!] !== filter)) return null;
              return (
                <Row
                  key={i}
                  section={section}
                  item={it}
                  title={titleOf(it)}
                  sorting={sorting}
                  first={i === 0}
                  last={i === list.length - 1}
                  onOpen={() => go(section.id, i)}
                  onMove={(d) => moveItem(i, d)}
                  onPatch={(p) => patchItem(i, p)}
                />
              );
            })}
            {!list.length && <li className="p-10 text-center text-body-s text-ink-500">Belum ada {section.noun}. Tekan tombol Tambah {section.noun} untuk mulai.</li>}
          </ul>
          <div className="mt-8">{stored.includes(section.key) && <ResetBox onReset={resetSection} />}</div>
        </>
      )}

      {/* Bilah simpan: hanya muncul kalau ada perubahan */}
      <div className="pointer-events-none fixed inset-x-0 bottom-16 z-40 flex flex-col items-center gap-2 px-3 pb-3 lg:bottom-0 lg:pb-5 lg:left-[var(--side)]">
        {toast && (
          <div role={toast.tone === 'error' ? 'alert' : 'status'} className={cx('pointer-events-auto flex max-w-xl items-center gap-3 rounded-md bg-ink-0 px-3.5 py-2.5 text-body-s shadow-pop ring-1 ring-ink-200')}>
            {toast.tone === 'error' ? <AlertCircle className="h-5 w-5 shrink-0 text-red-500" /> : <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />}
            <span className="min-w-0">{toast.text}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
                className="shrink-0 font-semibold text-blue-700"
              >
                Urungkan
              </button>
            )}
            <button type="button" onClick={() => setToast(null)} aria-label="Tutup pesan" className="shrink-0 opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {dirty.length > 0 && (
          <div className="pointer-events-auto flex w-full max-w-xl items-center gap-2 rounded-md border border-ink-200 bg-ink-0 p-2.5 pl-4 shadow-pop">
            <p className="min-w-0 flex-1 text-body-s">
              <span className="font-semibold">Belum disimpan</span>
              <span className="block truncate text-caption text-ink-500">{dirty.map((s) => s.label).join(', ')}</span>
            </p>
            <button type="button" onClick={discard} disabled={saving} className="shrink-0 rounded-sm px-3 py-2.5 text-body-s font-semibold text-ink-700 hover:bg-ink-100">
              Batalkan
            </button>
            <button type="button" onClick={save} disabled={saving} className="btn-primary shrink-0">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {saving ? 'Menyimpan' : 'Simpan'}
            </button>
          </div>
        )}
      </div>
      <div className="h-32" aria-hidden />
    </AdminFrame>
  );
}

function ResetBox({ onReset }: { onReset: () => void }) {
  return (
    <button type="button" onClick={onReset} className="inline-flex items-center gap-2 text-caption font-semibold text-ink-500 hover:text-ink-950">
      <RotateCcw className="h-4 w-4" /> Pakai isi bawaan website untuk bagian ini
    </button>
  );
}

/* ---------- Halaman awal konten ---------- */
function Overview({ content, drafts, todos, dirty, onAdd }: { content: SiteContent; drafts: Drafts; todos: { id: string; text: string }[]; dirty: string[]; onAdd: (id: string) => void }) {
  const quick = 'btn-outline';
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onAdd('produk')} className={quick}>
          <Plus className="h-4 w-4" /> Tambah produk
        </button>
        <button type="button" onClick={() => onAdd('artikel')} className={quick}>
          <Plus className="h-4 w-4" /> Tulis artikel
        </button>
        <Link href="/admin/konten?b=harga" className={quick}>
          Ubah harga servis
        </Link>
        <Link href="/admin/konten?b=banner" className={quick}>
          Atur promo
        </Link>
      </div>
      {todos.length > 0 && (
        <section>
          <h2 className="mb-3 font-title text-h4">Perlu dicek</h2>
          <ul className="divide-y divide-ink-200 rounded-md border border-ink-200 bg-ink-0">
            {todos.map((t) => (
              <li key={t.text}>
                <Link href={`/admin/konten?b=${t.id}`} className="flex items-center gap-3 p-4 text-body-s hover:bg-ink-50">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                  <span className="flex-1">{t.text}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-400" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {MENUS.map((m) => (
        <section key={m}>
          <h2 className="mb-3 font-title text-h4">{m}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {SECTIONS.filter((s) => s.menu === m).map((s) => {
              const v: any = drafts[s.key] ?? content[s.key];
              return (
                <li key={s.id}>
                  <Link href={`/admin/konten?b=${s.id}`} className="flex h-full items-start gap-4 rounded-lg border border-ink-200 bg-ink-0 p-3.5 shadow-xs transition-colors hover:border-ink-400">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-ink-500 ring-1 ring-ink-200">
                      <s.icon className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-body-s font-semibold">
                        {s.label}
                        {Array.isArray(v) && <span className="font-normal text-ink-500">{v.length}</span>}
                        {dirty.includes(s.id) && <span className="text-caption text-red-500">Belum disimpan</span>}
                      </span>
                      <span className="mt-0.5 block text-caption text-ink-500">{s.desc}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Judul kolom di atas daftar. Lebarnya sama dengan kolom di Row. */
function KepalaDaftar({ section }: { section: SectionDef }) {
  const has = (k: string) => section.quick?.includes(k as never);
  return (
    <li aria-hidden className="hidden h-9 items-center gap-x-4 bg-ink-50 px-4 text-caption font-medium text-ink-500 sm:flex">
      <span className="flex-1">Nama</span>
      {has('price') && <span className="w-40">Harga</span>}
      {has('priceFrom') && <span className="w-40">Harga mulai</span>}
      {has('stock') && <span className="w-36">Stok</span>}
      {(has('featured') || has('showOnHome')) && <span className="w-24">Di beranda</span>}
      {!has('featured') && !has('showOnHome') && has('published') && <span className="w-24">Terbit</span>}
      <span className="w-[3.75rem]" />
    </li>
  );
}

/* ---------- Satu baris daftar, dengan kolom yang bisa langsung diubah ---------- */
function Row({ section, item, title, sorting, first, last, onOpen, onMove, onPatch }: { section: SectionDef; item: any; title: string; sorting: boolean; first: boolean; last: boolean; onOpen: () => void; onMove: (d: number) => void; onPatch: (p: any) => void }) {
  const img = section.imageKey?.(item);
  const has = (k: string) => section.quick?.includes(k as never);
  const flag = has('featured') ? (['featured', 'Di beranda'] as const) : has('showOnHome') ? (['showOnHome', 'Di beranda'] as const) : has('published') ? (['published', 'Terbit'] as const) : null;
  const arrow = 'flex h-9 w-9 items-center justify-center rounded-sm border border-ink-200 disabled:opacity-30';
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 transition-colors hover:bg-ink-50 sm:flex-nowrap">
      <button type="button" onClick={onOpen} className="group flex min-w-0 flex-1 basis-full items-center gap-3 text-left sm:basis-0">
        {section.imageKey && <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-sm bg-ink-100">{img && <Image src={img} alt="" fill sizes="40px" className="object-cover" />}</span>}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-s font-semibold group-hover:underline">{title}</span>
          {section.subtitle && <span className="block truncate text-caption text-ink-500">{section.subtitle(item)}</span>}
        </span>
        {!sorting && <ChevronRight className="h-4 w-4 shrink-0 text-ink-400 sm:hidden" />}
      </button>
      {sorting ? (
        <span className="ml-auto flex gap-2">
          <button type="button" className={arrow} disabled={first} onClick={() => onMove(-1)} aria-label={`Naikkan ${title}`}>
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" className={arrow} disabled={last} onClick={() => onMove(1)} aria-label={`Turunkan ${title}`}>
            <ArrowDown className="h-4 w-4" />
          </button>
        </span>
      ) : (
        <>
          {has('price') && (
            <span className="min-w-0 flex-1 sm:w-40 sm:flex-none">
              <MoneyInput value={item.price} onChange={(v) => onPatch({ price: v })} label={`Harga ${title}`} />
            </span>
          )}
          {has('priceFrom') && (
            <span className="min-w-0 flex-1 sm:w-40 sm:flex-none">
              <input className="input" aria-label={`Harga mulai ${title}`} value={item.priceFrom} onChange={(e) => onPatch({ priceFrom: e.target.value })} />
            </span>
          )}
          {has('stock') && (
            <select className="input min-w-0 flex-1 sm:w-36 sm:flex-none" aria-label={`Stok ${title}`} value={item.stock} onChange={(e) => onPatch({ stock: e.target.value })}>
              {['Ready stock', 'Pre-order', 'Habis'].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          )}
          {flag && (
            <span className="flex w-full items-center justify-between gap-2 text-caption text-ink-500 sm:w-24 sm:shrink-0">
              <span className="sm:hidden">{flag[1]}</span> <Toggle on={Boolean(item[flag[0]])} onChange={(v) => onPatch({ [flag[0]]: v })} label={`${flag[1]}: ${title}`} />
            </span>
          )}
          <button type="button" onClick={onOpen} aria-label={`Ubah ${title}`} className="btn-outline !hidden !min-h-0 !py-1.5 sm:!inline-flex">
            Ubah
          </button>
        </>
      )}
    </li>
  );
}

/* ---------- Isian satu item atau satu bagian ---------- */
function Editor({ section, item, ctx, onChange, footer }: { section: SectionDef; item: any; ctx: FieldCtx; onChange: (v: any) => void; footer: React.ReactNode }) {
  const withPreview = ['produk', 'servis', 'artikel'].includes(section.id);
  return (
    <div className={cx('grid gap-8', withPreview && 'xl:grid-cols-[minmax(0,1fr)_20rem]')}>
      <div className="min-w-0 space-y-4">
        <p className="text-body-s text-ink-500">Tampil di: {section.where}</p>
        {section.groups.map((g) => (
          <Group key={g.title} group={g} item={item} ctx={ctx} onChange={onChange} />
        ))}
        <div className="pt-2">{footer}</div>
      </div>
      {withPreview && (
        <aside className="min-w-0 max-w-sm xl:max-w-none">
          <div className="xl:sticky xl:top-24">
            <Previews section={section} item={item} />
          </div>
        </aside>
      )}
    </div>
  );
}

function Group({ group, item, ctx, onChange }: { group: FieldGroup; item: any; ctx: FieldCtx; onChange: (v: any) => void }) {
  const filled = group.advanced && group.fields.some((f) => f.key === 'builds' && item?.builds?.length);
  const [open, setOpen] = useState(!group.advanced || Boolean(filled));
  return (
    <section className="rounded-md border border-ink-200 bg-ink-0">
      <h2>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
          <span>
            <span className="block font-title text-h4">{group.title}</span>
            {group.help && <span className="mt-0.5 block text-caption text-ink-500">{group.help}</span>}
          </span>
          <ChevronDown className={cx('h-5 w-5 shrink-0 text-ink-500 transition-transform', open && 'rotate-180')} />
        </button>
      </h2>
      {open && (
        <div className="border-t border-ink-200 p-4">
          <FieldGrid fields={group.fields} item={item} onChange={onChange} ctx={ctx} hideLabel={group.fields.length === 1} />
        </div>
      )}
    </section>
  );
}

export default function KontenPage() {
  return (
    <Suspense fallback={null}>
      <Konten />
    </Suspense>
  );
}
