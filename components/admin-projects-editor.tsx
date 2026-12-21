'use client';

import { resolveProjectPreviewSrc } from '@/lib/project-images';
import type { ProjectItem } from '@/lib/projects';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';

function arrayMove<T>(arr: T[], fromIndex: number, toIndex: number) {
  const next = arr.slice();
  const [item] = next.splice(fromIndex, 1);
  if (item === undefined) return arr;
  next.splice(toIndex, 0, item);
  return next;
}

export default function AdminProjectsEditor({ initialItems, dbReady }: { initialItems: ProjectItem[]; dbReady: boolean }) {
  const router = useRouter();
  const sortedInitial = useMemo(
    () => [...initialItems].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
    [initialItems]
  );
  const [items, setItems] = useState<ProjectItem[]>(sortedInitial);
  const [baselineItems, setBaselineItems] = useState<ProjectItem[]>(sortedInitial);
  const itemsRef = useRef<ProjectItem[]>(sortedInitial);
  const didDropRef = useRef(false);

  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    setItems(sortedInitial);
    setBaselineItems(sortedInitial);
  }, [sortedInitial]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(items.map((i) => i.category || 'Featured').filter(Boolean)));
    return ['All', ...uniq];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'All' && (item.category || 'Featured') !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.clientLabel.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, query, categoryFilter]);

  const isFiltered = query.trim() !== '' || categoryFilter !== 'All';

  async function persistOrder(nextItems: ProjectItem[]) {
    setOrderError(null);
    setIsSavingOrder(true);
    try {
      const res = await fetch('/api/admin/projects/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: nextItems.map((i) => i.id) }),
      });

      if (!res.ok) {
        setOrderError('Gagal menyimpan urutan.');
        setItems(baselineItems);
        return;
      }
      setBaselineItems(nextItems);
    } catch {
      setOrderError('Gagal menyimpan urutan.');
      setItems(baselineItems);
      return;
    } finally {
      setIsSavingOrder(false);
    }
  }

  async function handleQuickToggle(e: React.MouseEvent, item: ProjectItem, field: 'isVisible' | 'isFeatured') {
    e.stopPropagation();
    if (!dbReady || item.id <= 0 || togglingId === item.id) return;

    const nextValue = !item[field];
    setTogglingId(item.id);
    setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, [field]: nextValue } : p)));

    try {
      const res = await fetch('/api/admin/projects/quick-toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, field, value: nextValue }),
      });
      if (!res.ok) {
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, [field]: !nextValue } : p)));
      }
    } catch {
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, [field]: !nextValue } : p)));
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Search & Category Filter */}
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul, role, atau tech stack..."
          className="h-9 flex-1 min-w-[13rem] px-3 rounded-lg text-sm bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 focus:outline-none focus:ring-2 focus:ring-black/15"
        />
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={[
                'h-8 rounded-full px-3 text-xs font-medium transition',
                categoryFilter === cat
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                  : 'bg-black/5 dark:bg-white/10 text-gray-700 dark:text-white/75 hover:bg-black/10',
              ].join(' ')}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {orderError ? <div className="text-sm text-red-600 dark:text-red-400">{orderError}</div> : null}
      <div className="text-xs text-gray-600 dark:text-white/60">
        {isSavingOrder
          ? 'Menyimpan urutan...'
          : isFiltered
          ? 'Matikan filter/pencarian untuk drag & drop urutan.'
          : 'Drag & drop ikon ≡ untuk ubah urutan, atau klik kartu untuk edit detail.'}
      </div>

      {filteredItems.map((item, index) => {
        const disabled = !dbReady || item.id <= 0;
        const canDrag = !disabled && !isFiltered;
        const orderNumber = items.findIndex((x) => x.id === item.id) + 1 || index + 1;
        const isDragging = draggingId === item.id;
        const isOver = overId === item.id && draggingId !== null && draggingId !== item.id;
        const thumbSrc = resolveProjectPreviewSrc(item.imageKey);

        return (
          <div
            key={item.id}
            data-project-row="1"
            onClick={() => {
              if (disabled) return;
              if (draggingId !== null) return;
              router.push(`/admin/projects/${item.id}`);
            }}
            onDragOver={(e) => {
              if (!canDrag || draggingId === null) return;
              e.preventDefault();
            }}
            onDragEnter={(e) => {
              if (!canDrag || draggingId === null) return;
              e.preventDefault();
              setOverId(item.id);
              setItems((prev) => {
                const fromIndex = prev.findIndex((x) => x.id === draggingId);
                const toIndex = prev.findIndex((x) => x.id === item.id);
                if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return prev;
                return arrayMove(prev, fromIndex, toIndex);
              });
            }}
            onDragLeave={() => {
              if (!canDrag || draggingId === null) return;
              setOverId((current) => (current === item.id ? null : current));
            }}
            onDrop={(e) => {
              if (!canDrag || draggingId === null) return;
              e.preventDefault();
              didDropRef.current = true;
              setDraggingId(null);
              setOverId(null);
              void persistOrder(itemsRef.current);
            }}
            className={[
              'rounded-xl ring-1 ring-inset ring-black/5 dark:ring-white/10 bg-gray-50/70 dark:bg-white/5 p-3.5 sm:p-4',
              'flex flex-wrap sm:flex-nowrap items-center gap-3 cursor-pointer',
              'transition-transform transition-colors duration-150',
              isDragging ? 'opacity-80 scale-[1.01] ring-2 ring-gray-900/15 dark:ring-white/15 shadow-lg shadow-black/5' : '',
              isOver ? 'ring-2 ring-blue-500/25 bg-blue-50/40 dark:bg-white/10' : '',
              disabled ? 'opacity-60 cursor-not-allowed' : 'hover:bg-black/5 dark:hover:bg-white/10',
            ].join(' ')}
          >
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-xs font-semibold text-gray-800 dark:text-white/80">
                {orderNumber}
              </span>
              <button
                type="button"
                draggable={canDrag}
                onClick={(e) => e.stopPropagation()}
                onDragStart={(e) => {
                  if (!canDrag) return;
                  didDropRef.current = false;
                  const row = (e.currentTarget as HTMLElement).closest('[data-project-row="1"]') as HTMLElement | null;
                  if (row) {
                    const rect = row.getBoundingClientRect();
                    e.dataTransfer.setDragImage(row, rect.width / 2, rect.height / 2);
                  }
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(item.id));
                  setDraggingId(item.id);
                }}
                onDragEnd={() => {
                  setDraggingId(null);
                  setOverId(null);
                  if (!didDropRef.current) {
                    setItems(baselineItems);
                  }
                }}
                disabled={!canDrag}
                aria-label="Drag untuk ubah urutan"
                className="h-9 w-9 rounded-lg bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-gray-600 dark:text-white/60 disabled:opacity-40 cursor-grab active:cursor-grabbing"
              >
                ≡
              </button>
              {thumbSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbSrc}
                  alt={item.title}
                  className="hidden sm:block h-10 w-16 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/10 shrink-0"
                />
              ) : (
                <div className="hidden sm:flex h-10 w-16 rounded-lg bg-slate-200/70 dark:bg-white/10 items-center justify-center text-[10px] font-semibold text-slate-600 dark:text-white/60 shrink-0">
                  NDA/Text
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white truncate">{item.title}</span>
                <span className="rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-gray-700 dark:text-white/80">
                  {item.category || 'Featured'}
                </span>
              </div>
              <div className="text-xs text-gray-600 dark:text-white/60 truncate mt-0.5">
                {item.role ? `${item.role}` : ''}
                {item.role && (item.clientLabel || item.linkUrl || item.repoUrl) ? ' · ' : ''}
                {item.clientLabel || item.linkUrl || item.repoUrl || 'Tanpa link publik'}
                {item.highlights.length > 0 ? ` · ${item.highlights.length} poin` : ''}
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto shrink-0">
              <button
                type="button"
                disabled={disabled || togglingId === item.id}
                onClick={(e) => handleQuickToggle(e, item, 'isFeatured')}
                className={[
                  'rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                  item.isFeatured
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200'
                    : 'bg-black/5 text-gray-600 dark:bg-white/10 dark:text-white/60 hover:bg-black/10',
                ].join(' ')}
              >
                {item.isFeatured ? '★ Featured' : '☆ Standard'}
              </button>

              <button
                type="button"
                disabled={disabled || togglingId === item.id}
                onClick={(e) => handleQuickToggle(e, item, 'isVisible')}
                className={[
                  'rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                  item.isVisible
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200'
                    : 'bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-white/70',
                ].join(' ')}
              >
                {item.isVisible ? 'Tampil' : 'Hidden'}
              </button>
            </div>
          </div>
        );
      })}

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-sm text-gray-500 dark:text-white/60">Tidak ada project yang cocok.</div>
      )}
    </div>
  );
}
